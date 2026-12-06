import type { StoreCategory, StoreInfo } from '#lib/api/types.ts';
import { RESEARCHER_COOKIE } from '#lib/researcher-gate.ts';
import { loadError } from '#lib/server/forms.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, cookies }) => {
	const isCustomer = locals.user?.type === 'CUSTOMER';
	try {
		const [info, categories, cartCount] = await Promise.all([
			locals.api.request<StoreInfo>('/store/info'),
			locals.api.request<StoreCategory[]>('/store/categories'),
			isCustomer
				? locals.api
						.request<{ count: number }>('/store/cart/count')
						.then((r) => r.count)
						.catch(() => 0)
				: Promise.resolve(0)
		]);
		return {
			info,
			categories,
			cartCount,
			// Sin la cookie se muestra el aviso de verificación (primera visita).
			researcherVerified: cookies.get(RESEARCHER_COOKIE) === '1'
		};
	} catch (err) {
		loadError(err);
	}
};
