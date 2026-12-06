import { redirect } from '@sveltejs/kit';
import { RESEARCHER_COOKIE } from '#lib/researcher-gate.ts';
import { safeRedirectPath } from '#lib/server/session.ts';
import type { RequestHandler } from './$types';

/**
 * Confirmación de la verificación de investigador (formulario del aviso de entrada;
 * funciona sin JavaScript). Solo se guarda si se marcaron las dos declaraciones.
 */
export const POST: RequestHandler = async ({ request, cookies, url }) => {
	const form = await request.formData();
	if (form.get('age') === 'on' && form.get('researcher') === 'on') {
		cookies.set(RESEARCHER_COOKIE, '1', {
			path: '/',
			maxAge: 60 * 60 * 24 * 365,
			sameSite: 'lax',
			httpOnly: true,
			secure: url.protocol === 'https:'
		});
	}
	const back = form.get('redirectTo');
	redirect(303, safeRedirectPath(typeof back === 'string' ? back : null, '/'));
};
