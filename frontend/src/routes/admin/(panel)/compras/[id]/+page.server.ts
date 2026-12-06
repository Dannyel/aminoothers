import type { PurchaseOrderDetail } from '#lib/api/types.ts';
import { ADMIN_LOGIN, requirePermission } from '#lib/server/admin.ts';
import { failFromApi, loadError } from '#lib/server/forms.ts';
import { receiptFromForm } from '#lib/server/purchase-orders.ts';
import type { Actions, PageServerLoad } from './$types';
import { t } from '#lib/i18n.ts';

export const load: PageServerLoad = async ({ locals, params }) => {
	requirePermission(locals, 'purchases.read');
	try {
		return {
			order: await locals.api.request<PurchaseOrderDetail>(
				`/admin/purchase-orders/${encodeURIComponent(params.id)}`
			)
		};
	} catch (err) {
		loadError(err, ADMIN_LOGIN);
	}
};

const opts = { loginPath: ADMIN_LOGIN };
const path = (id: string, action: string) =>
	`/admin/purchase-orders/${encodeURIComponent(id)}/${action}`;

/** message: [español, inglés]; se traduce al responder, con el idioma de la petición. */
const transition = (
	action: 'approve' | 'cancel' | 'close',
	message: readonly [es: string, en: string]
) =>
	(async ({ locals, params }) => {
		try {
			await locals.api.request(path(params.id, action), { method: 'POST' });
			return { success: t(...message) };
		} catch (err) {
			return failFromApi(err, undefined, opts);
		}
	}) satisfies Actions[string];

export const actions: Actions = {
	approve: transition('approve', ['Orden aprobada.', 'Order approved.']),
	cancel: transition('cancel', ['Orden cancelada.', 'Order cancelled.']),
	close: transition('close', ['Orden cerrada con faltante.', 'Order closed with shortfall.']),

	receive: async ({ request, locals, params }) => {
		const body = receiptFromForm(await request.formData());
		if (body.items.length === 0) {
			return {
				messages: [
					t(
						'Indique la cantidad recibida en al menos una línea.',
						'Enter the quantity received on at least one line.'
					)
				]
			};
		}
		try {
			await locals.api.request(path(params.id, 'receipts'), { method: 'POST', body });
			return {
				success: t(
					'Recepción registrada: las existencias ya están en inventario.',
					'Receipt recorded: the stock is now in inventory.'
				)
			};
		} catch (err) {
			return failFromApi(err, undefined, opts);
		}
	}
};
