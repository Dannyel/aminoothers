import { error, redirect } from '@sveltejs/kit';
import { API_URL } from '$app/env/private';
import { ADMIN_LOGIN } from '#lib/server/admin.ts';
import { API_PREFIX } from '#lib/server/api.ts';
import type { RequestHandler } from './$types';
import { t } from '#lib/i18n.ts';

/**
 * PDF del certificado para el personal (también sin publicar). El navegador
 * nunca recibe el token: el BFF lo pide a la API con la sesión del usuario.
 */
export const GET: RequestHandler = async ({ locals, params, fetch, getClientAddress }) => {
	if (locals.user?.type !== 'STAFF' || !locals.accessToken) redirect(303, ADMIN_LOGIN);
	const response = await fetch(
		`${API_URL}${API_PREFIX}/admin/inventory/lots/${encodeURIComponent(params.lotId)}/certificate/file`,
		{
			headers: {
				Authorization: `Bearer ${locals.accessToken}`,
				'X-Forwarded-For': getClientAddress()
			}
		}
	);
	if (response.status === 403)
		error(
			403,
			t('No tiene permiso para ver certificados', "You don't have permission to view certificates")
		);
	if (!response.ok || !response.body)
		error(
			response.status === 404 ? 404 : 502,
			t('Certificado no disponible', 'Certificate not available')
		);
	// Se descarga: los visores de PDF no funcionan dentro de una política sandbox.
	return new Response(response.body, {
		headers: {
			'Content-Type': 'application/pdf',
			'Cache-Control': 'private, no-store',
			'Content-Disposition': 'attachment; filename="certificado.pdf"',
			'X-Content-Type-Options': 'nosniff',
			'Content-Security-Policy': "sandbox; default-src 'none'"
		}
	});
};
