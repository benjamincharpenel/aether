import type { Language } from './types';

const NBSP = '\u00a0';
const MINUS = '\u2212';
const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Significant digits, with powers of ten outside [0.001, 1e6). */
export function formatNumber(value: number, lang: Language, digits = 3): string {
  if (value === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1e6 || abs < 1e-3) {
    let exponent = Math.floor(Math.log10(abs));
    let mantissa = Number((value / 10 ** exponent).toPrecision(digits));
    if (Math.abs(mantissa) >= 10) {
      mantissa /= 10;
      exponent += 1;
    }
    const power = String(Math.abs(exponent)).replace(/\d/g, (d) => SUPERSCRIPTS.charAt(Number(d)));
    const m = new Intl.NumberFormat(lang, { maximumSignificantDigits: digits }).format(mantissa);
    return `${m}${NBSP}×${NBSP}10${exponent < 0 ? '⁻' : ''}${power}`;
  }
  return new Intl.NumberFormat(lang, { maximumSignificantDigits: Math.max(digits, abs >= 1000 ? 4 : 0) })
    .format(value)
    .replace('-', MINUS);
}

/** Fixed number of decimals, for values that change continuously on screen. */
export const formatFixed = (value: number, lang: Language, decimals: number): string =>
  new Intl.NumberFormat(lang, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    .format(value)
    .replace('-', MINUS);

const SCALES: Record<Language, readonly [size: number, one: string, many: string][]> = {
  fr: [
    [1e9, 'milliard', 'milliards'],
    [1e6, 'million', 'millions'],
  ],
  en: [
    [1e12, 'trillion', 'trillion'],
    [1e9, 'billion', 'billion'],
    [1e6, 'million', 'million'],
  ],
};

/**
 * Large numbers in words, "4.3 million", from one million to 10^15. French has no everyday word
 * above the billion and says "4 300 milliards".
 */
export function formatWords(value: number, lang: Language, digits = 3): string {
  const rounded = Number(value.toPrecision(digits));
  const scale = SCALES[lang].find(([size]) => rounded >= size);
  if (!scale || rounded >= 1e15) return formatNumber(value, lang, digits);
  const [size, one, many] = scale;
  const n = rounded / size;
  return `${formatNumber(n, lang, digits)}${NBSP}${n >= 2 ? many : one}`;
}

export const formatPercent = (ratio: number, lang: Language, digits = 3): string =>
  new Intl.NumberFormat(lang, { style: 'percent', maximumSignificantDigits: digits }).format(ratio);
