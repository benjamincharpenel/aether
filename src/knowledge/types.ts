import type { Evidence, SourceId } from '@/data/sources';
import type { Localized } from '@/i18n/types';
import type { FormulaId } from './formulas';
import type { ModelId } from './models';

/** Depth of every explanation in the application. Global, chosen by the user. */
export const LEVELS = ['discovery', 'enthusiast', 'expert'] as const;
export type Level = (typeof LEVELS)[number];

/** Physical quantities. Two values can only be converted or added within the same quantity. */
export type QuantityId =
  | 'mass'
  | 'length'
  | 'time'
  | 'speed'
  | 'acceleration'
  | 'temperature'
  | 'angle'
  | 'frequency'
  | 'power'
  | 'ratio';

/**
 * What a value measures, which is narrower than its quantity: a radius and a diameter are both
 * lengths, but comparing one with the other misleads by a factor of two. Comparisons are only made
 * within one aspect.
 */
export type Aspect =
  | 'mass'
  | 'radius'
  | 'diameter'
  | 'distance'
  | 'wavelength'
  | 'period'
  | 'duration'
  | 'speed'
  | 'acceleration'
  | 'temperature'
  | 'angle'
  | 'power'
  | 'clockRate'
  | 'share'
  | 'multiple';

export const QUANTITY_OF: Readonly<Record<Aspect, QuantityId>> = {
  mass: 'mass',
  radius: 'length',
  diameter: 'length',
  distance: 'length',
  wavelength: 'length',
  period: 'time',
  duration: 'time',
  speed: 'speed',
  acceleration: 'acceleration',
  temperature: 'temperature',
  angle: 'angle',
  power: 'power',
  clockRate: 'ratio',
  share: 'ratio',
  multiple: 'ratio',
};

/**
 * What a statement rests on when no document says it: a model of the application, one of its
 * formulas, or a short derivation written out.
 */
export type Basis = `model:${ModelId}` | `formula:${FormulaId}` | Localized<string>;

/** One paragraph of an explanation. `evidence` is null for a definition or a convention. */
export interface Passage {
  evidence: Evidence | null;
  sources: readonly SourceId[];
  basis: readonly Basis[];
  text: Localized<string>;
}
