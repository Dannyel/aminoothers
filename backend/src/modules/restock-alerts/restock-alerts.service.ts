import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { NotificationType, UserStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StockService } from '../inventory/stock.service.js';
import { enqueueNotification } from '../notifications/outbox.js';
import {
  Availability,
  availabilityOf,
  saleBlocker,
  visibleProductWhere,
} from '../storefront/sale-rules.js';
import type { RestockAlertDto } from './dto/restock-alerts.dto.js';

/** Clave del candado de PostgreSQL: una sola instancia procesa a la vez. */
const SWEEP_LOCK_KEY = 6_004;
/** Alertas revisadas por pasada del barrido. */
const BATCH_SIZE = 500;
/** Tope de alertas pendientes por cliente (evita abusos). */
export const MAX_PENDING_PER_CUSTOMER = 50;

const saleFactsSelect = {
  id: true,
  name: true,
  slug: true,
  isActive: true,
  deletedAt: true,
  onlineSaleEnabled: true,
  saleCondition: true,
  category: { select: { isActive: true, deletedAt: true } },
} satisfies Prisma.ProductSelect;

const alertInclude = {
  product: {
    select: {
      id: true,
      name: true,
      slug: true,
      images: { where: { isPrimary: true }, select: { fileId: true } },
    },
  },
} satisfies Prisma.RestockAlertInclude;

type AlertRow = Prisma.RestockAlertGetPayload<{ include: typeof alertInclude }>;

@Injectable()
export class RestockAlertsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stock: StockService,
  ) {}

  /** Alertas pendientes del cliente, la más reciente primero. */
  async list(customerId: string): Promise<RestockAlertDto[]> {
    const rows = await this.prisma.restockAlert.findMany({
      where: { customerId, notifiedAt: null },
      orderBy: { createdAt: 'desc' },
      include: alertInclude,
    });
    return rows.map(toDto);
  }

  /**
   * Pide el aviso de un producto agotado. Es idempotente: si ya había una
   * alerta pendiente, la devuelve. Solo para productos que se venden en
   * línea y hoy no tienen existencias.
   */
  async subscribe(customerId: string, slug: string): Promise<RestockAlertDto> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: customerId },
      select: { emailVerifiedAt: true },
    });
    if (!user.emailVerifiedAt) {
      throw new ForbiddenException(
        'Confirme su correo electrónico para recibir avisos de existencias',
      );
    }
    const product = await this.findVisible(slug);
    const available =
      (await this.stock.availableByProduct([product.id])).get(product.id) ?? 0;
    const availability = availabilityOf(product, available);
    if (availability !== Availability.OUT_OF_STOCK) {
      throw new BadRequestException(
        availability === Availability.AVAILABLE ||
          availability === Availability.LOW_STOCK
          ? 'El producto ya tiene existencias: puede comprarlo ahora'
          : 'Este producto no se vende en línea',
      );
    }

    const existing = await this.findPending(customerId, product.id);
    if (existing) return toDto(existing);

    const pending = await this.prisma.restockAlert.count({
      where: { customerId, notifiedAt: null },
    });
    if (pending >= MAX_PENDING_PER_CUSTOMER) {
      throw new ConflictException(
        `Puede tener hasta ${MAX_PENDING_PER_CUSTOMER} avisos pendientes`,
      );
    }
    try {
      const row = await this.prisma.restockAlert.create({
        data: { customerId, productId: product.id },
        include: alertInclude,
      });
      return toDto(row);
    } catch (error) {
      // Dos clics simultáneos: el índice único parcial deja pasar solo uno.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const created = await this.findPending(customerId, product.id);
        if (created) return toDto(created);
      }
      throw error;
    }
  }

  /** Cancela el aviso pendiente del producto (si no había, no hace nada). */
  async unsubscribe(customerId: string, slug: string): Promise<void> {
    await this.prisma.restockAlert.deleteMany({
      where: { customerId, notifiedAt: null, product: { slug } },
    });
  }

  /**
   * Revisa las alertas pendientes y, para cada producto que volvió a tener
   * existencias vendibles, encola el correo y marca la alerta como avisada.
   * Devuelve cuántos avisos encoló.
   */
  async notifyRestocked(): Promise<number> {
    return this.prisma.$transaction(
      async (tx) => {
        const [{ locked }] = await tx.$queryRaw<Array<{ locked: boolean }>>`
          SELECT pg_try_advisory_xact_lock(${SWEEP_LOCK_KEY}) AS locked`;
        if (!locked) return 0;

        const pendingWhere = {
          notifiedAt: null,
          customer: { user: { status: UserStatus.ACTIVE } },
        } satisfies Prisma.RestockAlertWhereInput;

        // 1. Productos con alertas pendientes que hoy se pueden comprar. Se
        // eligen antes que las alertas para que las de productos aún agotados
        // no ocupen el lote y retrasen al resto.
        const candidates = await tx.product.findMany({
          where: {
            ...visibleProductWhere,
            restockAlerts: { some: pendingWhere },
          },
          select: saleFactsSelect,
        });
        const sellable = candidates.filter((p) => !saleBlocker(p));
        if (sellable.length === 0) return 0;
        const available = await this.stock.availableByProduct(
          sellable.map((p) => p.id),
        );
        const restocked = new Map(
          sellable
            .filter((p) => (available.get(p.id) ?? 0) > 0)
            .map((p) => [p.id, p]),
        );
        if (restocked.size === 0) return 0;

        // 2. Sus alertas, las más antiguas primero.
        const alerts = await tx.restockAlert.findMany({
          where: { ...pendingWhere, productId: { in: [...restocked.keys()] } },
          orderBy: { createdAt: 'asc' },
          take: BATCH_SIZE,
          select: {
            id: true,
            productId: true,
            customer: {
              select: { user: { select: { email: true, firstName: true } } },
            },
          },
        });

        const now = new Date();
        let sent = 0;
        for (const alert of alerts) {
          const product = restocked.get(alert.productId)!;
          await enqueueNotification(tx, {
            type: NotificationType.RESTOCK_AVAILABLE,
            recipient: alert.customer.user.email,
            payload: {
              productId: product.id,
              productName: product.name,
              productSlug: product.slug,
              customerName: alert.customer.user.firstName,
            },
            related: { type: 'product', id: product.id },
            dedupeKey: `restock:${alert.id}`,
          });
          await tx.restockAlert.update({
            where: { id: alert.id },
            data: { notifiedAt: now },
          });
          sent++;
        }
        return sent;
      },
      { timeout: 60_000 },
    );
  }

  private async findVisible(slug: string) {
    const product = await this.prisma.product.findFirst({
      where: { slug, ...visibleProductWhere },
      select: saleFactsSelect,
    });
    if (!product) throw new NotFoundException('Producto no encontrado');
    return product;
  }

  private findPending(customerId: string, productId: string) {
    return this.prisma.restockAlert.findFirst({
      where: { customerId, productId, notifiedAt: null },
      include: alertInclude,
    });
  }
}

function toDto(row: AlertRow): RestockAlertDto {
  return {
    id: row.id,
    product: {
      id: row.product.id,
      name: row.product.name,
      slug: row.product.slug,
      primaryImageFileId: row.product.images[0]?.fileId ?? null,
    },
    createdAt: row.createdAt.toISOString(),
  };
}
