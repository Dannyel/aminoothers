import type { ReturnRecord } from '#lib/api/types.ts';
import { ADMIN_LOGIN, requirePermission } from '#lib/server/admin.ts';
import { failFromApi, loadError, optionalText, text } from '#lib/server/forms.ts';
import type { Actions, PageServerLoad } from './$types';
import { t } from '#lib/i18n.ts';

export const load: PageServerLoad = async ({ locals, params }) => {
	requirePermission(locals, 'orders.read');
	try {
		return {
			ret: await locals.api.request<ReturnRecord>(`/admin/returns/${encodeURIComponent(params.id)}`)
		};
	} catch (err) {
		loadError(err, ADMIN_LOGIN);
	}
};

const opts = { loginPath: ADMIN_LOGIN };
const path = (id: string, action: string) => `/admin/returns/${encodeURIComponent(id)}/${action}`;

async function post(locals: App.Locals, url: string, body: object, success: string) {
	try {
		await locals.api.request(url, { method: 'POST', body });
		return { success };
	} catch (err) {
		return failFromApi(err, undefined, opts);
	}
}

export const actions: Actions = {
	approve: ({ locals, params }) =>
		post(locals, path(params.id, 'approve'), {}, t('Devolución aprobada.', 'Return approved.')),
	reject: async ({ request, locals, params }) =>
		post(
			locals,
			path(params.id, 'reject'),
			{ reason: text(await request.formData(), 'reason') },
			t('Devolución rechazada.', 'Return rejected.')
		),
	receive: ({ locals, params }) =>
		post(
			locals,
			path(params.id, 'receive'),
			{},
			t(
				'Unidades recibidas: quedan pendientes de inspección.',
				'Units received: pending inspection.'
			)
		),
	inspect: async ({ request, locals, params }) => {
		const data = await request.formData();
		return post(
			locals,
			path(params.id, `items/${encodeURIComponent(text(data, 'itemId'))}/inspect`),
			{
				disposition: text(data, 'disposition'),
				conditionNotes: optionalText(data, 'conditionNotes')
			},
			t('Inspección registrada.', 'Inspection recorded.')
		);
	}
};
