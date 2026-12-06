/**
 * Menú del panel (textos en los dos idiomas: se leen con getters al mostrarlo). Cada fase agrega las secciones que implementa; solo se
 * muestran las secciones para las que el usuario tiene permiso.
 */
import { resolve } from '$app/paths';
import { t } from '#lib/i18n.ts';

export interface MenuItem {
	/** Enlace ya resuelto con resolve(). */
	href: string;
	/** Prefijo de la URL que marca la sección como activa. */
	match: string;
	label: string;
	/** Permiso necesario para ver la sección (null = cualquier usuario del personal). */
	permission: string | null;
}

export const ADMIN_MENU: ReadonlyArray<{ title: string; items: MenuItem[] }> = [
	{
		get title() {
			return t('General', 'General');
		},
		items: [
			{
				href: resolve('admin'),
				match: '/admin',
				get label() {
					return t('Dashboard', 'Dashboard');
				},
				permission: null
			},
			{
				href: resolve('admin/reportes'),
				match: '/admin/reportes',
				get label() {
					return t('Reportes', 'Reports');
				},
				permission: 'reports.read'
			}
		]
	},
	{
		get title() {
			return t('Catálogo', 'Catalog');
		},
		items: [
			{
				href: resolve('admin/productos'),
				match: '/admin/productos',
				get label() {
					return t('Productos', 'Products');
				},
				permission: 'products.read'
			},
			{
				href: resolve('admin/categorias'),
				match: '/admin/categorias',
				get label() {
					return t('Categorías', 'Categories');
				},
				permission: 'catalog.read'
			},
			{
				href: resolve('admin/catalogos/marcas'),
				match: '/admin/catalogos/marcas',
				get label() {
					return t('Marcas', 'Brands');
				},
				permission: 'catalog.read'
			},
			{
				href: resolve('admin/catalogos/fabricantes'),
				match: '/admin/catalogos/fabricantes',
				get label() {
					return t('Fabricantes', 'Manufacturers');
				},
				permission: 'catalog.read'
			},
			{
				href: resolve('admin/catalogos/presentaciones'),
				match: '/admin/catalogos/presentaciones',
				get label() {
					return t('Presentaciones', 'Presentations');
				},
				permission: 'catalog.read'
			},
			{
				href: resolve('admin/catalogos/concentraciones'),
				match: '/admin/catalogos/concentraciones',
				get label() {
					return t('Concentraciones', 'Strengths');
				},
				permission: 'catalog.read'
			},
			{
				href: resolve('admin/catalogos/principios-activos'),
				match: '/admin/catalogos/principios-activos',
				get label() {
					return t('Principios activos', 'Active ingredients');
				},
				permission: 'catalog.read'
			},
			{
				href: resolve('admin/catalogos/etiquetas'),
				match: '/admin/catalogos/etiquetas',
				get label() {
					return t('Etiquetas', 'Tags');
				},
				permission: 'catalog.read'
			}
		]
	},
	{
		get title() {
			return t('Ventas', 'Sales');
		},
		items: [
			{
				href: resolve('admin/pedidos'),
				match: '/admin/pedidos',
				get label() {
					return t('Pedidos', 'Orders');
				},
				permission: 'orders.read'
			},
			{
				href: resolve('admin/pagos'),
				match: '/admin/pagos',
				get label() {
					return t('Pagos por verificar', 'Payments to verify');
				},
				permission: 'orders.read'
			},
			{
				href: resolve('admin/devoluciones'),
				match: '/admin/devoluciones',
				get label() {
					return t('Devoluciones', 'Returns');
				},
				permission: 'orders.read'
			},
			{
				href: resolve('admin/reembolsos'),
				match: '/admin/reembolsos',
				get label() {
					return t('Reembolsos', 'Refunds');
				},
				permission: 'orders.read'
			},
			{
				href: resolve('admin/promociones'),
				match: '/admin/promociones',
				get label() {
					return t('Promociones', 'Promotions');
				},
				permission: 'promotions.read'
			}
		]
	},
	{
		get title() {
			return t('Facturación', 'Billing');
		},
		items: [
			{
				href: resolve('admin/facturacion'),
				match: '/admin/facturacion',
				get label() {
					return t('Comprobantes y FEL', 'Receipts and FEL');
				},
				permission: 'billing.read'
			},
			{
				href: resolve('admin/ingresos'),
				match: '/admin/ingresos',
				get label() {
					return t('Ingresos', 'Revenue');
				},
				permission: 'billing.read'
			},
			{
				href: resolve('admin/impuestos'),
				match: '/admin/impuestos',
				get label() {
					return t('Impuestos', 'Taxes');
				},
				permission: 'billing.read'
			}
		]
	},
	{
		get title() {
			return t('Inventario', 'Inventory');
		},
		items: [
			{
				href: resolve('admin/inventario'),
				match: '/admin/inventario',
				get label() {
					return t('Existencias', 'Stock');
				},
				permission: 'inventory.read'
			},
			{
				href: resolve('admin/lotes'),
				match: '/admin/lotes',
				get label() {
					return t('Lotes y vencimientos', 'Lots and expiry');
				},
				permission: 'inventory.read'
			},
			{
				href: resolve('admin/movimientos'),
				match: '/admin/movimientos',
				get label() {
					return t('Movimientos', 'Movements');
				},
				permission: 'inventory.read'
			}
		]
	},
	{
		get title() {
			return t('Compras', 'Purchasing');
		},
		items: [
			{
				href: resolve('admin/compras'),
				match: '/admin/compras',
				get label() {
					return t('Órdenes de compra', 'Purchase orders');
				},
				permission: 'purchases.read'
			},
			{
				href: resolve('admin/proveedores'),
				match: '/admin/proveedores',
				get label() {
					return t('Proveedores', 'Suppliers');
				},
				permission: 'purchases.read'
			}
		]
	},
	{
		get title() {
			return t('Clientes', 'Customers');
		},
		items: [
			{
				href: resolve('admin/clientes'),
				match: '/admin/clientes',
				get label() {
					return t('Clientes', 'Customers');
				},
				permission: 'customers.read'
			}
		]
	},
	{
		get title() {
			return t('Configuración', 'Settings');
		},
		items: [
			{
				href: resolve('admin/configuracion'),
				match: '/admin/configuracion',
				get label() {
					return t('Tienda', 'Store');
				},
				permission: 'settings.manage'
			},
			{
				href: resolve('admin/metodos-envio'),
				match: '/admin/metodos-envio',
				get label() {
					return t('Métodos de envío', 'Shipping methods');
				},
				permission: 'settings.manage'
			},
			{
				href: resolve('admin/mensajerias'),
				match: '/admin/mensajerias',
				get label() {
					return t('Mensajerías', 'Couriers');
				},
				permission: 'settings.manage'
			},
			{
				href: resolve('admin/cuentas-bancarias'),
				match: '/admin/cuentas-bancarias',
				get label() {
					return t('Cuentas bancarias', 'Bank accounts');
				},
				permission: 'settings.manage'
			},
			{
				href: resolve('admin/notificaciones'),
				match: '/admin/notificaciones',
				get label() {
					return t('Correos enviados', 'Sent emails');
				},
				permission: 'notifications.manage'
			}
		]
	},
	{
		get title() {
			return t('Seguridad', 'Security');
		},
		items: [
			{
				href: resolve('admin/usuarios'),
				match: '/admin/usuarios',
				get label() {
					return t('Usuarios', 'Users');
				},
				permission: 'users.read'
			},
			{
				href: resolve('admin/roles'),
				match: '/admin/roles',
				get label() {
					return t('Roles y permisos', 'Roles and permissions');
				},
				permission: 'roles.read'
			},
			{
				href: resolve('admin/auditoria'),
				match: '/admin/auditoria',
				get label() {
					return t('Auditoría', 'Audit log');
				},
				permission: 'audit.read'
			}
		]
	}
];
