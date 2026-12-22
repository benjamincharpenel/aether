/**
 * Comparisons with familiar objects, computed from the value on screen.
 *
 * Rules: a value is only compared with a reference measured in the same aspect (never a mass with a
 * volume, never a radius with a diameter); the reference whose size is closest wins, because
 * "4 times" speaks and "4 million times" does not; both directions are worded without ambiguity.
 */
import { C, R_EARTH } from '@/core/physics/constants';
import { formatNumber, formatWords } from '@/i18n/format';
import type { Language } from '@/i18n/types';
import { frenchSpacing } from '@/i18n/typography';
import { formatMeasure, type Measure } from './measure';
import { REFERENCES, type ReferenceObject } from './references';
import type { Aspect } from './types';

export interface Comparison {
  reference: ReferenceObject;
  /** Value divided by reference. */
  ratio: number;
}

/** Beyond this the ratio says nothing to anyone. */
const MAX_RATIO = 1e13;

/** How hard a ratio is to picture: 0 around 3, growing with the order of magnitude. */
const effort = (ratio: number): number => {
  const log = Math.log10(ratio);
  return log >= 0 ? Math.abs(log - 0.5) : 0.5 - log * 1.3;
};

export function compare(measure: Measure, count = 1): Comparison[] {
  if (!(measure.si > 0) || !Number.isFinite(measure.si)) return [];
  return REFERENCES.filter((r) => r.aspect === measure.aspect)
    .map((reference) => ({ reference, ratio: measure.si / reference.si }))
    .filter(({ ratio }) => ratio < MAX_RATIO && ratio > 1 / MAX_RATIO)
    .toSorted((a, b) => effort(a.ratio) - effort(b.ratio))
    .slice(0, count);
}

/** Comparison with a chosen reference, whatever its size; null if the aspects differ. */
export function compareWith(measure: Measure, id: ReferenceObject['id']): Comparison | null {
  const reference = REFERENCES.find((r) => r.id === id);
  return reference?.aspect === measure.aspect && measure.si > 0 ? { reference, ratio: measure.si / reference.si } : null;
}

const NOUNS: Partial<Record<Aspect, Record<Language, string>>> = {
  mass: { fr: 'la masse', en: 'the mass' },
  diameter: { fr: 'le diamètre', en: 'the diameter' },
  distance: { fr: 'la distance', en: 'the distance' },
  period: { fr: 'la durée', en: 'the duration' },
  duration: { fr: 'la durée', en: 'the length' },
  temperature: { fr: 'la température', en: 'the temperature' },
  angle: { fr: 'la largeur', en: 'the width' },
  power: { fr: 'la puissance lumineuse', en: 'the light output' },
};

/** Two significant digits: a comparison is an order of magnitude, not a measurement. */
const times = (n: number, lang: Language): string => {
  const rounded = Number(n.toPrecision(2));
  return rounded >= 1e6 ? formatWords(rounded, lang, 2) : formatNumber(rounded, lang, 2);
};

export function describe({ reference, ratio }: Comparison, lang: Language): string {
  const noun = NOUNS[reference.aspect]?.[lang] ?? '';
  const what = `${noun} ${reference.of[lang]}`;
  if (ratio > 0.95 && ratio < 1.05) return lang === 'fr' ? `à peu près ${what}` : `about ${what}`;
  if (lang === 'fr') {
    if (ratio >= 1) {
      const n = times(ratio, lang);
      return `environ ${n}${/million|milliard/.test(n) ? ' de' : ''} fois ${what}`;
    }
    const n = times(1 / ratio, lang);
    return `environ ${n}${/million|milliard/.test(n) ? ' de' : ''} fois moins que ${what}`;
  }
  return ratio >= 1 ? `about ${times(ratio, lang)} times ${what}` : `about ${times(1 / ratio, lang)} times less than ${what}`;
}

/** Travel time of light over a distance, in empty flat space. */
export const lightTime = (metres: number): Measure => ({ aspect: 'duration', si: metres / C });

/** By how much a clock running at `rate` falls behind over one year far away. */
export const yearlyLag = (rate: number, yearSeconds: number): Measure => ({ aspect: 'duration', si: (1 - rate) * yearSeconds });

/** Suns always speak; then Earths while their number stays sayable, or else a known black hole. */
function massComparisons(measure: Measure): Comparison[] {
  const sun = compareWith(measure, 'sunMass');
  const earth = compareWith(measure, 'earthMass');
  const second = earth && earth.ratio < 1e9 ? earth : compare(measure, 3).find((c) => c.reference.id !== 'sunMass');
  return [sun, second].filter((c) => c != null);
}

/**
 * Every sentence that helps to picture a value: comparisons, then what derives from it.
 */
export function picture(measure: Measure, lang: Language, count = 1): string[] {
  const chosen = measure.aspect === 'mass' ? massComparisons(measure) : compare(measure, count);
  const out = chosen.map((c) => describe(c, lang));
  const say = (fr: string, en: string): void => void out.push(lang === 'fr' ? frenchSpacing(fr) : en);
  if (measure.aspect === 'distance' || measure.aspect === 'diameter') {
    const t = formatMeasure(lightTime(measure.si), lang);
    say(`${t} de trajet pour la lumière`, `${t} of travel for light`);
  }
  if (measure.aspect === 'period' && measure.si < 0.5) {
    const n = times(1 / measure.si, lang);
    return [lang === 'fr' ? `environ ${n} tours par seconde` : `about ${n} turns per second`];
  }
  if (measure.aspect === 'speed') {
    const laps = times(measure.si / (2 * Math.PI * R_EARTH), lang);
    say(`environ ${laps} fois le tour de la Terre en une seconde`, `about ${laps} times around Earth in one second`);
  }
  return out;
}
