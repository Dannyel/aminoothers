import { BUSINESS_TIME_ZONE } from '../../common/utils/dates.js';
import {
  NotificationType,
  OrderStatus,
  PaymentMethod,
} from '../../generated/prisma/enums.js';
import { renderMail } from '../mail/mail-layout.js';
import { CUSTOMER_CANCEL_NOTE, orderLabel } from '../orders/order-label.js';
import type {
  InventoryDigestPayload,
  NotificationPayloads,
  OrderPlacedPayload,
  OrderStatusPayload,
  RestockAvailablePayload,
  TransferToVerifyPayload,
} from './notification-payloads.js';

export interface TemplateContext {
  frontendUrl: string;
  storeName: string;
}

/** Dólares: "1234.5" → "$1,234.50". */
export const money = (amount: string): string =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
    Number(amount),
  );

/** Fecha y hora de Guatemala, en inglés (correos a clientes). */
const dateTime = (iso: string): string =>
  new Intl.DateTimeFormat('en-US', {
    timeZone: BUSINESS_TIME_ZONE,
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(iso));

const NOT_INVOICE =
  'This email is for your information only; it is not an invoice.';

/** Estados del pedido que se avisan al cliente. */
export const CUSTOMER_NOTIFIED_STATUSES: ReadonlySet<OrderStatus> = new Set([
  OrderStatus.CONFIRMED,
  OrderStatus.PENDING_PAYMENT,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
  OrderStatus.DELIVERY_FAILED,
  OrderStatus.RETURNED_TO_STORE,
  OrderStatus.CANCELLED,
  OrderStatus.EXPIRED,
]);

// ─── Correos a clientes (en inglés, ADR-011 D21) ────────────────────────────

function orderPlaced(p: OrderPlacedPayload, ctx: TemplateContext) {
  const label = orderLabel(p.number);
  const lines = p.items.map(
    (i) => `• ${i.quantity} × ${i.name}: ${money(i.lineTotal)}`,
  );
  const payment =
    p.paymentMethod === PaymentMethod.BANK_TRANSFER
      ? `Payment method: bank transfer. We are holding your products until ${dateTime(p.reservationExpiresAt!)}. Upload your transfer receipt in your order before then, or the order will be cancelled automatically.`
      : `Payment method: cash on delivery. Our team will confirm your order and you will pay ${money(p.total)} when you receive it.`;
  return renderMail(
    {
      subject: `We received your order ${label}`,
      paragraphs: [
        `Hi ${p.customerName},`,
        `We received your order ${label}.`,
        lines.join('\n'),
        [
          Number(p.discountTotal) > 0
            ? `Discounts: −${money(p.discountTotal)}`
            : null,
          `Shipping (${p.shippingMethodName}): ${money(p.shippingCost)}`,
          `Total: ${money(p.total)} (VAT included: ${money(p.taxTotal)})`,
        ]
          .filter(Boolean)
          .join('\n'),
        payment,
        NOT_INVOICE,
        ctx.storeName,
      ],
      action: {
        label: 'View my order',
        url: `${ctx.frontendUrl}/cuenta/pedidos/${p.orderId}`,
      },
    },
    'en',
  );
}

/** Asunto y texto de cada estado avisado. */
function statusMessage(p: OrderStatusPayload): {
  subject: string;
  paragraphs: string[];
} {
  const label = orderLabel(p.number);
  switch (p.to) {
    case OrderStatus.CONFIRMED:
      return p.from === OrderStatus.PAYMENT_IN_REVIEW
        ? {
            subject: `Payment verified: order ${label} confirmed`,
            paragraphs: [
              `We verified your bank transfer and your order ${label} is confirmed. We will let you know when it ships.`,
            ],
          }
        : {
            subject: `Your order ${label} is confirmed`,
            paragraphs: [
              `We confirmed your order ${label}. You will pay ${money(p.total)} in cash when you receive it. We will let you know when it ships.`,
            ],
          };
    case OrderStatus.PENDING_PAYMENT:
      return {
        subject: `We could not verify the payment for order ${label}`,
        paragraphs: [
          `We reviewed the transfer receipt for your order ${label} and could not verify it.`,
          ...(p.note ? [`Reason: ${p.note}`] : []),
          p.reservationExpiresAt
            ? `Please upload your receipt again before ${dateTime(p.reservationExpiresAt)}; otherwise, the order will be cancelled automatically.`
            : 'Please upload your receipt again from your order.',
        ],
      };
    case OrderStatus.SHIPPED:
      return {
        subject: `Your order ${label} is on its way`,
        paragraphs: [
          `We handed your order ${label} to ${p.shipment?.courier ?? 'the courier'}.`,
          ...(p.shipment?.trackingNumber
            ? [`Tracking number: ${p.shipment.trackingNumber}`]
            : []),
          ...(p.paymentMethod === PaymentMethod.CASH_ON_DELIVERY
            ? [`Please have ${money(p.total)} in cash ready.`]
            : []),
        ],
      };
    case OrderStatus.DELIVERED:
      return {
        subject: `Your order ${label} was delivered`,
        paragraphs: [
          `Your order ${label} was delivered. Thank you for your purchase.`,
          'You can find your receipt in the order details.',
        ],
      };
    case OrderStatus.DELIVERY_FAILED:
      return {
        subject: `We could not deliver your order ${label}`,
        paragraphs: [
          `The courier could not deliver your order ${label}. We will contact you to arrange another attempt.`,
        ],
      };
    case OrderStatus.RETURNED_TO_STORE:
      return {
        subject: `Your order ${label} was returned to the store`,
        paragraphs: [
          `Your order ${label} was returned to the store without being delivered. Please contact us to resolve it.`,
        ],
      };
    case OrderStatus.CANCELLED:
      return {
        subject: `Your order ${label} was cancelled`,
        paragraphs: [
          `Your order ${label} was cancelled.`,
          ...(p.note
            ? [
                p.note === CUSTOMER_CANCEL_NOTE
                  ? 'Reason: cancelled at your request.'
                  : `Reason: ${p.note}`,
              ]
            : []),
        ],
      };
    case OrderStatus.EXPIRED:
      return {
        subject: `Your order ${label} was cancelled for non-payment`,
        paragraphs: [
          p.paymentMethod === PaymentMethod.BANK_TRANSFER
            ? `We did not receive the payment receipt for order ${label} in time, so it was cancelled and the products were released.`
            : `We could not confirm order ${label} in time, so it was cancelled and the products were released.`,
          'If you still need them, you can place a new order.',
        ],
      };
    default:
      return {
        subject: `Update on your order ${label}`,
        paragraphs: [`The status of your order ${label} changed.`],
      };
  }
}

function orderStatusChanged(p: OrderStatusPayload, ctx: TemplateContext) {
  const message = statusMessage(p);
  const orderUrl = `${ctx.frontendUrl}/cuenta/pedidos/${p.orderId}`;
  const tracking =
    p.to === OrderStatus.SHIPPED ? p.shipment?.trackingUrl : null;
  return renderMail(
    {
      subject: message.subject,
      paragraphs: [
        `Hi ${p.customerName},`,
        ...message.paragraphs,
        ...(tracking ? [`Order details: ${orderUrl}`] : []),
        ctx.storeName,
      ],
      action: tracking
        ? { label: 'Track my shipment', url: tracking }
        : { label: 'View my order', url: orderUrl },
    },
    'en',
  );
}

function restockAvailable(p: RestockAvailablePayload, ctx: TemplateContext) {
  const productUrl = `${ctx.frontendUrl}/productos/${encodeURIComponent(p.productSlug)}`;
  return renderMail(
    {
      subject: `${p.productName} is back in stock`,
      paragraphs: [
        `Hi ${p.customerName},`,
        `${p.productName} is available again at ${ctx.storeName}. We are letting you know because you asked us to when it was out of stock.`,
        'Stock may run out again: this alert does not reserve any units.',
        'For laboratory research use only.',
        ctx.storeName,
      ],
      action: { label: 'View the product', url: productUrl },
    },
    'en',
  );
}

// ─── Correos al personal (en español) ────────────────────────────────────────

function transferToVerify(p: TransferToVerifyPayload, ctx: TemplateContext) {
  const label = orderLabel(p.number);
  return renderMail({
    subject: `Comprobante por verificar: ${label}`,
    paragraphs: [
      `${p.customerName} registró una transferencia${p.bankReference ? ` (referencia ${p.bankReference})` : ''} por ${money(p.total)} para el pedido ${label}.`,
      'Verifíquela contra el estado de cuenta antes de aprobarla.',
    ],
    action: {
      label: 'Verificar pagos',
      url: `${ctx.frontendUrl}/admin/pagos`,
    },
  });
}

function inventoryDigest(p: InventoryDigestPayload, ctx: TemplateContext) {
  const lines = [
    [p.expiredLots, 'lote(s) vencidos con existencia: deben darse de baja'],
    [p.recalledLots, 'lote(s) retirados del mercado con existencia'],
    [p.quarantineLots, 'lote(s) en cuarentena con existencia'],
    [p.nearExpiryLots, 'lote(s) próximos a vencer'],
    [p.lowStockProducts, 'producto(s) con existencias bajas'],
  ]
    .filter(([count]) => Number(count) > 0)
    .map(([count, text]) => `• ${count} ${text}`);
  return renderMail({
    subject: `Alertas de inventario del ${p.date}`,
    paragraphs: [
      `Resumen de inventario de ${ctx.storeName}:`,
      lines.join('\n'),
    ],
    action: {
      label: 'Ver inventario',
      url: `${ctx.frontendUrl}/admin/inventario`,
    },
  });
}

const RENDERERS: {
  [K in NotificationType]: (
    payload: NotificationPayloads[K],
    ctx: TemplateContext,
  ) => ReturnType<typeof renderMail>;
} = {
  [NotificationType.ORDER_PLACED]: orderPlaced,
  [NotificationType.ORDER_STATUS_CHANGED]: orderStatusChanged,
  [NotificationType.STAFF_TRANSFER_TO_VERIFY]: transferToVerify,
  [NotificationType.STAFF_INVENTORY_DIGEST]: inventoryDigest,
  [NotificationType.RESTOCK_AVAILABLE]: restockAvailable,
};

/** Arma el correo (asunto, texto y HTML) a partir de los datos guardados. */
export function renderNotification<K extends NotificationType>(
  type: K,
  payload: NotificationPayloads[K],
  ctx: TemplateContext,
): ReturnType<typeof renderMail> {
  return RENDERERS[type](payload, ctx);
}
