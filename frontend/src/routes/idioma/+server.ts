import { redirect } from '@sveltejs/kit';
import { isLocale, LOCALE_COOKIE } from '#lib/i18n.ts';
import { safeRedirectPath } from '#lib/server/session.ts';
import type { RequestHandler } from './$types';

/** Cambia el idioma (formulario del selector; funciona sin JavaScript) y vuelve a la página. */
export const POST: RequestHandler = async ({ request, cookies, url }) => {
	const form = await request.formData();
	const locale = form.get('locale');
	if (isLocale(locale)) {
		// Preferencia de interfaz, no un dato sensible: el navegador puede leerla.
		cookies.set(LOCALE_COOKIE, locale, {
			path: '/',
			maxAge: 60 * 60 * 24 * 365,
			sameSite: 'lax',
			httpOnly: false,
			secure: url.protocol === 'https:'
		});
	}
	// Solo rutas internas: evita redirecciones abiertas.
	const back = form.get('redirectTo');
	redirect(303, safeRedirectPath(typeof back === 'string' ? back : null, '/'));
};
