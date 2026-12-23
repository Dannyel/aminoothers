import type { PublicCertificate, StoreProductDetail } from '#lib/api/types.ts';
import { takeFlash } from '#lib/server/flash.ts';
import { loadError } from '#lib/server/forms.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, cookies }) => {
	const slug = encodeURIComponent(params.slug);
	try {
		const [product, certificates] = await Promise.all([
			locals.api.request<StoreProductDetail>(`/store/products/${slug}`),
			// Los certificados son un complemento: si fallan, la ficha se muestra igual.
			locals.api
				.request<PublicCertificate[]>(`/store/products/${slug}/certificates`)
				.catch(() => [] as PublicCertificate[])
		]);
		return { flash: takeFlash(cookies), product, certificates };
	} catch (err) {
		loadError(err);
	}
};
