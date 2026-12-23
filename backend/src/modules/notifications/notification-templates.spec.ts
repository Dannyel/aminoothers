import {
  NotificationType,
  OrderStatus,
  PaymentMethod,
} from '../../generated/prisma/enums.js';
import type { OrderStatusPayload } from './notification-payloads.js';
import { renderNotification } from './notification-templates.js';

const ctx = { frontendUrl: 'https://farmacia.gt', storeName: 'Farmacia' };

const status = (
  overrides: Partial<OrderStatusPayload>,
): OrderStatusPayload => ({
  orderId: 'o-1',
  number: 7,
  customerName: 'Ana',
  paymentMethod: PaymentMethod.BANK_TRANSFER,
  total: '156.00',
  from: OrderStatus.PREPARING,
  to: OrderStatus.SHIPPED,
  note: null,
  reservationExpiresAt: null,
  shipment: null,
  ...overrides,
});

describe('plantillas de notificación', () => {
  it('el despacho incluye la guía y enlaza al rastreo', () => {
    const mail = renderNotification(
      NotificationType.ORDER_STATUS_CHANGED,
      status({
        shipment: {
          courier: 'Cargo Expreso',
          trackingNumber: 'G-123',
          trackingUrl: 'https://rastreo.gt/G-123',
        },
      }),
      ctx,
    );
    expect(mail.subject).toBe('Your order PED-000007 is on its way');
    expect(mail.text).toContain('Cargo Expreso');
    expect(mail.text).toContain('Tracking number: G-123');
    expect(mail.text).toContain('Track my shipment: https://rastreo.gt/G-123');
  });

  it('el rechazo del comprobante muestra el motivo y el nuevo plazo', () => {
    const mail = renderNotification(
      NotificationType.ORDER_STATUS_CHANGED,
      status({
        from: OrderStatus.PAYMENT_IN_REVIEW,
        to: OrderStatus.PENDING_PAYMENT,
        note: 'Monto no coincide',
        reservationExpiresAt: '2026-11-02T18:00:00.000Z',
      }),
      ctx,
    );
    expect(mail.subject).toContain('We could not verify the payment');
    expect(mail.text).toContain('Reason: Monto no coincide');
    expect(mail.text).toContain('before November 2, 2026');
    expect(mail.text).toContain('https://farmacia.gt/cuenta/pedidos/o-1');
  });

  it('la confirmación distingue transferencia de contra entrega', () => {
    const transfer = renderNotification(
      NotificationType.ORDER_STATUS_CHANGED,
      status({
        from: OrderStatus.PAYMENT_IN_REVIEW,
        to: OrderStatus.CONFIRMED,
      }),
      ctx,
    );
    const cod = renderNotification(
      NotificationType.ORDER_STATUS_CHANGED,
      status({
        from: OrderStatus.PENDING_CONFIRMATION,
        to: OrderStatus.CONFIRMED,
        paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
      }),
      ctx,
    );
    expect(transfer.subject).toBe(
      'Payment verified: order PED-000007 confirmed',
    );
    expect(cod.text).toContain('You will pay $156.00 in cash');
  });

  it('escapa en el HTML los textos que vienen del usuario', () => {
    const mail = renderNotification(
      NotificationType.ORDER_STATUS_CHANGED,
      status({
        to: OrderStatus.CANCELLED,
        customerName: '<script>x</script>',
        note: 'a & b',
      }),
      ctx,
    );
    expect(mail.html).not.toContain('<script>');
    expect(mail.html).toContain('&lt;script&gt;');
    expect(mail.html).toContain('Reason: a &amp; b');
  });

  it('el resumen de inventario solo lista las alertas presentes', () => {
    const mail = renderNotification(
      NotificationType.STAFF_INVENTORY_DIGEST,
      {
        date: '2026-11-01',
        lowStockProducts: 3,
        expiredLots: 0,
        nearExpiryLots: 2,
        quarantineLots: 0,
        recalledLots: 0,
      },
      ctx,
    );
    expect(mail.text).toContain('3 producto(s) con existencias bajas');
    expect(mail.text).toContain('2 lote(s) próximos a vencer');
    expect(mail.text).not.toContain('vencidos');
    expect(mail.text).toContain('https://farmacia.gt/admin/inventario');
  });

  it('el aviso de reabastecimiento enlaza al producto y aclara que no reserva', () => {
    const mail = renderNotification(
      NotificationType.RESTOCK_AVAILABLE,
      {
        productId: 'p-1',
        productName: 'BPC-157 <5 mg>',
        productSlug: 'bpc-157-5-mg',
        customerName: 'Ana',
      },
      ctx,
    );
    expect(mail.subject).toBe('BPC-157 <5 mg> is back in stock');
    expect(mail.text).toContain('Hi Ana,');
    expect(mail.text).toContain('does not reserve any units');
    expect(mail.text).toContain('https://farmacia.gt/productos/bpc-157-5-mg');
    expect(mail.html).not.toContain('<5 mg>');
  });

  it('los correos a clientes van en inglés y los del personal en español', () => {
    const customer = renderNotification(
      NotificationType.ORDER_STATUS_CHANGED,
      status({ to: OrderStatus.DELIVERED }),
      ctx,
    );
    expect(customer.html).toContain('<html lang="en">');
    expect(customer.html).toContain("If the button doesn't work");
    const staff = renderNotification(
      NotificationType.STAFF_TRANSFER_TO_VERIFY,
      {
        orderId: 'o-1',
        number: 7,
        total: '156.00',
        customerName: 'Ana',
        bankReference: null,
      },
      ctx,
    );
    expect(staff.subject).toBe('Comprobante por verificar: PED-000007');
    expect(staff.html).toContain('<html lang="es">');
  });

  it('la cancelación pedida por el cliente se explica en inglés', () => {
    const mail = renderNotification(
      NotificationType.ORDER_STATUS_CHANGED,
      status({ to: OrderStatus.CANCELLED, note: 'Cancelado por el cliente' }),
      ctx,
    );
    expect(mail.text).toContain('Reason: cancelled at your request.');
    expect(mail.text).not.toContain('Cancelado por el cliente');
  });
});
