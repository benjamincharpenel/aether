import { AU, LIGHT_YEAR } from '@/core/physics/constants';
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

const unit = (value: number, name: string, lang: Language): string =>
  `${formatNumber(value, lang)}${NBSP}${name}`;

export function formatLength(metres: number, lang: Language): string {
  if (metres >= 0.1 * LIGHT_YEAR) return unit(metres / LIGHT_YEAR, lang === 'fr' ? 'a.-l.' : 'ly', lang);
  if (metres >= 0.1 * AU) return unit(metres / AU, lang === 'fr' ? 'ua' : 'au', lang);
  return metres >= 1000 ? unit(metres / 1000, 'km', lang) : unit(metres, 'm', lang);
}

export function formatDuration(seconds: number, lang: Language): string {
  if (seconds < 1) return unit(seconds * 1000, 'ms', lang);
  if (seconds < 120) return unit(seconds, 's', lang);
  if (seconds < 7200) return unit(seconds / 60, 'min', lang);
  if (seconds < 172_800) return unit(seconds / 3600, 'h', lang);
  return unit(seconds / 86_400, lang === 'fr' ? 'jours' : 'days', lang);
}

export const formatTemperature = (kelvin: number, lang: Language): string => unit(kelvin, 'K', lang);

export const formatPercent = (ratio: number, lang: Language, digits = 3): string =>
  new Intl.NumberFormat(lang, { style: 'percent', maximumSignificantDigits: digits }).format(ratio);

export function formatAngle(radians: number, lang: Language, decimals = 1): string {
  return `${formatFixed((radians * 180) / Math.PI, lang, decimals)}°`;
}
