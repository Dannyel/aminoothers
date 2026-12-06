/**
 * Idioma de la interfaz (inglés por defecto, español opcional). Cada texto se escribe en los
 * dos idiomas donde se usa: t('Texto en español', 'Text in English').
 *
 * El idioma sale de la cookie `lang` (hooks.server.ts). En el servidor se lee de la petición
 * en curso; en el navegador, de page.data.locale (lo devuelve el layout raíz).
 * El contenido que viene de la base de datos (productos, categorías…) no se traduce.
 */
import { page } from '$app/state';

export const LOCALES = ['en', 'es'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_COOKIE = 'lang';

export function isLocale(value: unknown): value is Locale {
	return value === 'en' || value === 'es';
}

let serverResolver: (() => Locale | undefined) | null = null;

/** hooks.server.ts registra cómo leer el idioma de la petición en curso. */
export function setServerLocaleResolver(resolver: () => Locale | undefined): void {
	serverResolver = resolver;
}

export function locale(): Locale {
	if (serverResolver) {
		try {
			const fromRequest = serverResolver();
			if (fromRequest) return fromRequest;
		} catch {
			// Fuera de una petición: se usa page.data.
		}
	}
	try {
		const fromPage = (page.data as { locale?: unknown } | undefined)?.locale;
		if (isLocale(fromPage)) return fromPage;
	} catch {
		// page no está disponible (fuera de un componente o una carga).
	}
	return DEFAULT_LOCALE;
}

/** Devuelve el texto del idioma activo. */
export function t(es: string, en: string): string {
	return locale() === 'es' ? es : en;
}

/** Locale de Intl para fechas, números y moneda. */
export function intlLocale(value: Locale = locale()): string {
	return value === 'es' ? 'es-GT' : 'en-US';
}

/**
 * Tabla de etiquetas en los dos idiomas que se lee como un Record normal:
 * LABELS[key] devuelve el texto del idioma activo en el momento de leerlo.
 */
export function bilingual<K extends string>(
	entries: Record<K, readonly [es: string, en: string]>
): Record<K, string> {
	const result = {} as Record<K, string>;
	for (const key of Object.keys(entries) as K[]) {
		Object.defineProperty(result, key, {
			enumerable: true,
			get: () => t(entries[key][0], entries[key][1])
		});
	}
	return result;
}
