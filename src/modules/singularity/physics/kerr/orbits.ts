/**
 * Circular orbits in the plane of the disk, and the light they send. G = c = M = 1.
 *
 * Bardeen, Press & Teukolsky 1972 write two signs, for direct and retrograde orbits, with a >= 0. Here
 * the gas always turns towards increasing phi and the spin carries the sign: it is the same formula.
 */
import type { LengthM, RateM, Spin } from '../units';

const m = (value: number): LengthM => value as LengthM;

/** Innermost circular orbit of light for gas-like motion (BPT 2.18): 3 M without rotation. */
export const photonOrbit = (a: Spin): LengthM => m(2 * (1 + Math.cos((2 / 3) * Math.acos(-1 * a))));

/** Both circular orbits of light in the plane, the nearest first: bounds of the photon region. */
export function photonOrbits(a: Spin): readonly [inner: LengthM, outer: LengthM] {
  const size = Math.abs(a) as Spin;
  return [photonOrbit(size), photonOrbit((-1 * size) as Spin)];
}

/**
 * Last stable circular orbit (BPT 2.21): 6 M without rotation.
 *
 * With p, q = cbrt(1 + a), cbrt(1 - a), BPT write Z1 = 1 + p q (p + q) and take the root of 3 - Z1, which loses
 * every digit when the spin is nearly zero. As p^3 + q^3 = 2, 3 - Z1 is (p + q)(p - q)^2 exactly, and p - q is
 * 2 a / (p^2 + p q + q^2): nothing is subtracted, and the sign of the spin comes by itself.
 */
export function lastStableOrbit(a: Spin): LengthM {
  const p = Math.cbrt(1 + a);
  const q = Math.cbrt(1 - a);
  const z1 = 1 + p * q * (p + q);
  const z2 = Math.sqrt(3 * a * a + z1 * z1);
  return m(3 + z2 - ((2 * a) / (p * p + p * q + q * q)) * Math.sqrt((p + q) * (3 + z1 + 2 * z2)));
}

/** r^(3/2) - 3 r^(1/2) + 2 a: positive where circular orbits exist (BPT 2.17). */
function room(r: LengthM, a: Spin): number {
  const value = r ** 1.5 - 3 * Math.sqrt(r) + 2 * a;
  if (!(value > 0)) throw new RangeError(`no circular orbit at r = ${r} M for a spin of ${a}`);
  return value;
}

/** Energy of a unit mass on a circular orbit, rest mass included (BPT 2.12). */
export const orbitalEnergy = (r: LengthM, a: Spin): number => (r ** 1.5 - 2 * Math.sqrt(r) + a) / (r ** 0.75 * Math.sqrt(room(r, a)));

/** Angular momentum of a unit mass on a circular orbit (BPT 2.13). */
export const orbitalMomentum = (r: LengthM, a: Spin): number => (r * r - 2 * a * Math.sqrt(r) + a * a) / (r ** 0.75 * Math.sqrt(room(r, a)));

/** Angular velocity seen from far away (BPT 2.16). */
export const orbitalRate = (r: LengthM, a: Spin): RateM => (1 / (r ** 1.5 + a)) as RateM;

/** dt / d(proper time) of the gas. */
export const gasClock = (r: LengthM, a: Spin): number => (r ** 1.5 + a) / (r ** 0.75 * Math.sqrt(room(r, a)));

/**
 * Received over emitted frequency, for gas on a circular orbit (Cunningham 1975, A7 to A9).
 * @param lambda angular momentum over energy of the photon
 * @param localEnergy energy measured by the observer for a photon of unit energy at infinity
 */
export const frequencyRatio = (r: LengthM, a: Spin, lambda: number, localEnergy: number): number =>
  localEnergy / (gasClock(r, a) * (1 - orbitalRate(r, a) * lambda));

/**
 * Share of the rest mass released by gas brought slowly to a circular orbit: 1 - E. It is a binding
 * energy. Four other things must not be mistaken for it, and none is computed here: the efficiency
 * once the hole has swallowed part of the light, the power each ring emits in its own frame, the power
 * received far away, and the brightness chosen for the screen.
 */
export const bindingEfficiency = (inner: LengthM, a: Spin): number => 1 - orbitalEnergy(inner, a);
