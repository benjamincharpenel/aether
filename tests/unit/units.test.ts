import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AU, C, G, GM_EARTH, GM_SUN, LIGHT_YEAR, PARSEC } from '@/core/physics/constants';
import { SOURCES } from '@/data/sources';
import { conversions, formatMeasure, naturalUnit, valueIn, write, type Measure } from '@/knowledge/measure';
import { CONVERSIONS, convert, UNIT_IDS, UNITS } from '@/knowledge/units';

describe('unit registry', () => {
  it('describes every unit completely in both languages', () => {
    for (const id of UNIT_IDS) {
      const u = UNITS[id];
      for (const lang of ['fr', 'en'] as const) {
        for (const text of [u.symbol, u.name, u.simple, u.scientific, ...u.examples]) expect(text[lang], id).not.toBe('');
      }
      expect(u.examples.length, id).toBeGreaterThan(0);
      expect(u.sources.length, id).toBeGreaterThan(0);
      for (const s of u.sources) expect(SOURCES[s], `${id}: ${s}`).toBeDefined();
      if (u.kind === 'constant' && u.quantity === null) expect(u.siUnit, id).toBeDefined();
    }
  });

  it('is fully listed in docs/UNITS.md', () => {
    const doc = readFileSync('docs/UNITS.md', 'utf8');
    for (const id of UNIT_IDS) expect(doc, id).toContain(`\`${id}\``);
  });

  it('covers the units listed in the brief', () => {
    const symbols = UNIT_IDS.flatMap((id) => [UNITS[id].symbol.fr, UNITS[id].symbol.en]);
    for (const s of ['M☉', 'kg', 'km', 'm', 'ua', 'au', 'al', 'ly', 'pc', 'c', 'G', 'r_s', 'K', 'Hz', '°', 'rad', '×', '10ⁿ']) {
      expect(symbols, s).toContain(s);
    }
  });

  it('only converts within one quantity', () => {
    for (const [quantity, ids] of Object.entries(CONVERSIONS)) for (const id of ids) expect(UNITS[id].quantity).toBe(quantity);
    expect(() => convert(1, 'kilogram', 'metre')).toThrow('Cannot convert');
    expect(() => convert(1, 'schwarzschildRadius', 'kilometre')).toThrow('context');
  });
});

describe('conversions', () => {
  it.each([
    [1, 'astronomicalUnit', 'kilometre', 149_597_870.7],
    [1, 'lightYear', 'kilometre', 9_460_730_472_580.8],
    [1, 'parsec', 'lightYear', 3.261563777],
    [1, 'parsec', 'astronomicalUnit', 648_000 / Math.PI],
    [1, 'lightYear', 'astronomicalUnit', 63_241.077],
    [180, 'degree', 'radian', Math.PI],
    [1, 'degree', 'microarcsecond', 3.6e9],
    [1, 'speedOfLight', 'kilometrePerSecond', 299_792.458],
    [1, 'year', 'day', 365.25],
    [1, 'solarMass', 'earthMass', GM_SUN / GM_EARTH],
    [50, 'percent', 'ratio', 0.5],
  ] as const)('%d %s in %s', (value, from, to, expected) => {
    expect(convert(value, from, to) / expected).toBeCloseTo(1, 8);
    expect(convert(convert(value, from, to), to, from)).toBeCloseTo(value, 9);
  });

  it('agrees with the published values of the constants', () => {
    expect(C).toBe(299_792_458);
    expect(AU).toBe(149_597_870_700);
    expect(LIGHT_YEAR).toBe(9_460_730_472_580_800);
    expect(PARSEC / 3.085677581491367e16).toBeCloseTo(1, 14); // IAU 2015 Resolution B2
    expect(GM_SUN / G / 1e30).toBeCloseTo(1.9884, 4);
    expect(GM_EARTH / G / 1e24).toBeCloseTo(5.9722, 4);
  });
});

describe('measures', () => {
  const m = (aspect: Measure['aspect'], si: number): Measure => ({ aspect, si });

  it.each([
    [m('diameter', 5), 'metre'],
    [m('diameter', 125e3), 'kilometre'],
    [m('distance', 3 * AU), 'astronomicalUnit'],
    [m('distance', 4 * LIGHT_YEAR), 'lightYear'],
    [m('wavelength', 5e-7), 'nanometre'],
    [m('period', 9.6e-3), 'millisecond'],
    [m('duration', 1958), 'minute'],
    [m('duration', 8 * 86_400), 'day'],
    [m('duration', 30 * 365.25 * 86_400), 'year'],
    [m('speed', C / 2), 'speedOfLight'],
    [m('speed', 7660), 'kilometrePerSecond'],
  ] as const)('writes %o in %s', (measure, unit) => expect(naturalUnit(measure)).toBe(unit));

  it('writes large numbers in words for beginners, in powers of ten otherwise', () => {
    const horizon = m('diameter', 1.27e10);
    expect(formatMeasure(horizon, 'fr', true)).toBe('12,7\u00a0millions de\u00a0km');
    expect(formatMeasure(horizon, 'en', true)).toBe('12.7\u00a0million\u00a0km');
    expect(formatMeasure(horizon, 'fr')).toBe('1,27\u00a0×\u00a010⁷\u00a0km');
    expect(write(horizon, 'fr').power).toBe(true);
    expect(write(horizon, 'fr', true).power).toBe(false);
    expect(formatMeasure(m('mass', (6.5e9 * GM_SUN) / G), 'fr', true)).toBe('6,5\u00a0milliards de\u00a0M☉');
    expect(formatMeasure(m('duration', 8 * 86_400), 'en')).toBe('8\u00a0days');
  });

  it('survives extreme values', () => {
    for (const si of [0, 1e-300, 1e-14, 1, 1e60, 1e300]) {
      for (const aspect of ['mass', 'diameter', 'duration', 'temperature', 'power', 'angle', 'speed', 'share'] as const) {
        const measure = m(aspect, si);
        for (const words of [true, false]) expect(formatMeasure(measure, 'fr', words)).not.toMatch(/NaN|undefined|Infinity/);
        expect(() => conversions(measure, 3)).not.toThrow();
      }
    }
    expect(formatMeasure(m('temperature', 0), 'fr')).toBe('0\u00a0K');
  });

  it('converts to the most readable units, never to an absurd fraction', () => {
    const units = conversions(m('distance', 1.95 * AU), 3).map((c) => c.unit);
    expect(units[0]).toBe('kilometre');
    expect(units).not.toContain('lightYear');
  });

  it('measures r_s with the size it is given', () => {
    const rs = 12_700;
    expect(valueIn({ aspect: 'distance', si: 23 * rs, unit: 'schwarzschildRadius', unitSize: rs })).toBeCloseTo(23, 12);
    expect(() => valueIn({ aspect: 'distance', si: 1, unit: 'schwarzschildRadius' })).toThrow();
  });
});
