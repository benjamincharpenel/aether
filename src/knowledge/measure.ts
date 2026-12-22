/** A value with its meaning. Units are chosen and written here, from the registry. */
import { formatFixed, formatNumber, formatWords } from '@/i18n/format';
import type { Language } from '@/i18n/types';
import { QUANTITY_OF, type Aspect } from './types';
import { CONVERSIONS, UNITS, type UnitId } from './units';

const NBSP = '\u00a0';

export interface Measure {
  aspect: Aspect;
  /** Value in the coherent SI unit of the quantity. */
  si: number;
  /** Unit to write it in; chosen from the order of magnitude when absent. */
  unit?: UnitId;
  /** Size of `unit` in SI, for units that depend on the context, such as r_s. */
  unitSize?: number;
  /** Fixed number of decimals, for values that change continuously on screen. */
  decimals?: number;
}

export interface Written {
  /** What precedes the unit, including the multiplication sign of ratios. */
  number: string;
  symbol: string;
  unit: UnitId;
  /** True when the number uses a power of ten. */
  power: boolean;
}

const LENGTHS: readonly [min: number, unit: UnitId][] = [
  [0.1 * (UNITS.lightYear.si ?? 0), 'lightYear'],
  [0.1 * (UNITS.astronomicalUnit.si ?? 0), 'astronomicalUnit'],
  [1000, 'kilometre'],
  [1, 'metre'],
];
const TIMES: readonly [min: number, unit: UnitId][] = [
  [2 * 365.25 * 86_400, 'year'],
  [172_800, 'day'],
  [7200, 'hour'],
  [120, 'minute'],
  [1, 'second'],
  [0, 'millisecond'],
];
const pick = (value: number, table: readonly [number, UnitId][], fallback: UnitId): UnitId =>
  table.find(([min]) => Math.abs(value) >= min)?.[1] ?? fallback;

/** The unit in which a value reads best. */
export function naturalUnit({ aspect, si, unit }: Measure): UnitId {
  if (unit) return unit;
  switch (QUANTITY_OF[aspect]) {
    case 'mass':
      return 'solarMass';
    case 'length':
      return aspect === 'wavelength' && si < 1e-3 ? 'nanometre' : pick(si, LENGTHS, 'metre');
    case 'time':
      return si === 0 ? 'second' : pick(si, TIMES, 'millisecond');
    case 'speed':
      return si >= 0.001 * (UNITS.speedOfLight.si ?? 1) ? 'speedOfLight' : 'kilometrePerSecond';
    case 'acceleration':
      return 'standardGravity';
    case 'temperature':
      return 'kelvin';
    case 'angle':
      return 'degree';
    case 'frequency':
      return 'hertz';
    case 'power':
      return 'solarLuminosity';
    case 'ratio':
      return aspect === 'share' ? 'percent' : 'ratio';
  }
}

/** Size of the unit of a measure, in SI. */
function sizeOf(m: Measure, unit: UnitId): number {
  const size = m.unitSize ?? UNITS[unit].si;
  if (size === null) throw new Error(`The size of ${unit} must be given`);
  return size;
}

export const valueIn = (m: Measure, unit = naturalUnit(m)): number => m.si / sizeOf(m, unit);

/**
 * Splits a measure into a number and a unit symbol.
 * @param words writes large numbers in words ("4.3 million") instead of powers of ten
 */
export function write(m: Measure, lang: Language, words = false): Written {
  const unit = naturalUnit(m);
  const value = valueIn(m, unit);
  const symbol = UNITS[unit].symbol[lang];
  const abs = Math.abs(value);
  const power = value !== 0 && (abs >= 1e6 || abs < 1e-3) && m.decimals === undefined;
  const spoken = words && abs >= 1e6 && abs < 1e15 && m.decimals === undefined;
  const number = m.decimals !== undefined ? formatFixed(value, lang, m.decimals) : spoken ? formatWords(value, lang) : formatNumber(value, lang);
  if (unit === 'ratio') return { number, symbol, unit, power: power && !spoken };
  return {
    // French says "4,3 millions de km".
    number: spoken && lang === 'fr' ? `${number} ${/^[aeiouh]/i.test(symbol) ? 'd’' : 'de'}` : number,
    symbol,
    unit,
    power: power && !spoken,
  };
}

/** Plain text of a measure, r_s being left for the typesetter. */
export function formatMeasure(m: Measure, lang: Language, words = false): string {
  const { number, symbol, unit } = write(m, lang, words);
  if (unit === 'ratio') return `${symbol}${NBSP}${number}`;
  if (unit === 'degree' || (unit === 'percent' && lang === 'en')) return `${number}${symbol}`;
  return `${number}${number.endsWith('’') ? '' : NBSP}${symbol}`;
}

/** The same value in other units of its quantity, the most readable first. Tiny fractions are left out. */
export function conversions(m: Measure, count: number): Measure[] {
  const current = naturalUnit(m);
  const readability = (unit: UnitId): number => {
    const digits = Math.log10(Math.abs(m.si / (UNITS[unit].si ?? 1)));
    return digits >= 0 ? digits : -digits * 3;
  };
  return (CONVERSIONS[QUANTITY_OF[m.aspect]] ?? [])
    .filter((unit) => unit !== current && m.si !== 0)
    .toSorted((a, b) => readability(a) - readability(b))
    .filter((unit, i) => i === 0 || Math.abs(m.si / (UNITS[unit].si ?? 1)) >= 1e-3)
    .slice(0, count)
    .map((unit) => ({ aspect: m.aspect, si: m.si, unit }));
}
