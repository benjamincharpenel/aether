/**
 * How fast space is dragged around the hole, in the plane of the disk, for the diagram. G = c = M = 1.
 *
 * What turns is an observer without angular momentum (ZAMO), kept at one radius: omega = -g_t_phi / g_phi_phi = 2 a r / A
 * (BPT 2.5 and 3.2), in Boyer-Lindquist coordinates. It is an angular velocity for the time of a distant clock, and holds down to
 * the horizon, where it becomes that of the hole itself. Nothing is amplified.
 */
import { orbitalRate } from '@/core/physics/kerrOrbits';
import { lengthM, type LengthM, type RateM, type Spin } from '@/core/physics/units';
import { horizon, metricFunctions, staticLimit } from './metric';

/** Angular velocity of dragged space at a radius of the plane of the disk. Same sign as the spin. */
export function draggingRate(r: LengthM, a: Spin): RateM {
  if (!(r >= horizon(a))) throw new RangeError(`no place outside the hole at r = ${r} M for a spin of ${a}`);
  return metricFunctions(r, 0, a).omega;
}

/** Angular velocity of the hole itself: a / (2 r+). */
export const horizonRate = (a: Spin): RateM => (a / (2 * horizon(a))) as RateM;

/** Angular velocities allowed to anything at a radius of that plane, light included: both have the sign of the spin below the static limit. */
export function allowedRates(r: LengthM, a: Spin): readonly [least: number, most: number] {
  const { sigma, delta, bigA, omega } = metricFunctions(r, 0, a);
  const spread = (sigma * Math.sqrt(Math.max(0, delta))) / bigA;
  return [omega - spread, omega + spread];
}

/** Circles of the diagram, in GM/c^2: the same for every rotation, all of them above the static limit. */
export const CIRCLES = [2.4, 3.2, 4.4, 6, 8, 10.5].map(lengthM);
/** Between them, those where gas is shown, when it circles there. */
export const GAS_CIRCLES = [2.8, 3.8, 5.2, 7, 9.2, 11.3].map(lengthM);
/** Outer edge of the diagram. */
export const REACH = 12;
/** Narrower than this, the zone between the horizon and the static limit is too thin to hold a circle. */
const THIN = 0.42;

/** One more circle inside the static limit, half-way to the horizon, where nothing could stay still. Null when there is no room. */
export function innerCircle(a: Spin): LengthM | null {
  const [low, high] = [horizon(a), staticLimit(a, 0)];
  return high - low < THIN ? null : lengthM((low + high) / 2);
}

/** Gas circles at this radius, in this model, and at what rate. Null below the edge of the disk. */
export const gasRate = (r: LengthM, a: Spin, edge: LengthM): RateM | null => (r < edge ? null : orbitalRate(r, a));
