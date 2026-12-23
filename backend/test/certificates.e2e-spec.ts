import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { AUTH_RATE_LIMIT_KEY } from '../src/common/decorators/auth.decorators.js';
import { addDays, todayInBusinessZone } from '../src/common/utils/dates.js';
import { StoreCertificatesController } from '../src/modules/certificates/certificates.controller.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';
import { createTestApp } from './support/create-app.js';
import {
  bearer,
  createStaff,
  login,
  resetDatabase,
  type Tokens,
} from './support/fixtures.js';

const PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj << >> endobj\ntrailer << >>\n%%EOF\n',
);
const PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
]);

describe('Certificados de análisis y verificación de lotes (e2e)', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let admin: Tokens;
  let productId: string;
  let lotId: string;
  const http = () => request(app.getHttpServer());
  const today = () => todayInBusinessZone();
  const certUrl = (id: string) =>
    `/api/v1/admin/inventory/lots/${id}/certificate`;

  const upload = (tokens: Tokens, id = lotId, file = PDF) =>
    http()
      .post(certUrl(id))
      .set(bearer(tokens))
      .field('laboratory', 'Laboratorio Analítico Central')
      .field('purityPercent', '99.2')
      .field('analyzedAt', addDays(today(), -10))
      .attach('file', file, 'coa.pdf');

  const createLot = async (lotNumber: string, expiresInDays = 365) =>
    (
      await http()
        .post('/api/v1/admin/inventory/lots')
        .set(bearer(admin))
        .send({
          productId,
          lotNumber,
          expirationDate: addDays(today(), expiresInDays),
          manufacturingDate: addDays(today(), -30),
          quantity: 20,
          unitCost: '15',
        })
        .expect(201)
    ).body.id as string;

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    admin = await login(
      app,
      'admin',
      (await createStaff(prisma, ['ADMIN'])).email,
    );
    const tax = await prisma.taxRate.findFirstOrThrow({
      where: { code: 'IVA' },
    });
    const category = await prisma.category.create({
      data: { name: 'Recuperación', slug: 'recuperacion' },
    });
    productId = (
      await prisma.product.create({
        data: {
          sku: 'BPC-5',
          name: 'BPC-157 5 mg',
          slug: 'bpc-157-5-mg',
          price: '60.00',
          categoryId: category.id,
          taxRateId: tax.id,
        },
      })
    ).id;
    lotId = await createLot('AO-2412-01');
  });

  afterAll(async () => {
    await app.close();
  });

  it('sube un certificado sin publicar, que la tienda no muestra', async () => {
    const res = await upload(admin).expect(201);
    expect(res.body).toMatchObject({
      lotId,
      laboratory: 'Laboratorio Analítico Central',
      purityPercent: '99.20',
      isPublished: false,
      publishedAt: null,
      fileName: 'coa.pdf',
    });

    const verification = await http()
      .get('/api/v1/store/lot-verification?lot=AO-2412-01')
      .expect(200);
    expect(verification.body.matches).toHaveLength(1);
    expect(verification.body.matches[0]).toMatchObject({
      status: 'VALID',
      certificate: null,
    });
    await http()
      .get(`/api/v1/store/certificates/${res.body.id}/file`)
      .expect(404);
    const listed = await http()
      .get('/api/v1/store/products/bpc-157-5-mg/certificates')
      .expect(200);
    expect(listed.body).toEqual([]);
  });

  it('al publicarlo, la verificación, la ficha y el PDF lo muestran sin datos internos', async () => {
    const { body: cert } = await upload(admin).expect(201);
    const published = await http()
      .patch(certUrl(lotId))
      .set(bearer(admin))
      .send({ isPublished: true })
      .expect(200);
    expect(published.body.publishedAt).not.toBeNull();

    // Sin distinguir mayúsculas.
    const res = await http()
      .get('/api/v1/store/lot-verification?lot=ao-2412-01')
      .expect(200);
    const [match] = res.body.matches;
    expect(match).toEqual({
      product: { name: 'BPC-157 5 mg', slug: 'bpc-157-5-mg' },
      lotNumber: 'AO-2412-01',
      manufacturingDate: addDays(today(), -30),
      expirationDate: addDays(today(), 365),
      status: 'VALID',
      certificate: {
        id: cert.id,
        lotNumber: 'AO-2412-01',
        laboratory: 'Laboratorio Analítico Central',
        purityPercent: '99.20',
        analyzedAt: addDays(today(), -10),
        expirationDate: addDays(today(), 365),
      },
    });
    const serialized = JSON.stringify(res.body);
    for (const internal of ['qtyOnHand', 'avgUnitCost', 'statusReason']) {
      expect(serialized).not.toContain(internal);
    }

    const listed = await http()
      .get('/api/v1/store/products/bpc-157-5-mg/certificates')
      .expect(200);
    expect(listed.body.map((c: { id: string }) => c.id)).toEqual([cert.id]);

    const file = await http()
      .get(`/api/v1/store/certificates/${cert.id}/file`)
      .buffer(true)
      .parse((r, cb) => {
        const chunks: Buffer[] = [];
        r.on('data', (c: Buffer) => chunks.push(c));
        r.on('end', () => cb(null, Buffer.concat(chunks)));
      })
      .expect(200);
    expect(file.headers['content-type']).toBe('application/pdf');
    expect(file.body).toEqual(PDF);
  });

  it('un lote retirado se muestra con su aviso y uno en cuarentena no se verifica', async () => {
    const { body: cert } = await upload(admin).expect(201);
    await http()
      .patch(certUrl(lotId))
      .set(bearer(admin))
      .send({ isPublished: true })
      .expect(200);

    await http()
      .patch(`/api/v1/admin/inventory/lots/${lotId}/status`)
      .set(bearer(admin))
      .send({ status: 'RECALLED', reason: 'Retiro preventivo' })
      .expect(200);
    const recalled = await http()
      .get('/api/v1/store/lot-verification?lot=AO-2412-01')
      .expect(200);
    expect(recalled.body.matches[0].status).toBe('RECALLED');
    // Un lote retirado ya no figura entre los certificados de la ficha.
    const listed = await http()
      .get('/api/v1/store/products/bpc-157-5-mg/certificates')
      .expect(200);
    expect(listed.body).toEqual([]);

    await http()
      .patch(`/api/v1/admin/inventory/lots/${lotId}/status`)
      .set(bearer(admin))
      .send({ status: 'QUARANTINE', reason: 'Revisión interna' })
      .expect(200);
    const quarantined = await http()
      .get('/api/v1/store/lot-verification?lot=AO-2412-01')
      .expect(200);
    expect(quarantined.body.matches).toEqual([]);
    await http().get(`/api/v1/store/certificates/${cert.id}/file`).expect(404);
  });

  it('marca como vencido un lote cuya fecha ya pasó', async () => {
    const expiredLot = await createLot('AO-OLD', 400);
    await prisma.lot.update({
      where: { id: expiredLot },
      data: { expirationDate: new Date(`${addDays(today(), -1)}T00:00:00Z`) },
    });
    const res = await http()
      .get('/api/v1/store/lot-verification?lot=AO-OLD')
      .expect(200);
    expect(res.body.matches[0].status).toBe('EXPIRED');
  });

  it('un lote inexistente no devuelve coincidencias y un número inválido se rechaza', async () => {
    const res = await http()
      .get('/api/v1/store/lot-verification?lot=NO-EXISTE')
      .expect(200);
    expect(res.body.matches).toEqual([]);
    await http()
      .get('/api/v1/store/lot-verification?lot=%27%20OR%201%3D1')
      .expect(400);
  });

  it('reemplazar el PDF lo despublica y borra el anterior; eliminar borra el archivo', async () => {
    const { body: first } = await upload(admin).expect(201);
    await http()
      .patch(certUrl(lotId))
      .set(bearer(admin))
      .send({ isPublished: true })
      .expect(200);
    const firstFile = await prisma.lotCertificate.findUniqueOrThrow({
      where: { id: first.id },
    });

    const replaced = await upload(admin).expect(201);
    expect(replaced.body).toMatchObject({ id: first.id, isPublished: false });
    expect(
      await prisma.file.findUnique({ where: { id: firstFile.fileId } }),
    ).toBeNull();

    await http().delete(certUrl(lotId)).set(bearer(admin)).expect(204);
    const state = await http()
      .get(certUrl(lotId))
      .set(bearer(admin))
      .expect(200);
    expect(state.body).toEqual({ certificate: null });
    expect(await prisma.file.count({ where: { purpose: 'COA' } })).toBe(0);
  });

  it('valida el PDF y los datos', async () => {
    await upload(admin, lotId, PNG).expect(400);
    await http()
      .post(certUrl(lotId))
      .set(bearer(admin))
      .field('laboratory', 'Lab')
      .field('purityPercent', '0')
      .field('analyzedAt', today())
      .attach('file', PDF, 'coa.pdf')
      .expect(400);
    await http()
      .post(certUrl(lotId))
      .set(bearer(admin))
      .field('laboratory', 'Lab')
      .field('purityPercent', '100.5')
      .field('analyzedAt', today())
      .attach('file', PDF, 'coa.pdf')
      .expect(400);
    // Sin pureza es válido.
    await http()
      .post(certUrl(lotId))
      .set(bearer(admin))
      .field('laboratory', 'Lab')
      .field('purityPercent', '')
      .field('analyzedAt', today())
      .attach('file', PDF, 'coa.pdf')
      .expect(201)
      .expect(({ body }) => expect(body.purityPercent).toBeNull());
    expect(await prisma.file.count({ where: { purpose: 'COA' } })).toBe(1);
  });

  it('solo administración y regencia gestionan certificados; bodega solo los consulta', async () => {
    const pharmacist = await login(
      app,
      'admin',
      (await createStaff(prisma, ['PHARMACIST'])).email,
    );
    const warehouse = await login(
      app,
      'admin',
      (await createStaff(prisma, ['WAREHOUSE'])).email,
    );
    await upload(warehouse).expect(403);
    await upload(pharmacist).expect(201);
    await http().get(certUrl(lotId)).set(bearer(warehouse)).expect(200);
    await http()
      .patch(certUrl(lotId))
      .set(bearer(warehouse))
      .send({ isPublished: true })
      .expect(403);
  });

  it('la verificación usa el límite estricto de peticiones por IP', () => {
    const handler = Object.getOwnPropertyDescriptor(
      StoreCertificatesController.prototype,
      'verify',
    )?.value as object;
    expect(Reflect.getMetadata(AUTH_RATE_LIMIT_KEY, handler)).toBe(true);
  });
});
