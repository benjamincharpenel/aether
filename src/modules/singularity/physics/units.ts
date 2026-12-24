/**
 * Units of the rotating black hole, and the only place where they are converted.
 *
 * Every source on the Kerr metric counts lengths in GM/c^2, called M here. AETHER counts and shows
 * them in Schwarzschild radii, r_s = 2 GM/c^2. The factor two between them is the easiest mistake to
 * make, so each quantity has a type of its own: a length in r_s cannot be given where one in M is
 * expected. TypeScript still lets any two numbers be added, and gives back a plain number: that plain
 * number is then refused wherever a unit is required, until it is named again on purpose.
 */
import { C, GM_SUN } from '@/core/physics/constants';

declare const unit: unique symbol;
type Quantity<U extends string> = number & { readonly [unit]: U };

/** Length in GM/c^2. */
export type LengthM = Quantity<'length M'>;
/** Length in Schwarzschild radii. */
export type LengthRs = Quantity<'length r_s'>;
export type Metres = Quantity<'metres'>;
/** Time in GM/c^3. */
export type TimeM = Quantity<'time M'>;
/** Time in r_s / c. */
export type TimeRs = Quantity<'time r_s'>;
export type Seconds = Quantity<'seconds'>;
/** Angular velocity in c^3 / GM. */
export type RateM = Quantity<'rate 1/M'>;
/** Angular velocity in c / r_s. */
export type RateRs = Quantity<'rate 1/r_s'>;
/** Mass in solar masses. */
export type SolarMasses = Quantity<'solar masses'>;
export type KilogramsPerSecond = Quantity<'kilograms per second'>;
export type Watts = Quantity<'watts'>;
export type WattsPerSquareMetre = Quantity<'watts per square metre'>;
/** Effective temperature of the gas. The colour shown on screen is another number, in another place. */
export type Kelvins = Quantity<'kelvins'>;
/** Dimensionless spin J c / (G M^2). Positive when the hole turns the same way as the disk. */
export type Spin = Quantity<'spin'>;

/**
 * Largest spin of the model. Thorne (1974): the light of the disk swallowed by the hole slows its
 * rotation down and holds it near 0.998. A result of a model, not a measurement.
 */
export const MAX_SPIN = 0.998;
/** r_s = 2 GM/c^2, by definition. */
const M_PER_RS = 2;

function finite(value: number, name: string): number {
  if (!Number.isFinite(value)) throw new RangeError(`${name} is not a finite number: ${value}`);
  return value;
}
function notNegative(value: number, name: string): number {
  if (finite(value, name) < 0) throw new RangeError(`${name} is negative: ${value}`);
  return value;
}
function positive(value: number, name: string): number {
  if (finite(value, name) <= 0) throw new RangeError(`${name} is not positive: ${value}`);
  return value;
}

// --- Giving a unit to a number. The value is checked, never changed. ---

export const lengthM = (value: number): LengthM => notNegative(value, 'length') as LengthM;
export const lengthRs = (value: number): LengthRs => notNegative(value, 'length') as LengthRs;
export const metres = (value: number): Metres => notNegative(value, 'length') as Metres;
/** Times and rates may be negative: before, or the other way round. */
export const timeM = (value: number): TimeM => finite(value, 'time') as TimeM;
export const timeRs = (value: number): TimeRs => finite(value, 'time') as TimeRs;
export const rateM = (value: number): RateM => finite(value, 'rate') as RateM;
export const solarMasses = (value: number): SolarMasses => positive(value, 'mass') as SolarMasses;

export function spin(value: number): Spin {
  if (Math.abs(finite(value, 'spin')) > MAX_SPIN) throw new RangeError(`spin beyond ${MAX_SPIN}: ${value}`);
  return value as Spin;
}

// --- GM/c^2 and r_s. Doubling is exact in floating point: going back and forth changes nothing. ---

export const rsToM = (value: LengthRs): LengthM => (value * M_PER_RS) as LengthM;
export const mToRs = (value: LengthM): LengthRs => (value / M_PER_RS) as LengthRs;
export const timeRsToM = (value: TimeRs): TimeM => (value * M_PER_RS) as TimeM;
export const timeMToRs = (value: TimeM): TimeRs => (value / M_PER_RS) as TimeRs;
/** A rate is one over a time: the factor goes the other way. */
export const rateMToRs = (value: RateM): RateRs => (value * M_PER_RS) as RateRs;
export const rateRsToM = (value: RateRs): RateM => (value / M_PER_RS) as RateM;

// --- SI. GM is known far better than G and M: G is not used. ---

/** GM/c^2 in metres: 1476.6 m for one solar mass. */
export const gravitationalRadius = (mass: SolarMasses): Metres => ((GM_SUN * mass) / C ** 2) as Metres;
export const mToMetres = (value: LengthM, mass: SolarMasses): Metres => (value * gravitationalRadius(mass)) as Metres;
export const metresToM = (value: Metres, mass: SolarMasses): LengthM => (value / gravitationalRadius(mass)) as LengthM;
/** GM/c^3 in seconds: 4.93 microseconds for one solar mass. */
export const gravitationalTime = (mass: SolarMasses): Seconds => ((GM_SUN * mass) / C ** 3) as Seconds;
export const timeMToSeconds = (value: TimeM, mass: SolarMasses): Seconds => (value * gravitationalTime(mass)) as Seconds;
