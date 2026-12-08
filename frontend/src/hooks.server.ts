import type { Handle } from '@sveltejs/kit/hooks';
import { API_URL } from '$app/env/private';
import { getRequestEvent } from '$app/server';
import { createApiClient } from '#lib/server/api.ts';
import { resolveSession } from '#lib/server/session.ts';
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, setServerLocaleResolver } from '#lib/i18n.ts';

// t() lee el idioma de la petición en curso (cargas, acciones y render en el servidor).
setServerLocaleResolver(() => getRequestEvent().locals.locale);

export const handle: Handle = async ({ event, resolve }) => {
	// El chequeo de salud no usa sesión ni IP del cliente. Los healthchecks
	// internos (Railway, Docker) llegan sin X-Forwarded-For, y getClientAddress()
	// lanzaría un error con ADDRESS_HEADER configurado.
	if (event.url.pathname === '/health') return resolve(event);

	const cookieLocale = event.cookies.get(LOCALE_COOKIE);
	event.locals.locale = isLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;

	// La API aplica el rate limiting y registra sesiones por la IP del cliente,
	// no por la de este servidor.
	const forwarded = {
		'X-Forwarded-For': event.getClientAddress(),
		'User-Agent': event.request.headers.get('user-agent') ?? 'desconocido'
	};
	const anonymous = createApiClient(API_URL, event.fetch, { headers: forwarded });
	const session = await resolveSession(event.cookies, anonymous);

	event.locals.user = session?.user ?? null;
	event.locals.accessToken = session?.accessToken;
	event.locals.api = session
		? createApiClient(API_URL, event.fetch, { headers: forwarded, token: session.accessToken })
		: anonymous;

	const response = await resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', event.locals.locale)
	});
	response.headers.set('X-Frame-Options', 'DENY');
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set(
		'Permissions-Policy',
		'camera=(), microphone=(), geolocation=(), payment=()'
	);
	return response;
};
