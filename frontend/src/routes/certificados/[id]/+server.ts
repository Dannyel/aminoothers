import { error } from '@sveltejs/kit';
import { API_URL } from '$app/env/private';
import { API_PREFIX } from '#lib/server/api.ts';
import type { RequestHandler } from './$types';
import { t } from '#lib/i18n.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * PDF de un certificado de análisis publicado, servido desde este dominio. La
 * API decide si sigue publicado; aquí solo se reenvía el contenido.
 */
export const GET: RequestHandler = async ({ params, fetch }) => {
	if (!UUID.test(params.id)) error(404, t('No encontrado', 'Not found'));
	const upstream = await fetch(`${API_URL}${API_PREFIX}/store/certificates/${params.id}/file`);
	if (!upstream.ok || !upstream.body)
		error(
			upstream.status === 404 ? 404 : 502,
			t('Certificado no disponible', 'Certificate not available')
		);
	const headers = new Headers({
		'Content-Type': 'application/pdf',
		'Cache-Control': upstream.headers.get('cache-control') ?? 'public, max-age=300',
		'Content-Disposition': `inline; filename="coa-${params.id.slice(0, 8)}.pdf"`,
		'X-Content-Type-Options': 'nosniff'
	});
	const length = upstream.headers.get('content-length');
	if (length) headers.set('Content-Length', length);
	return new Response(upstream.body, { headers });
};
