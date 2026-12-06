// See https://svelte.dev/docs/kit/types#app.d.ts
import type { Me } from '#lib/api/types.ts';
import type { ApiClient } from '#lib/server/api.ts';
import type { Locale } from '#lib/i18n.ts';

declare global {
	namespace App {
		interface Locals {
			/** Usuario autenticado de la petición, o null. */
			user: Me | null;
			accessToken?: string;
			/** Cliente de la API con la IP del cliente y, si hay sesión, su token. */
			api: ApiClient;
			/** Idioma de la interfaz (cookie `lang`; inglés por defecto). */
			locale: Locale;
		}
	}
}

export {};
