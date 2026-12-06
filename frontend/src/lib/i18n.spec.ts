import { describe, expect, it } from 'vitest';
import {
	bilingual,
	DEFAULT_LOCALE,
	intlLocale,
	isLocale,
	setServerLocaleResolver,
	t
} from './i18n.ts';

describe('i18n', () => {
	it('solo acepta los idiomas de la interfaz', () => {
		expect(isLocale('en')).toBe(true);
		expect(isLocale('es')).toBe(true);
		expect(isLocale('fr')).toBe(false);
		expect(isLocale(undefined)).toBe(false);
	});

	it('usa inglés por defecto', () => {
		expect(DEFAULT_LOCALE).toBe('en');
		setServerLocaleResolver(() => undefined);
		expect(t('Hola', 'Hello')).toBe('Hello');
		expect(intlLocale()).toBe('en-US');
	});

	it('traduce según el idioma de la petición y las tablas bilingües lo siguen', () => {
		let current: 'en' | 'es' = 'es';
		setServerLocaleResolver(() => current);
		const labels = bilingual({ OK: ['Listo', 'Done'] });
		expect(t('Hola', 'Hello')).toBe('Hola');
		expect(labels.OK).toBe('Listo');
		expect(intlLocale()).toBe('es-GT');
		current = 'en';
		expect(labels.OK).toBe('Done');
		expect(Object.keys(labels)).toEqual(['OK']);
	});

	it('si no hay petición en curso, vuelve al idioma por defecto', () => {
		setServerLocaleResolver(() => {
			throw new Error('fuera de una petición');
		});
		expect(t('Hola', 'Hello')).toBe('Hello');
	});
});
