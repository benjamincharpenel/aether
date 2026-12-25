/**
 * What the interface says about a hole that may rotate, and where things are on the screen. G = c = M = 1.
 *
 * Each of these is defined for any spin and gives back its Schwarzschild value at zero. Whatever has no such
 * definition is not here, and the interface says so instead of showing a number.
 */
import { photonOrbit } from '@/core/physics/kerrOrbits';
import type { LengthM, Spin } from '@/core/physics/units';
import { halfGap, metricFunctions } from './metric';
import { ImpossibleObserver, lookOf, photonFrom, type Look, type Observer, type Photon } from './observer';
import { trace } from './rays';
import { sphericalOrbit } from './shadow';

const m = (r: number): LengthM => r as LengthM;

/** Circular orbits of light in the plane of the disk: with the disk first, then against it. Both 3 M at rest. */
export const circlingLight = (a: Spin): readonly [LengthM, LengthM] => [photonOrbit(a), photonOrbit((0 - a) as Spin)];

/** Clock of an observer at rest over a distant one: sqrt(-g_tt). Zero where nothing can stay at rest. */
export function staticClock(r: LengthM, cosTheta: number, a: Spin): number {
  return Math.sqrt(Math.max(0, 1 - (2 * r) / metricFunctions(r, cosTheta, a).sigma));
}

/** Clock of an observer carried by space (zero angular momentum) in the plane of the disk: the lapse. */
export function lapseInPlane(r: LengthM, a: Spin): number {
  const { sigma, delta, bigA } = metricFunctions(r, 0, a);
  return Math.sqrt((sigma * delta) / bigA);
}

/** Speed of the gas on a circular orbit, in units of c, measured by that observer (BPT 3.10). */
export function gasSpeed(r: LengthM, a: Spin): number {
  const { delta } = metricFunctions(r, 0, a);
  return (r * r - 2 * a * Math.sqrt(r) + a * a) / (Math.sqrt(delta) * (r ** 1.5 + a));
}

/** Surface gravity of the horizon over that of a hole at rest of the same mass, 1 / 4M: (r+ - r-) / (r+^2 + a^2) x 2. */
export const surfaceGravity = (a: Spin): number => (2 * halfGap(a)) / (1 + halfGap(a));

/** Below this spin, light that circles is at 3 M to better than any screen can show, and the formula for its constants divides by nearly zero. */
const STILL = 1e-5;
/** Next to the axis every direction around it is alike. */
const ON_AXIS = 1e-4;

/** A photon at the place of the observer, from its constants; `up` chooses the side of the plane it comes from. */
function received(o: Observer, a: Spin, lambda: number, eta: number, vPhi: number, vTheta: number, orbit: number): Photon {
  const { cosTheta: c, sinTheta: s, r } = o;
  const [cp, sp] = [Math.cos(o.phi), Math.sin(o.phi)];
  const w = 1 / r;
  const K = lambda * lambda + eta;
  const speed = Math.sqrt(Math.max(0, 1 + w * w * (a * a - K + 2 * w * ((lambda - a) ** 2 + eta) - a * a * eta * w * w)));
  return {
    spin: o.spin, lambda, eta, localEnergy: 1, loss: 1, w,
    // Backwards in time, towards the orbit where it circles.
    dw: r > orbit ? speed : -speed,
    n: [s * cp, s * sp, c],
    dn: [-(vTheta * c * cp - vPhi * sp), -(vTheta * c * sp + vPhi * cp), vTheta * s],
  };
}

/** Radius between two bounds where `f` changes sign. */
function between(low: number, high: number, f: (r: number) => number): number {
  const start = f(low) > 0;
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (low + high);
    if (f(mid) > 0 === start) low = mid;
    else high = mid;
  }
  return 0.5 * (low + high);
}

/**
 * Edge of the shadow for an observer, point after point around it: the light that would circle for ever, at every
 * radius where it can (Perlick & Tsupko 2022, 58), received here. No ray is followed.
 */
export function shadowOutline(o: Observer, points = 96): Look[] {
  const { spin: a, cosTheta: c, sinTheta: s } = o;
  const half = Math.max(8, points >> 1);
  if (Math.abs(a) < STILL || s < ON_AXIS) {
    // One radius for all: 3 M at rest; on the axis, that of the light without angular momentum.
    const [near, far] = circlingLight(a);
    const orbit = Math.abs(a) < STILL ? 3 : between(Math.min(near, far) + 1e-9, Math.max(near, far) - 1e-9, (r) => sphericalOrbit(m(r), a).lambda);
    const size = Math.abs(a) < STILL ? 27 : sphericalOrbit(m(orbit), a).eta + a * a;
    return Array.from({ length: 2 * half }, (_, i) => {
      const [x, y] = [Math.cos((i * Math.PI) / half), Math.sin((i * Math.PI) / half)].map((v) => v * Math.sqrt(size)) as [number, number];
      return lookOf(o, received(o, a, s * -x, y * y + c * c * (x * x - a * a), -x, y, orbit));
    });
  }
  const [near, far] = circlingLight(a).toSorted((x, y) => x - y) as [LengthM, LengthM];
  // What is left for the motion across the plane, at the latitude of the observer; negative where that light never comes.
  const room = (r: number): number => {
    const { lambda, eta } = sphericalOrbit(m(r), a);
    return eta - c * c * ((lambda / s) ** 2 - a * a);
  };
  const middle = between(near + 1e-9, far - 1e-9, (r) => sphericalOrbit(m(r), a).lambda);
  const [from, to] = [room(near + 1e-9) >= 0 ? near : between(near + 1e-9, middle, room), room(far - 1e-9) >= 0 ? far : between(middle, far - 1e-9, room)];
  const side = (up: 1 | -1): Look[] =>
    Array.from({ length: half + 1 }, (_, i) => {
      const r = 0.5 * (from + to) + 0.5 * (to - from) * Math.cos((i * Math.PI) / half);
      const { lambda, eta } = sphericalOrbit(m(r), a);
      return lookOf(o, received(o, a, lambda, eta, lambda / s, up * Math.sqrt(Math.max(0, room(r))), r));
    });
  return [...side(1), ...side(-1).toReversed().slice(1, -1)];
}

/** Bounds of the shadow, as angles from the direction of the centre: to the right, to the left, up, down. */
export interface ShadowBounds {
  right: number;
  left: number;
  top: number;
  bottom: number;
  /** Across the axis of rotation, and along it: two numbers, since a shadow that is no circle has no diameter. */
  width: number;
  height: number;
}

export function shadowBounds(outline: readonly Look[]): ShadowBounds {
  const x = outline.map((l) => Math.atan2(l.right, l.forward));
  const y = outline.map((l) => Math.atan2(l.up, l.forward));
  const [left, right, bottom, top] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)];
  return { left, right, bottom, top, width: right - left, height: top - bottom };
}

/** Tangent beyond which nothing is on any screen. */
const WIDEST = 12;
/** Tangents of a direction on the screen: right and up, for one unit ahead. */
export type OnScreen = readonly [number, number];

/**
 * Where a circle of the plane of the disk is seen, in its direct image, along one direction of the screen from the
 * centre. Light is followed: along that line it lands farther and farther out, from nowhere at the centre, where it
 * falls into the hole. Unlike a point with its azimuth, which dragging winds up without end near the horizon, a circle
 * is found as easily next to the hole as far from it. Null when the line never meets it.
 */
export function circleSeen(o: Observer, r: number, along: OnScreen): OnScreen | null {
  const [x, y] = along;
  const landing = (t: number): number => {
    try {
      return trace(photonFrom(o, { right: t * x, up: t * y, forward: 1 }), { step: 0.15, maxSteps: 200 }).crossings[0]?.r ?? 0;
    } catch (error) {
      if (error instanceof ImpossibleObserver) return 0;
      throw error;
    }
  };
  let [low, high] = [0, (0.5 * r) / o.r];
  while (landing(high) < r) {
    [low, high] = [high, 1.5 * high];
    if (high > WIDEST) return null;
  }
  for (let i = 0; i < 14; i++) {
    const mid = 0.5 * (low + high);
    if (landing(mid) < r) low = mid;
    else high = mid;
  }
  const t = 0.5 * (low + high);
  return [t * x, t * y];
}
