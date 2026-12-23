import type { RestockAlert } from '#lib/api/types.ts';
import { t } from '#lib/i18n.ts';
import { failFromApi, loadError, text } from '#lib/server/forms.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	try {
		return { alerts: await locals.api.request<RestockAlert[]>('/store/restock-alerts') };
	} catch (err) {
		loadError(err);
	}
};

export const actions: Actions = {
	cancel: async ({ request, locals }) => {
		const slug = text(await request.formData(), 'slug');
		try {
			await locals.api.request(`/store/products/${encodeURIComponent(slug)}/restock-alert`, {
				method: 'DELETE'
			});
			return { success: t('Aviso cancelado.', 'Alert cancelled.') };
		} catch (err) {
			return failFromApi(err);
		}
	}
};
