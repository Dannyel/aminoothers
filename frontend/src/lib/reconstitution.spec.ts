import { describe, expect, it } from 'vitest';
import {
	calculateReconstitution,
	LIMITS,
	parseDecimal,
	parseMgFromLabel,
	pickSyringe,
	syringeTicks
} from './reconstitution.ts';

describe('parseDecimal', () => {
	it('acepta punto o coma decimal y espacios', () => {
		expect(parseDecimal('2.5')).toBe(2.5);
		expect(parseDecimal('2,5')).toBe(2.5);
		expect(parseDecimal(' 10 ')).toBe(10);
	});

	it('devuelve null si no es un número', () => {
		expect(parseDecimal('')).toBeNull();
		expect(parseDecimal(null)).toBeNull();
		expect(parseDecimal('abc')).toBeNull();
		expect(parseDecimal('1,2,3')).toBeNull();
		expect(parseDecimal('Infinity')).toBeNull();
	});
});

describe('calculateReconstitution', () => {
	it('calcula la concentración del vial reconstituido', () => {
		const result = calculateReconstitution({ vialMg: 5, solventMl: 2 });
		expect(result.ok).toBe(true);
		if (!result.ok) return;
		expect(result.concentrationMgPerMl).toBe(2.5);
		expect(result.concentrationUgPerMl).toBe(2500);
		expect(result.aliquot).toBeNull();
	});

	it('calcula el volumen y el número de alícuotas para una cantidad en µg', () => {
		const result = calculateReconstitution({
			vialMg: 5,
			solventMl: 2,
			amount: 250,
			amountUnit: 'ug'
		});
		expect(result.ok).toBe(true);
		if (!result.ok) return;
		expect(result.aliquot).toEqual({ volumeMl: 0.1, volumeUl: 100, count: 20 });
	});

	it('acepta la cantidad en mg', () => {
		const result = calculateReconstitution({
			vialMg: 10,
			solventMl: 3,
			amount: 1,
			amountUnit: 'mg'
		});
		expect(result.ok).toBe(true);
		if (!result.ok) return;
		expect(result.aliquot?.volumeMl).toBeCloseTo(0.3, 10);
		expect(result.aliquot?.volumeUl).toBeCloseTo(300, 10);
		expect(result.aliquot?.count).toBe(10);
	});

	it('cuenta solo alícuotas completas', () => {
		const result = calculateReconstitution({
			vialMg: 5,
			solventMl: 1,
			amount: 300,
			amountUnit: 'ug'
		});
		expect(result.ok && result.aliquot?.count).toBe(16);
	});

	it('rechaza valores faltantes, cero o negativos', () => {
		expect(calculateReconstitution({ vialMg: null, solventMl: 2 })).toEqual({
			ok: false,
			errors: ['vialMg']
		});
		expect(calculateReconstitution({ vialMg: 0, solventMl: -1 })).toEqual({
			ok: false,
			errors: ['vialMg', 'solventMl']
		});
	});

	it('rechaza valores fuera de los límites', () => {
		const result = calculateReconstitution({
			vialMg: LIMITS.vialMg + 1,
			solventMl: LIMITS.solventMl + 1
		});
		expect(result).toEqual({ ok: false, errors: ['vialMg', 'solventMl'] });
	});

	it('rechaza una cantidad mayor que el contenido del vial', () => {
		const result = calculateReconstitution({
			vialMg: 5,
			solventMl: 2,
			amount: 6,
			amountUnit: 'mg'
		});
		expect(result).toEqual({ ok: false, errors: ['amount'] });
	});

	it('ignora una cantidad vacía', () => {
		const result = calculateReconstitution({
			vialMg: 5,
			solventMl: 2,
			amount: null,
			amountUnit: 'ug'
		});
		expect(result.ok && result.aliquot).toBeNull();
	});
});

describe('parseMgFromLabel', () => {
	it('extrae los mg de una concentración simple', () => {
		expect(parseMgFromLabel('5 mg')).toBe(5);
		expect(parseMgFromLabel('10mg')).toBe(10);
		expect(parseMgFromLabel('2,5 mg / vial')).toBe(2.5);
	});

	it('no adivina en etiquetas combinadas o con otras unidades', () => {
		expect(parseMgFromLabel('875 mg + 125 mg')).toBeNull();
		expect(parseMgFromLabel('500 mcg')).toBeNull();
		expect(parseMgFromLabel('5 mg/mL')).toBeNull();
		expect(parseMgFromLabel(null)).toBeNull();
		expect(parseMgFromLabel('')).toBeNull();
	});
});

describe('pickSyringe', () => {
	it('elige la jeringa más pequeña donde cabe el volumen', () => {
		expect(pickSyringe(0.1)).toBe(0.3);
		expect(pickSyringe(0.3)).toBe(0.3);
		expect(pickSyringe(0.31)).toBe(0.5);
		expect(pickSyringe(0.75)).toBe(1);
		expect(pickSyringe(1.2)).toBeNull();
	});
});

describe('syringeTicks', () => {
	it('gradúa la de 0.3 mL cada 0.01 mL con marcas mayores cada 0.05', () => {
		const ticks = syringeTicks(0.3);
		expect(ticks).toHaveLength(31);
		expect(ticks.filter((t) => t.major).map((t) => t.ml)).toEqual([
			0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3
		]);
	});

	it('gradúa la de 1 mL cada 0.02 mL con marcas mayores cada 0.1', () => {
		const ticks = syringeTicks(1);
		expect(ticks).toHaveLength(51);
		expect(ticks.filter((t) => t.major)).toHaveLength(11);
		expect(ticks.at(-1)).toEqual({ ml: 1, major: true });
	});
});
