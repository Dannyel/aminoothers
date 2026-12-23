import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { RestockAlertsService } from '../src/modules/restock-alerts/restock-alerts.service.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';
import { createTestApp } from './support/create-app.js';
import {
  bearer,
  createCustomer,
  createSellableProduct,
  createStaff,
  login,
  resetDatabase,
  type Tokens,
} from './support/fixtures.js';

describe('Alertas de reabastecimiento (e2e)', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let customer: Tokens;
  let customerEmail: string;
  let product: { id: string; slug: string; name: string };
  const http = () => request(app.getHttpServer());
  const alertUrl = (slug: string) =>
    `/api/v1/store/products/${slug}/restock-alert`;
  const sweep = () => app.get(RestockAlertsService).notifyRestocked();

  const restock = async (productId: string, qty = 10) => {
    const warehouse = await prisma.warehouse.findFirstOrThrow();
    await prisma.lot.create({
      data: {
        productId,
        warehouseId: warehouse.id,
        lotNumber: `R-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
        expirationDate: new Date(Date.now() + 365 * 86_400_000),
        qtyOnHand: qty,
      },
    });
  };

  const restockMails = () =>
    prisma.notificationLog.findMany({
      where: { type: 'RESTOCK_AVAILABLE' },
      orderBy: { createdAt: 'asc' },
    });

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    const user = await createCustomer(prisma);
    customerEmail = user.email;
    customer = await login(app, 'store', user.email);
    product = await createSellableProduct(prisma, {
      name: 'BPC-157 5 mg',
      lots: [],
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('un cliente pide el aviso de un producto agotado, de forma idempotente', async () => {
    const first = await http()
      .post(alertUrl(product.slug))
      .set(bearer(customer))
      .expect(201);
    expect(first.body).toMatchObject({
      product: { id: product.id, name: 'BPC-157 5 mg', slug: product.slug },
    });
    const again = await http()
      .post(alertUrl(product.slug))
      .set(bearer(customer))
      .expect(201);
    expect(again.body.id).toBe(first.body.id);

    const list = await http()
      .get('/api/v1/store/restock-alerts')
      .set(bearer(customer))
      .expect(200);
    expect(list.body.map((a: { id: string }) => a.id)).toEqual([first.body.id]);
  });

  it('al reponerse, el barrido encola un solo correo y marca la alerta', async () => {
    await http().post(alertUrl(product.slug)).set(bearer(customer)).expect(201);

    // Sin existencias, no avisa.
    expect(await sweep()).toBe(0);

    await restock(product.id);
    expect(await sweep()).toBe(1);
    const mails = await restockMails();
    expect(mails).toHaveLength(1);
    expect(mails[0]).toMatchObject({
      recipient: customerEmail,
      relatedType: 'product',
      relatedId: product.id,
      status: 'PENDING',
    });
    expect(mails[0].payload).toMatchObject({
      productName: 'BPC-157 5 mg',
      productSlug: product.slug,
      customerName: 'Cliente',
    });

    // Una segunda pasada no repite el aviso, y la alerta ya no está pendiente.
    expect(await sweep()).toBe(0);
    expect(await restockMails()).toHaveLength(1);
    const list = await http()
      .get('/api/v1/store/restock-alerts')
      .set(bearer(customer))
      .expect(200);
    expect(list.body).toEqual([]);
  });

  it('tras el aviso, el cliente puede volver a pedirlo si se agota otra vez', async () => {
    await http().post(alertUrl(product.slug)).set(bearer(customer)).expect(201);
    await restock(product.id);
    expect(await sweep()).toBe(1);
    await prisma.lot.updateMany({
      where: { productId: product.id },
      data: { qtyOnHand: 0 },
    });
    await http().post(alertUrl(product.slug)).set(bearer(customer)).expect(201);
    expect(await prisma.restockAlert.count()).toBe(2);
  });

  it('cancelar el aviso evita el correo', async () => {
    await http().post(alertUrl(product.slug)).set(bearer(customer)).expect(201);
    await http()
      .delete(alertUrl(product.slug))
      .set(bearer(customer))
      .expect(204);
    await restock(product.id);
    expect(await sweep()).toBe(0);
    expect(await restockMails()).toHaveLength(0);
  });

  it('no avisa de productos que dejaron de venderse en línea ni a clientes bloqueados', async () => {
    const other = await createSellableProduct(prisma, { lots: [] });
    await http().post(alertUrl(product.slug)).set(bearer(customer)).expect(201);
    await http().post(alertUrl(other.slug)).set(bearer(customer)).expect(201);
    await prisma.product.update({
      where: { id: other.id },
      data: { onlineSaleEnabled: false },
    });
    await restock(other.id);
    expect(await sweep()).toBe(0);

    await prisma.user.update({
      where: { email: customerEmail },
      data: { status: 'BLOCKED' },
    });
    await restock(product.id);
    expect(await sweep()).toBe(0);
    expect(await restockMails()).toHaveLength(0);
  });

  it('rechaza productos con existencias, que no se venden en línea o inexistentes', async () => {
    const inStock = await createSellableProduct(prisma);
    await http()
      .post(alertUrl(inStock.slug))
      .set(bearer(customer))
      .expect(400)
      .expect(({ body }) =>
        expect(body.message).toContain('ya tiene existencias'),
      );
    const notOnline = await createSellableProduct(prisma, {
      lots: [],
      overrides: { onlineSaleEnabled: false },
    });
    await http()
      .post(alertUrl(notOnline.slug))
      .set(bearer(customer))
      .expect(400);
    await http().post(alertUrl('no-existe')).set(bearer(customer)).expect(404);
  });

  it('exige una cuenta de cliente con el correo confirmado', async () => {
    await http().post(alertUrl(product.slug)).expect(401);
    const staff = await login(
      app,
      'admin',
      (await createStaff(prisma, ['ADMIN'])).email,
    );
    await http().post(alertUrl(product.slug)).set(bearer(staff)).expect(403);

    const unverified = await createCustomer(prisma, { emailVerified: false });
    const tokens = await login(app, 'store', unverified.email);
    await http()
      .post(alertUrl(product.slug))
      .set(bearer(tokens))
      .expect(403)
      .expect(({ body }) => expect(body.message).toContain('Confirme'));
  });

  it('cada cliente ve y cancela solo sus avisos', async () => {
    const otherUser = await createCustomer(prisma);
    const other = await login(app, 'store', otherUser.email);
    await http().post(alertUrl(product.slug)).set(bearer(customer)).expect(201);
    const list = await http()
      .get('/api/v1/store/restock-alerts')
      .set(bearer(other))
      .expect(200);
    expect(list.body).toEqual([]);
    await http().delete(alertUrl(product.slug)).set(bearer(other)).expect(204);
    expect(
      await prisma.restockAlert.count({ where: { notifiedAt: null } }),
    ).toBe(1);
  });
});
