import type { LotVerification } from '#lib/api/types.ts';
import { t } from '#lib/i18n.ts';
import { ApiError } from '#lib/server/api.ts';
import type { PageServerLoad } from './$types';

/** Mismo formato que acepta el inventario para los números de lote. */
const LOT_NUMBER = /^[A-Za-z0-9./_-]{1,50}$/;

export const load: PageServerLoad = async ({ locals, url }) => {
	const lot = (url.searchParams.get('lote') ?? '').trim();
	if (!lot) return { lot, verification: null, error: null };
	if (!LOT_NUMBER.test(lot)) {
		return {
			lot: lot.slice(0, 50),
			verification: null,
			error: t(
				'El número de lote solo tiene letras, números y los signos . / _ -',
				'A lot number only contains letters, numbers and the characters . / _ -'
			)
		};
	}
	try {
		const verification = await locals.api.request<LotVerification>(
			`/store/lot-verification?${new URLSearchParams({ lot })}`
		);
		return { lot, verification, error: null };
	} catch (err) {
		const tooMany = err instanceof ApiError && err.status === 429;
		return {
			lot,
			verification: null,
			error: tooMany
				? t(
						'Demasiadas consultas seguidas. Espere un minuto e inténtelo de nuevo.',
						'Too many lookups in a row. Wait a minute and try again.'
					)
				: t(
						'No se pudo verificar el lote en este momento. Inténtelo más tarde.',
						'The lot could not be verified right now. Please try again later.'
					)
		};
	}
};
