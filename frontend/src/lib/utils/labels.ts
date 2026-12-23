import type {
	Availability,
	FelStatus,
	InvoiceStatus,
	PromotionState,
	PromotionType,
	LotStatus,
	Me,
	MovementType,
	NotificationStatus,
	NotificationType,
	OrderStatus,
	PaymentMethod,
	PaymentStatus,
	PurchaseOrderStatus,
	RefundMethod,
	RefundStatus,
	ReturnDisposition,
	ReturnStatus,
	SaleCondition,
	ShipmentStatus,
	UserStatus
} from '#lib/api/types.ts';
import { bilingual, intlLocale, t } from '#lib/i18n.ts';

// Las tablas *_LABELS son bilingües: LABELS[key] devuelve el texto del idioma activo.

export const USER_STATUS_LABELS = bilingual<UserStatus>({
	ACTIVE: ['Activo', 'Active'],
	BLOCKED: ['Bloqueado', 'Blocked'],
	INACTIVE: ['Inactivo', 'Inactive']
});

export const USER_STATUS_TONES: Record<UserStatus, 'success' | 'danger' | 'neutral'> = {
	ACTIVE: 'success',
	BLOCKED: 'danger',
	INACTIVE: 'neutral'
};

export const PERMISSION_MODULE_LABELS: Record<string, string> = bilingual({
	users: ['Usuarios', 'Users'],
	roles: ['Roles y permisos', 'Roles and permissions'],
	customers: ['Clientes', 'Customers'],
	catalog: ['Catálogos', 'Catalogs'],
	products: ['Productos', 'Products'],
	inventory: ['Inventario', 'Inventory'],
	purchases: ['Compras', 'Purchasing'],
	settings: ['Configuración', 'Settings'],
	orders: ['Pedidos y envíos', 'Orders and shipping'],
	payments: ['Pagos y reembolsos', 'Payments and refunds'],
	returns: ['Devoluciones', 'Returns'],
	billing: ['Facturación', 'Billing'],
	promotions: ['Promociones', 'Promotions'],
	reports: ['Reportes', 'Reports'],
	notifications: ['Notificaciones', 'Notifications'],
	audit: ['Auditoría', 'Audit log']
});

export const SALE_CONDITION_LABELS = bilingual<SaleCondition>({
	OTC: ['Venta libre', 'Over the counter'],
	PRESCRIPTION: ['Requiere receta', 'Prescription required'],
	RETAINED_PRESCRIPTION: ['Receta retenida', 'Retained prescription'],
	CONTROLLED: ['Controlado', 'Controlled']
});

/** Dólares con dos decimales: "1234.5" → "$1,234.50" (mismo formato en los dos idiomas). */
export function formatMoney(amount: string | number): string {
	return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
		Number(amount)
	);
}

/** Costo unitario en dólares con hasta 4 decimales (así se guarda): "12.3456" → "$12.3456". */
export function formatUnitCost(amount: string | number): string {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
		minimumFractionDigits: 2,
		maximumFractionDigits: 4
	}).format(Number(amount));
}

/** El backend ya resuelve los permisos efectivos (incluido el superadministrador). */
export function can(user: Me | null | undefined, permission: string): boolean {
	return user?.type === 'STAFF' && user.permissions.includes(permission);
}

export function formatDateTime(iso: string | null | undefined): string {
	if (!iso) return '—';
	return new Intl.DateTimeFormat(intlLocale(), {
		dateStyle: 'medium',
		timeStyle: 'short',
		timeZone: 'America/Guatemala'
	}).format(new Date(iso));
}

export const LOT_STATUS_LABELS = bilingual<LotStatus>({
	AVAILABLE: ['Disponible', 'Available'],
	QUARANTINE: ['Cuarentena', 'Quarantine'],
	RECALLED: ['Retirado del mercado', 'Recalled'],
	BLOCKED: ['Bloqueado', 'Blocked']
});

export const LOT_STATUS_TONES: Record<LotStatus, 'success' | 'warning' | 'danger' | 'neutral'> = {
	AVAILABLE: 'success',
	QUARANTINE: 'warning',
	RECALLED: 'danger',
	BLOCKED: 'neutral'
};

export const MOVEMENT_TYPE_LABELS = bilingual<MovementType>({
	PURCHASE_RECEIPT: ['Recepción de compra', 'Purchase receipt'],
	SALE: ['Venta', 'Sale'],
	ADJUSTMENT_IN: ['Ajuste de entrada', 'Stock adjustment in'],
	ADJUSTMENT_OUT: ['Ajuste de salida', 'Stock adjustment out'],
	RETURN_RESTOCK: ['Devolución reintegrada', 'Return restocked'],
	WRITE_OFF: ['Baja', 'Write-off'],
	RETURN_TO_SUPPLIER: ['Devolución a proveedor', 'Return to supplier']
});

export const REASON_LABELS: Record<string, string> = bilingual({
	INITIAL_STOCK: ['Existencia inicial', 'Initial stock'],
	COUNT_CORRECTION: ['Corrección por conteo', 'Count correction'],
	ENTRY_ERROR: ['Error de registro', 'Entry error'],
	FOUND: ['Hallazgo', 'Found'],
	LOSS: ['Pérdida', 'Loss'],
	EXPIRED: ['Vencido', 'Expired'],
	DAMAGED: ['Dañado', 'Damaged'],
	RECALL: ['Retiro del mercado', 'Recall'],
	RETURN_TO_SUPPLIER: ['Devolución al proveedor', 'Return to supplier'],
	OTHER: ['Otro', 'Other']
});

export const PURCHASE_ORDER_STATUS_LABELS = bilingual<PurchaseOrderStatus>({
	DRAFT: ['Borrador', 'Draft'],
	APPROVED: ['Aprobada', 'Approved'],
	PARTIALLY_RECEIVED: ['Recibida parcialmente', 'Partially received'],
	RECEIVED: ['Recibida', 'Received'],
	CLOSED: ['Cerrada con faltante', 'Closed short'],
	CANCELLED: ['Cancelada', 'Cancelled']
});

export const PURCHASE_ORDER_STATUS_TONES: Record<
	PurchaseOrderStatus,
	'neutral' | 'info' | 'warning' | 'success' | 'danger'
> = {
	DRAFT: 'neutral',
	APPROVED: 'info',
	PARTIALLY_RECEIVED: 'warning',
	RECEIVED: 'success',
	CLOSED: 'neutral',
	CANCELLED: 'danger'
};

/** "2027-03-01" → "1 mar 2027" / "Mar 1, 2027" (fechas sin hora: no se convierten de zona). */
export function formatDate(date: string | null | undefined): string {
	if (!date) return '—';
	return new Intl.DateTimeFormat(intlLocale(), { dateStyle: 'medium', timeZone: 'UTC' }).format(
		new Date(`${date}T00:00:00Z`)
	);
}

export function formatOrderNumber(prefix: string, number: number): string {
	return `${prefix}-${String(number).padStart(6, '0')}`;
}

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export const AVAILABILITY_LABELS = bilingual<Availability>({
	AVAILABLE: ['Disponible', 'In stock'],
	LOW_STOCK: ['Últimas unidades', 'Low stock'],
	OUT_OF_STOCK: ['Agotado', 'Out of stock'],
	PHARMACY_ONLY: ['No disponible en línea', 'Not available online'],
	NOT_FOR_SALE: ['No disponible en línea', 'Not available online']
});

export const AVAILABILITY_TONES: Record<Availability, Tone> = {
	AVAILABLE: 'success',
	LOW_STOCK: 'warning',
	OUT_OF_STOCK: 'neutral',
	PHARMACY_ONLY: 'info',
	NOT_FOR_SALE: 'neutral'
};

export const ORDER_STATUS_LABELS = bilingual<OrderStatus>({
	PENDING_PAYMENT: ['Pendiente de pago', 'Awaiting payment'],
	PAYMENT_IN_REVIEW: ['Pago en revisión', 'Payment under review'],
	PENDING_CONFIRMATION: ['Pendiente de confirmación', 'Awaiting confirmation'],
	CONFIRMED: ['Confirmado', 'Confirmed'],
	PREPARING: ['En preparación', 'Preparing'],
	SHIPPED: ['Enviado', 'Shipped'],
	DELIVERED: ['Entregado', 'Delivered'],
	DELIVERY_FAILED: ['Entrega fallida', 'Delivery failed'],
	RETURNED_TO_STORE: ['Devuelto a la tienda', 'Returned to store'],
	CANCELLED: ['Cancelado', 'Cancelled'],
	EXPIRED: ['Vencido', 'Expired']
});

export const ORDER_STATUS_TONES: Record<OrderStatus, Tone> = {
	PENDING_PAYMENT: 'warning',
	PAYMENT_IN_REVIEW: 'info',
	PENDING_CONFIRMATION: 'warning',
	CONFIRMED: 'info',
	PREPARING: 'info',
	SHIPPED: 'info',
	DELIVERED: 'success',
	DELIVERY_FAILED: 'danger',
	RETURNED_TO_STORE: 'danger',
	CANCELLED: 'neutral',
	EXPIRED: 'neutral'
};

export const PAYMENT_METHOD_LABELS = bilingual<PaymentMethod>({
	BANK_TRANSFER: ['Transferencia bancaria', 'Bank transfer'],
	CASH_ON_DELIVERY: ['Efectivo contra entrega', 'Cash on delivery']
});

export const PAYMENT_STATUS_LABELS = bilingual<PaymentStatus>({
	PENDING: ['Pendiente', 'Pending'],
	IN_REVIEW: ['En verificación', 'Under review'],
	APPROVED: ['Aprobado', 'Approved'],
	REJECTED: ['Rechazado', 'Rejected'],
	CANCELLED: ['Cancelado', 'Cancelled'],
	REFUNDED: ['Reembolsado', 'Refunded'],
	PARTIALLY_REFUNDED: ['Reembolsado parcialmente', 'Partially refunded']
});

/** Plazo de entrega de un método de envío: "1 a 2 días hábiles" / "1 to 2 business days". */
export function deliveryEstimate(min: number | null, max: number | null): string | null {
	if (min === null && max === null) return null;
	if (min !== null && max !== null && min !== max)
		return t(`${min} a ${max} días hábiles`, `${min} to ${max} business days`);
	const days = max ?? min;
	if (days === 0) return t('El mismo día', 'Same day');
	return t(`${days} día(s) hábil(es)`, `${days} business day${days === 1 ? '' : 's'}`);
}

export const PAYMENT_STATUS_TONES: Record<PaymentStatus, Tone> = {
	PENDING: 'warning',
	IN_REVIEW: 'info',
	APPROVED: 'success',
	REJECTED: 'danger',
	CANCELLED: 'neutral',
	REFUNDED: 'neutral',
	PARTIALLY_REFUNDED: 'warning'
};

export const SHIPMENT_STATUS_LABELS = bilingual<ShipmentStatus>({
	DISPATCHED: ['Despachado', 'Dispatched'],
	IN_TRANSIT: ['En tránsito', 'In transit'],
	DELIVERED: ['Entregado', 'Delivered'],
	FAILED: ['Entrega fallida', 'Delivery failed'],
	RETURNED: ['Devuelto a la tienda', 'Returned to store']
});

export const RETURN_STATUS_LABELS = bilingual<ReturnStatus>({
	REQUESTED: ['Registrada', 'Requested'],
	APPROVED: ['Aprobada', 'Approved'],
	REJECTED: ['Rechazada', 'Rejected'],
	RECEIVED: ['Recibida, por inspeccionar', 'Received, awaiting inspection'],
	CLOSED: ['Cerrada', 'Closed']
});

export const RETURN_STATUS_TONES: Record<ReturnStatus, Tone> = {
	REQUESTED: 'warning',
	APPROVED: 'info',
	REJECTED: 'neutral',
	RECEIVED: 'warning',
	CLOSED: 'success'
};

export const DISPOSITION_LABELS = bilingual<ReturnDisposition>({
	PENDING_INSPECTION: ['Pendiente de inspección', 'Pending inspection'],
	RESTOCK: ['Reincorporado al inventario', 'Restocked'],
	DESTROY: ['Destruido', 'Destroyed'],
	RETURN_TO_SUPPLIER: ['Devolver al proveedor', 'Return to supplier']
});

export const REFUND_METHOD_LABELS = bilingual<RefundMethod>({
	BANK_TRANSFER: ['Transferencia', 'Bank transfer'],
	CASH: ['Efectivo', 'Cash']
});

export const REFUND_STATUS_LABELS = bilingual<RefundStatus>({
	PENDING: ['Pendiente', 'Pending'],
	COMPLETED: ['Completado', 'Completed'],
	CANCELLED: ['Anulado', 'Voided']
});

export const REFUND_STATUS_TONES: Record<RefundStatus, Tone> = {
	PENDING: 'warning',
	COMPLETED: 'success',
	CANCELLED: 'neutral'
};

export const PROMOTION_TYPE_LABELS = bilingual<PromotionType>({
	PERCENTAGE: ['Porcentaje', 'Percentage'],
	FIXED_AMOUNT: ['Monto fijo', 'Fixed amount']
});

export const PROMOTION_STATE_LABELS = bilingual<PromotionState>({
	ACTIVE: ['Vigente', 'Active'],
	SCHEDULED: ['Programada', 'Scheduled'],
	EXPIRED: ['Finalizada', 'Ended'],
	INACTIVE: ['Inactiva', 'Inactive']
});

export const PROMOTION_STATE_TONES: Record<PromotionState, Tone> = {
	ACTIVE: 'success',
	SCHEDULED: 'info',
	EXPIRED: 'neutral',
	INACTIVE: 'neutral'
};

export const INVOICE_STATUS_LABELS = bilingual<InvoiceStatus>({
	ISSUED: ['Emitido', 'Issued'],
	VOIDED: ['Anulado', 'Voided']
});

export const FEL_STATUS_LABELS = bilingual<FelStatus>({
	PENDING: ['FEL pendiente de registrar', 'FEL pending'],
	CERTIFIED: ['FEL registrada', 'FEL recorded'],
	NOT_APPLICABLE: ['No aplica', 'Not applicable']
});

export const FEL_STATUS_TONES: Record<FelStatus, Tone> = {
	PENDING: 'warning',
	CERTIFIED: 'success',
	NOT_APPLICABLE: 'neutral'
};

/** Valor de una promoción para mostrar: "15 %" o "Q5.00". */
export function promotionValue(type: PromotionType, value: string): string {
	return type === 'PERCENTAGE' ? `${Number(value)} %` : formatMoney(value);
}

export const NOTIFICATION_TYPE_LABELS = bilingual<NotificationType>({
	ORDER_PLACED: ['Pedido recibido', 'Order received'],
	ORDER_STATUS_CHANGED: ['Cambio de estado del pedido', 'Order status changed'],
	STAFF_TRANSFER_TO_VERIFY: [
		'Comprobante por verificar (personal)',
		'Transfer proof to verify (staff)'
	],
	STAFF_INVENTORY_DIGEST: ['Alertas de inventario (personal)', 'Inventory alerts (staff)'],
	RESTOCK_AVAILABLE: ['Aviso de existencias', 'Back-in-stock alert']
});

export const NOTIFICATION_STATUS_LABELS = bilingual<NotificationStatus>({
	PENDING: ['Pendiente', 'Pending'],
	SENT: ['Enviado', 'Sent'],
	FAILED: ['Fallido', 'Failed']
});

export const NOTIFICATION_STATUS_TONES: Record<NotificationStatus, Tone> = {
	PENDING: 'info',
	SENT: 'success',
	FAILED: 'danger'
};

/** Módulos del registro de auditoría (primer segmento de la ruta del panel). */
export const AUDIT_MODULE_LABELS: Record<string, string> = bilingual({
	auth: ['Inicio de sesión', 'Sign-in'],
	users: ['Usuarios', 'Users'],
	roles: ['Roles y permisos', 'Roles and permissions'],
	customers: ['Clientes', 'Customers'],
	catalog: ['Catálogos', 'Catalogs'],
	categories: ['Categorías', 'Categories'],
	subcategories: ['Subcategorías', 'Subcategories'],
	products: ['Productos', 'Products'],
	inventory: ['Inventario', 'Inventory'],
	suppliers: ['Proveedores', 'Suppliers'],
	'purchase-orders': ['Órdenes de compra', 'Purchase orders'],
	settings: ['Configuración', 'Settings'],
	'shipping-methods': ['Métodos de envío', 'Shipping methods'],
	couriers: ['Mensajerías', 'Couriers'],
	'bank-accounts': ['Cuentas bancarias', 'Bank accounts'],
	orders: ['Pedidos', 'Orders'],
	payments: ['Pagos', 'Payments'],
	refunds: ['Reembolsos', 'Refunds'],
	returns: ['Devoluciones', 'Returns'],
	billing: ['Facturación', 'Billing'],
	promotions: ['Promociones', 'Promotions'],
	notifications: ['Notificaciones', 'Notifications']
});

export const AUDIT_ACTION_LABELS: Record<string, string> = bilingual({
	LOGIN: ['Inicio de sesión', 'Sign-in'],
	LOGIN_FAILED: ['Inicio de sesión fallido', 'Failed sign-in'],
	ACCOUNT_LOCKED: [
		'Cuenta bloqueada por intentos fallidos',
		'Account locked after failed attempts'
	],
	create: ['Crear', 'Create'],
	update: ['Editar', 'Edit'],
	remove: ['Eliminar', 'Delete'],
	proof: ['Ver comprobante de pago', 'View payment proof']
});

export const auditModuleLabel = (module: string) => AUDIT_MODULE_LABELS[module] ?? module;
export const auditActionLabel = (action: string) => AUDIT_ACTION_LABELS[action] ?? action;
