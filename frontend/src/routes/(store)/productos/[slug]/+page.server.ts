import type { PublicCertificate, RestockAlert, StoreProductDetail } from '#lib/api/types.ts';
import { t } from '#lib/i18n.ts';
import { takeFlash } from '#lib/server/flash.ts';
import { failFromApi, loadError } from '#lib/server/forms.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, cookies }) => {
	const slug = encodeURIComponent(params.slug);
	const isCustomer = locals.user?.type === 'CUSTOMER';
	try {
		const [product, certificates, alerts] = await Promise.all([
			locals.api.request<StoreProductDetail>(`/store/products/${slug}`),
			// Los certificados y los avisos son un complemento: si fallan, la ficha se muestra igual.
			locals.api
				.request<PublicCertificate[]>(`/store/products/${slug}/certificates`)
				.catch(() => [] as PublicCertificate[]),
			isCustomer
				? locals.api
						.request<RestockAlert[]>('/store/restock-alerts')
						.catch(() => [] as RestockAlert[])
				: Promise.resolve([] as RestockAlert[])
		]);
		return {
			flash: takeFlash(cookies),
			product,
			certificates,
			restockAlertActive: alerts.some((alert) => alert.product.id === product.id)
		};
	} catch (err) {
		loadError(err);
	}
};

export const actions: Actions = {
	/** Pide el aviso por correo cuando el producto vuelva a tener existencias. */
	restockAlert: async ({ locals, params, url }) => {
		try {
			await locals.api.request(`/store/products/${encodeURIComponent(params.slug)}/restock-alert`, {
				method: 'POST'
			});
			return {
				restock: t(
					'Listo: le avisaremos por correo cuando vuelva a haber existencias.',
					"Done: we'll email you when it's back in stock."
				)
			};
		} catch (err) {
			return failFromApi(err, undefined, {
				loginPath: `/login?redirectTo=${encodeURIComponent(url.pathname)}`
			});
		}
	},

	cancelRestockAlert: async ({ locals, params, url }) => {
		try {
			await locals.api.request(`/store/products/${encodeURIComponent(params.slug)}/restock-alert`, {
				method: 'DELETE'
			});
			return { restock: t('Aviso cancelado.', 'Alert cancelled.') };
		} catch (err) {
			return failFromApi(err, undefined, {
				loginPath: `/login?redirectTo=${encodeURIComponent(url.pathname)}`
			});
		}
	}
};
