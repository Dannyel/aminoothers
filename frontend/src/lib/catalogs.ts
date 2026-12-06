import { t } from '#lib/i18n.ts';

/**
 * Catálogos simples: segmento de URL en español → recurso de la API.
 * Los textos son getters: se leen en el idioma de la petición al cargar la página.
 */
export const SIMPLE_CATALOGS = {
	marcas: {
		kind: 'brands',
		get title() {
			return t('Marcas', 'Brands');
		},
		get singular() {
			return t('marca', 'brand');
		}
	},
	fabricantes: {
		kind: 'manufacturers',
		get title() {
			return t('Fabricantes', 'Manufacturers');
		},
		get singular() {
			return t('fabricante', 'manufacturer');
		}
	},
	presentaciones: {
		kind: 'presentations',
		get title() {
			return t('Presentaciones', 'Presentations');
		},
		get singular() {
			return t('presentación', 'presentation');
		},
		get hint() {
			return t(
				'Caja, blister, frasco, tableta, cápsula, unidad, tubo…',
				'Box, blister, bottle, tablet, capsule, unit, tube…'
			);
		}
	},
	concentraciones: {
		kind: 'concentrations',
		get title() {
			return t('Concentraciones', 'Strengths');
		},
		get singular() {
			return t('concentración', 'strength');
		},
		get hint() {
			return t(
				'Tal como se muestra al cliente: 500 mg, 10 ml, 5 %, 875 mg + 125 mg…',
				'As shown to the customer: 500 mg, 10 ml, 5 %, 875 mg + 125 mg…'
			);
		}
	},
	'principios-activos': {
		kind: 'active-ingredients',
		get title() {
			return t('Principios activos', 'Active ingredients');
		},
		get singular() {
			return t('principio activo', 'active ingredient');
		}
	},
	etiquetas: {
		kind: 'tags',
		get title() {
			return t('Etiquetas', 'Tags');
		},
		get singular() {
			return t('etiqueta', 'tag');
		}
	}
} as const satisfies Record<
	string,
	{ kind: string; title: string; singular: string; hint?: string }
>;

export type SimpleCatalogSlug = keyof typeof SIMPLE_CATALOGS;

export function simpleCatalog(slug: string) {
	return Object.hasOwn(SIMPLE_CATALOGS, slug) ? SIMPLE_CATALOGS[slug as SimpleCatalogSlug] : null;
}
