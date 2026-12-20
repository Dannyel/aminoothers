/**
 * Calculadora de reconstitución para uso de laboratorio: a partir de los mg
 * de péptido liofilizado del vial y los mL de solvente agregados, calcula la
 * concentración resultante y, opcionalmente, el volumen que contiene una
 * cantidad dada (para alícuotas con micropipeta). Funciones puras, sin estado.
 */

/** Límites razonables para descartar errores de tipeo. */
export const LIMITS = {
	/** mg de péptido por vial. */
	vialMg: 1000,
	/** mL de solvente. */
	solventMl: 100
} as const;

export type AmountUnit = 'ug' | 'mg';

export interface ReconstitutionInput {
	vialMg: number | null;
	solventMl: number | null;
	/** Cantidad por alícuota; vacía si solo interesa la concentración. */
	amount?: number | null;
	amountUnit?: AmountUnit;
}

export type ReconstitutionField = 'vialMg' | 'solventMl' | 'amount';

export interface Aliquot {
	volumeMl: number;
	volumeUl: number;
	/** Alícuotas completas que rinde el vial. */
	count: number;
}

export type ReconstitutionResult =
	| {
			ok: true;
			concentrationMgPerMl: number;
			concentrationUgPerMl: number;
			aliquot: Aliquot | null;
	  }
	| { ok: false; errors: ReconstitutionField[] };

/** Margen para que errores de coma flotante no quiten una alícuota completa. */
const EPSILON = 1e-9;

const DECIMAL = /^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/;

/** Convierte un texto con punto o coma decimal en número; null si no lo es. */
export function parseDecimal(value: string | null | undefined): number | null {
	const text = value?.trim() ?? '';
	if (!DECIMAL.test(text)) return null;
	const parsed = Number(text.replace(',', '.'));
	return Number.isFinite(parsed) ? parsed : null;
}

function isValid(value: number | null | undefined, max: number): value is number {
	return typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= max;
}

export function calculateReconstitution(input: ReconstitutionInput): ReconstitutionResult {
	const errors: ReconstitutionField[] = [];
	if (!isValid(input.vialMg, LIMITS.vialMg)) errors.push('vialMg');
	if (!isValid(input.solventMl, LIMITS.solventMl)) errors.push('solventMl');
	if (errors.length > 0) return { ok: false, errors };

	const vialMg = input.vialMg as number;
	const solventMl = input.solventMl as number;
	// Se trabaja en µg para evitar decimales innecesarios.
	const totalUg = vialMg * 1000;
	const concentrationUgPerMl = totalUg / solventMl;
	const concentrationMgPerMl = vialMg / solventMl;

	const amount = input.amount;
	if (amount === null || amount === undefined) {
		return { ok: true, concentrationMgPerMl, concentrationUgPerMl, aliquot: null };
	}

	const amountUg = input.amountUnit === 'mg' ? amount * 1000 : amount;
	if (!isValid(amountUg, totalUg)) return { ok: false, errors: ['amount'] };

	return {
		ok: true,
		concentrationMgPerMl,
		concentrationUgPerMl,
		aliquot: {
			volumeMl: amountUg / concentrationUgPerMl,
			volumeUl: (amountUg * 1000) / concentrationUgPerMl,
			count: Math.floor(totalUg / amountUg + EPSILON)
		}
	};
}

const MG_AMOUNT = /(\d+(?:[.,]\d+)?)\s*mg(?![a-z])/gi;
const MG_PER_VOLUME = /mg\s*\/\s*m?l\b/i;

/**
 * Extrae los mg de la concentración de un producto ("5 mg", "10mg") para
 * precargar la calculadora. No adivina: si hay varias cantidades, otra unidad
 * o es una concentración por volumen, devuelve null.
 */
export function parseMgFromLabel(label: string | null | undefined): number | null {
	if (!label || MG_PER_VOLUME.test(label)) return null;
	const matches = [...label.matchAll(MG_AMOUNT)];
	if (matches.length !== 1) return null;
	return parseDecimal(matches[0][1]);
}

/** Capacidades de jeringa graduada disponibles para la vista gráfica (mL). */
export const SYRINGE_SIZES = [0.3, 0.5, 1] as const;
export type SyringeSize = (typeof SYRINGE_SIZES)[number];

/** Jeringa más pequeña donde cabe el volumen; null si supera la mayor. */
export function pickSyringe(volumeMl: number): SyringeSize | null {
	return SYRINGE_SIZES.find((size) => volumeMl <= size + EPSILON) ?? null;
}

/** Marcas de graduación: menores cada 0.01 mL, mayores cada 0.05 o 0.1 mL. */
export function syringeTicks(size: SyringeSize): { ml: number; major: boolean }[] {
	const majorEvery = size === 1 ? 10 : 5;
	const steps = Math.round(size * 100);
	const minorStep = size === 1 ? 2 : 1;
	const ticks: { ml: number; major: boolean }[] = [];
	for (let i = 0; i <= steps; i += minorStep) {
		ticks.push({ ml: i / 100, major: i % majorEvery === 0 });
	}
	return ticks;
}
