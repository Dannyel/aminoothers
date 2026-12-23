import { error, fail } from '@sveltejs/kit';
import type { Lot, LotCertificateState } from '#lib/api/types.ts';
import { t } from '#lib/i18n.ts';
import { ADMIN_LOGIN, requirePermission } from '#lib/server/admin.ts';
import { failFromApi, loadError, optionalText, text } from '#lib/server/forms.ts';
import type { Actions, PageServerLoad } from './$types';

const opts = { loginPath: ADMIN_LOGIN };
const certificateUrl = (lotId: string) =>
	`/admin/inventory/lots/${encodeURIComponent(lotId)}/certificate`;

export const load: PageServerLoad = async ({ locals, params }) => {
	requirePermission(locals, 'inventory.read');
	try {
		const [lot, state] = await Promise.all([
			locals.api.request<Lot>(`/admin/inventory/lots/${encodeURIComponent(params.lotId)}`),
			locals.api.request<LotCertificateState>(certificateUrl(params.lotId))
		]);
		// El lote debe pertenecer al producto de la ruta.
		if (lot.product.id !== params.productId) error(404, t('No encontrado', 'Not found'));
		return { lot, certificate: state.certificate };
	} catch (err) {
		loadError(err, ADMIN_LOGIN);
	}
};

/** Pureza escrita con coma o punto decimal. */
const purity = (data: FormData) => optionalText(data, 'purityPercent')?.replace(',', '.');

export const actions: Actions = {
	upload: async ({ request, locals, params }) => {
		const data = await request.formData();
		const file = data.get('file');
		const values = {
			laboratory: text(data, 'laboratory'),
			purityPercent: purity(data) ?? '',
			analyzedAt: text(data, 'analyzedAt')
		};
		if (!(file instanceof File) || file.size === 0) {
			return fail(400, {
				messages: [t('Seleccione el PDF del certificado.', 'Select the certificate PDF.')],
				values
			});
		}
		const body = new FormData();
		body.append('file', file, file.name);
		for (const [key, value] of Object.entries(values)) body.append(key, value);
		try {
			await locals.api.request(certificateUrl(params.lotId), { method: 'POST', body });
			return {
				success: t(
					'Certificado guardado. Revíselo y publíquelo para mostrarlo en la tienda.',
					'Certificate saved. Review it and publish it to show it in the store.'
				)
			};
		} catch (err) {
			return failFromApi(err, values, opts);
		}
	},

	update: async ({ request, locals, params }) => {
		const data = await request.formData();
		const values = {
			laboratory: text(data, 'laboratory'),
			purityPercent: purity(data) ?? null,
			analyzedAt: text(data, 'analyzedAt')
		};
		try {
			await locals.api.request(certificateUrl(params.lotId), { method: 'PATCH', body: values });
			return { success: t('Datos del certificado actualizados.', 'Certificate details updated.') };
		} catch (err) {
			return failFromApi(err, { ...values, section: 'update' }, opts);
		}
	},

	publish: async ({ request, locals, params }) => {
		const publish = (await request.formData()).get('publish') === 'true';
		try {
			await locals.api.request(certificateUrl(params.lotId), {
				method: 'PATCH',
				body: { isPublished: publish }
			});
			return {
				success: publish
					? t('Certificado publicado en la tienda.', 'Certificate published in the store.')
					: t('Certificado retirado de la tienda.', 'Certificate removed from the store.')
			};
		} catch (err) {
			return failFromApi(err, undefined, opts);
		}
	},

	remove: async ({ locals, params }) => {
		try {
			await locals.api.request(certificateUrl(params.lotId), { method: 'DELETE' });
			return { success: t('Certificado eliminado.', 'Certificate deleted.') };
		} catch (err) {
			return failFromApi(err, undefined, opts);
		}
	}
};
