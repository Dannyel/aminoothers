import type { StoreProductPage } from '#lib/api/types.ts';
import { parseMgFromLabel } from '#lib/reconstitution.ts';
import type { PageServerLoad } from './$types';

/** Máximo que acepta la API por página. */
const PAGE_SIZE = 48;
/** Tope de páginas para el selector (el catálogo es pequeño). */
const MAX_PAGES = 5;

export interface CalculatorPeptide {
	slug: string;
	name: string;
	concentration: string | null;
	/** mg del vial, si la concentración es una cantidad simple. */
	vialMg: number | null;
}

export const load: PageServerLoad = async ({ locals }) => {
	const fetchPage = (page: number) =>
		locals.api.request<StoreProductPage>(
			`/store/products?${new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE), sort: 'name' })}`
		);

	try {
		const first = await fetchPage(1);
		const pages = Math.min(Math.ceil(first.total / PAGE_SIZE), MAX_PAGES);
		const rest = await Promise.all(
			Array.from({ length: pages - 1 }, (_, index) => fetchPage(index + 2))
		);
		const peptides: CalculatorPeptide[] = [first, ...rest]
			.flatMap((result) => result.items)
			.map((product) => ({
				slug: product.slug,
				name: product.name,
				concentration: product.concentration,
				vialMg: parseMgFromLabel(product.concentration)
			}));
		return { peptides, catalogError: false };
	} catch {
		// La calculadora funciona sin catálogo: solo se pierde el selector.
		return { peptides: [] as CalculatorPeptide[], catalogError: true };
	}
};
