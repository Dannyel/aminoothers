import { Injectable, NotFoundException } from '@nestjs/common';
import type { ReadStream } from 'node:fs';
import {
  dateOnly,
  formatDateOnly,
  todayInBusinessZone,
} from '../../common/utils/dates.js';
import type {
  File as StoredFile,
  Prisma,
} from '../../generated/prisma/client.js';
import { FilePurpose, LotStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { FilesService, type UploadedContent } from '../files/files.service.js';
import { visibleProductWhere } from '../storefront/sale-rules.js';
import type {
  LotCertificateDto,
  LotCertificateStateDto,
  LotVerificationDto,
  PublicCertificateDto,
  UpdateCertificateDto,
  UploadCertificateDto,
  VerifiedLotDto,
} from './dto/certificates.dto.js';
import { publicLotStatus } from './public-lot-status.js';

const certificateInclude = {
  file: { select: { originalName: true, sizeBytes: true } },
} satisfies Prisma.LotCertificateInclude;

type CertificateRow = Prisma.LotCertificateGetPayload<{
  include: typeof certificateInclude;
}>;

type OldFile = Pick<StoredFile, 'id' | 'storageKey'>;

/** Certificados por producto que se muestran en su ficha. */
const PRODUCT_CERTIFICATES_LIMIT = 10;

@Injectable()
export class CertificatesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly files: FilesService,
  ) {}

  // ─── Personal ──────────────────────────────────────────────────────────────

  async getForLot(lotId: string): Promise<LotCertificateStateDto> {
    await this.assertLot(lotId);
    const row = await this.prisma.lotCertificate.findUnique({
      where: { lotId },
      include: certificateInclude,
    });
    return { certificate: row ? toDto(row) : null };
  }

  /**
   * Sube o reemplaza el certificado del lote. Un certificado nuevo o
   * reemplazado queda sin publicar hasta que alguien lo revise y lo publique.
   */
  async upload(
    actorId: string,
    lotId: string,
    upload: UploadedContent | undefined,
    dto: UploadCertificateDto,
  ): Promise<LotCertificateDto> {
    await this.assertLot(lotId);
    const file = await this.files.savePrivatePdf(
      upload,
      FilePurpose.COA,
      actorId,
    );
    let result: { row: CertificateRow; previous: OldFile | null };
    try {
      result = await this.prisma.$transaction(async (tx) => {
        const existing = await tx.lotCertificate.findUnique({
          where: { lotId },
          include: { file: { select: { id: true, storageKey: true } } },
        });
        const data = {
          fileId: file.id,
          laboratory: dto.laboratory,
          purityPercent: dto.purityPercent ?? null,
          analyzedAt: dateOnly(dto.analyzedAt),
          isPublished: false,
          publishedAt: null,
          uploadedById: actorId,
        };
        const row = await tx.lotCertificate.upsert({
          where: { lotId },
          create: { lotId, ...data },
          update: data,
          include: certificateInclude,
        });
        return { row, previous: existing?.file ?? null };
      });
    } catch (error) {
      // El certificado no cambió: se descarta el PDF recién guardado.
      await this.files.remove(file);
      throw error;
    }
    // El PDF reemplazado ya no lo referencia nada.
    if (result.previous) await this.files.remove(result.previous);
    return toDto(result.row);
  }

  async update(
    lotId: string,
    dto: UpdateCertificateDto,
  ): Promise<LotCertificateDto> {
    const existing = await this.findOrFail(lotId);
    const publishing = dto.isPublished === true && !existing.isPublished;
    const row = await this.prisma.lotCertificate.update({
      where: { lotId },
      data: {
        laboratory: dto.laboratory,
        purityPercent: dto.purityPercent,
        analyzedAt:
          dto.analyzedAt === undefined ? undefined : dateOnly(dto.analyzedAt),
        isPublished: dto.isPublished,
        publishedAt: publishing
          ? new Date()
          : dto.isPublished === false
            ? null
            : undefined,
      },
      include: certificateInclude,
    });
    return toDto(row);
  }

  async remove(lotId: string): Promise<void> {
    const existing = await this.prisma.lotCertificate.findUnique({
      where: { lotId },
      include: { file: { select: { id: true, storageKey: true } } },
    });
    if (!existing) throw new NotFoundException('El lote no tiene certificado');
    await this.prisma.lotCertificate.delete({ where: { id: existing.id } });
    await this.files.remove(existing.file);
  }

  async openForStaff(
    lotId: string,
  ): Promise<{ file: StoredFile; stream: ReadStream }> {
    const existing = await this.findOrFail(lotId);
    return this.files.openPrivate(existing.fileId);
  }

  // ─── Tienda ────────────────────────────────────────────────────────────────

  /**
   * Verificación pública por número de lote (sin distinguir mayúsculas). Solo
   * expone datos no sensibles: nunca existencias, costos ni motivos internos.
   */
  async verify(lotNumber: string): Promise<LotVerificationDto> {
    const today = todayInBusinessZone();
    const lots = await this.prisma.lot.findMany({
      where: {
        lotNumber: { equals: lotNumber, mode: 'insensitive' },
        status: { in: [LotStatus.AVAILABLE, LotStatus.RECALLED] },
        product: { deletedAt: null },
      },
      orderBy: { createdAt: 'asc' },
      take: 10,
      select: {
        lotNumber: true,
        status: true,
        expirationDate: true,
        manufacturingDate: true,
        product: {
          select: {
            name: true,
            slug: true,
            isActive: true,
            category: { select: { isActive: true, deletedAt: true } },
          },
        },
        certificate: { include: certificateInclude },
      },
    });

    const matches: VerifiedLotDto[] = [];
    for (const lot of lots) {
      const expirationDate = formatDateOnly(lot.expirationDate);
      const status = publicLotStatus(lot.status, expirationDate, today);
      if (!status) continue;
      const { product } = lot;
      const visible =
        product.isActive &&
        product.category.isActive &&
        product.category.deletedAt === null;
      matches.push({
        product: { name: product.name, slug: visible ? product.slug : null },
        lotNumber: lot.lotNumber,
        manufacturingDate: formatDateOnly(lot.manufacturingDate),
        expirationDate,
        status,
        certificate: lot.certificate?.isPublished
          ? toPublicDto(lot.certificate, lot.lotNumber, expirationDate)
          : null,
      });
    }
    return { matches };
  }

  /** Certificados publicados de los lotes vigentes de un producto visible. */
  async forProduct(slug: string): Promise<PublicCertificateDto[]> {
    const today = todayInBusinessZone();
    const product = await this.prisma.product.findFirst({
      where: { slug, ...visibleProductWhere },
      select: { id: true },
    });
    if (!product) throw new NotFoundException('Producto no encontrado');

    const rows = await this.prisma.lotCertificate.findMany({
      where: {
        isPublished: true,
        lot: {
          productId: product.id,
          status: LotStatus.AVAILABLE,
          OR: [
            { expirationDate: null },
            { expirationDate: { gte: dateOnly(today) } },
          ],
        },
      },
      orderBy: { analyzedAt: 'desc' },
      take: PRODUCT_CERTIFICATES_LIMIT,
      include: {
        ...certificateInclude,
        lot: { select: { lotNumber: true, expirationDate: true } },
      },
    });
    return rows.map((row) =>
      toPublicDto(
        row,
        row.lot.lotNumber,
        formatDateOnly(row.lot.expirationDate),
      ),
    );
  }

  /**
   * PDF de un certificado publicado. Se niega si se despublicó o si el lote
   * pasó a cuarentena o bloqueo (como si no existiera).
   */
  async openPublic(
    id: string,
  ): Promise<{ file: StoredFile; stream: ReadStream }> {
    const row = await this.prisma.lotCertificate.findUnique({
      where: { id },
      select: {
        fileId: true,
        isPublished: true,
        lot: { select: { status: true } },
      },
    });
    const visible =
      row?.isPublished &&
      (row.lot.status === LotStatus.AVAILABLE ||
        row.lot.status === LotStatus.RECALLED);
    if (!row || !visible)
      throw new NotFoundException('Certificado no encontrado');
    return this.files.openPrivate(row.fileId);
  }

  // ─── Apoyo ─────────────────────────────────────────────────────────────────

  private async assertLot(lotId: string): Promise<void> {
    const lot = await this.prisma.lot.findUnique({
      where: { id: lotId },
      select: { id: true },
    });
    if (!lot) throw new NotFoundException('Lote no encontrado');
  }

  private async findOrFail(lotId: string) {
    await this.assertLot(lotId);
    const existing = await this.prisma.lotCertificate.findUnique({
      where: { lotId },
    });
    if (!existing) throw new NotFoundException('El lote no tiene certificado');
    return existing;
  }
}

function toDto(row: CertificateRow): LotCertificateDto {
  return {
    id: row.id,
    lotId: row.lotId,
    laboratory: row.laboratory,
    purityPercent: row.purityPercent?.toFixed(2) ?? null,
    analyzedAt: formatDateOnly(row.analyzedAt) as string,
    isPublished: row.isPublished,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    fileName: row.file.originalName,
    fileSizeBytes: row.file.sizeBytes,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toPublicDto(
  row: Pick<
    CertificateRow,
    'id' | 'laboratory' | 'purityPercent' | 'analyzedAt'
  >,
  lotNumber: string,
  expirationDate: string | null,
): PublicCertificateDto {
  return {
    id: row.id,
    lotNumber,
    laboratory: row.laboratory,
    purityPercent: row.purityPercent?.toFixed(2) ?? null,
    analyzedAt: formatDateOnly(row.analyzedAt) as string,
    expirationDate,
  };
}
