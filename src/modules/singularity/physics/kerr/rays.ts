/**
 * Follows a photon backwards around a rotating black hole. Double precision twin of src/shaders/kerr-rays.glsl:
 * changing one means changing the other. G = c = M = 1.
 *
 * FORM. With w = 1/r, Mino time tau and u = cos(theta), the separated equations of Carter (BPT 2.9 and
 * 2.10) become, for the direction n on the unit sphere and the dragging angle chi:
 *
 *   w''  = w [ a^2 - lambda^2 - eta + 3 ((lambda - a)^2 + eta) w - 2 a^2 eta w^2 ]
 *   n''  = a^2 u z - (eta + lambda^2 + 2 a^2 u^2) n
 *   chi' = + a w (2 - a lambda w) / (1 - 2 w + a^2 w^2)   along the photon, towards the future
 *   chi' = - a w (2 - a lambda w) / (1 - 2 w + a^2 w^2)   as computed here, backwards from the camera
 *   phi  = angle of n + chi
 *
 * The first two do not depend on the sense, being of the second order: going backwards only reverses the
 * first derivatives given by `observer.ts`. chi is of the first order, so its sign is reversed here. lambda
 * and eta are always those of the photon itself.
 *
 * An internal derivation, checked in research/kerr/symbolic.py: not a published result, and not
 * claimed to be new. What it does and does not do:
 * - Rays still turn back, in r and in theta. The second order carries them through without any sign to flip.
 * - Nothing diverges on the axis. At the horizon chi still does: phi itself has no limit there, in
 *   these coordinates. Rays are stopped before, and no stage of a step looks beyond that stop.
 * - Near a critical orbit (double root of the radial potential) every error grows exponentially with
 *   the number of turns. No step size cures that.
 *
 * EVENTS. A step can hold several: crossings of the plane, arrival at infinity, fall. They are located
 * on the same cubics, sorted, and a crossing counts if it comes before the end of the ray, or with it.
 *
 * BOUNDARIES. A ray lives between two spheres, `stop` and `until`, both included. Starting on one of them:
 * if it goes out, it ends there, after no step; if it comes in, it is followed, and ends when it returns.
 * Without radial speed, the acceleration tells. Starting outside is a mistake of the caller, and an error:
 * the question has no answer, and running out of steps would hide it.
 */
import type { LengthM } from '@/core/physics/units';
import { halfGap, horizon } from './metric';
import type { Photon, Vec3 } from './observer';

export type Fate = 'escaped' | 'captured' | 'unresolved';

export interface Crossing {
  r: LengthM;
  /** Azimuth in (-pi, pi]. */
  phi: number;
  /** Mino time spent since the camera: sorts the crossings. */
  mino: number;
  /** Whether the ray, followed backwards, goes from above the disk to below. */
  downwards: boolean;
}

export interface Ray {
  /** `unresolved` is neither of the others: the ray was not followed to its end, and nothing is known. */
  fate: Fate;
  why: 'budget' | 'not finite' | null;
  /** Direction of the sky the light comes from, or where the ray met the sphere `until`. */
  sky: Vec3 | null;
  /** Every crossing of the plane of the disk, in order. The first is the direct image, the next ones the others. */
  crossings: readonly Crossing[];
  /** The ray lies in the plane of the disk: it never crosses it. */
  coplanar: boolean;
  steps: number;
}

export interface TraceOptions {
  /** Step, close to an angle in radians. */
  step: number;
  maxSteps: number;
  /** Radius where a leaving ray is stopped; infinity by default. The ray must start inside, or on it. */
  until?: LengthM;
  /** Radius where a falling ray is stopped; just above the horizon by default. The ray must start outside, or on it. */
  stop?: LengthM;
}

/** Fraction of the horizon radius kept as a margin. */
const HORIZON_MARGIN = 1e-3;

type Axis = 0 | 1 | 2;
const AXES: readonly Axis[] = [0, 1, 2];

/** Value at the fraction f of a step, from both ends and their derivatives times the step. */
export function cubic(p0: number, p1: number, d0: number, d1: number, f: number): number {
  const g = 1 - f;
  return p0 * g * g * (1 + 2 * f) + p1 * f * f * (3 - 2 * f) + f * g * (d0 * g - d1 * f);
}

/** Derivative of that cubic with respect to f. */
export function cubicSlope(p0: number, p1: number, d0: number, d1: number, f: number): number {
  const g = 1 - f;
  return 6 * f * g * (p1 - p0) + d0 * g * (1 - 3 * f) + d1 * f * (3 * f - 2);
}

/**
 * Sign changes of that cubic for 0 < f <= 1, in order. A value of zero at f = 0 belongs to the step
 * before, one at f = 1 to this one; touching zero without changing sign is not a crossing.
 */
export function signChanges(p0: number, p1: number, d0: number, d1: number): number[] {
  const at = (f: number): number => cubic(p0, p1, d0, d1, f);
  // p' = 3 A f^2 + 2 B f + d0
  const A = 2 * (p0 - p1) + d0 + d1;
  const B = 3 * (p1 - p0) - 2 * d0 - d1;
  const disc = B * B - 3 * A * d0;
  const bends: number[] = [];
  if (disc > 0) {
    // Written without cancellation; also right when A vanishes.
    const q = -(B + (B < 0 ? -1 : 1) * Math.sqrt(disc));
    for (const f of [q / (3 * A), d0 / q]) if (f > 0 && f < 1) bends.push(f);
    bends.sort((x, y) => x - y);
  }
  const found: number[] = [];
  let from = 0;
  let before = p0 === 0 ? Math.sign(d0) : Math.sign(p0);
  for (const to of [...bends, 1]) {
    const end = to === 1 ? p1 : at(to);
    // A zero reached exactly at the end of the step counts if the curve is going through.
    const after = end !== 0 ? Math.sign(end) : to === 1 ? Math.sign(d1) : before;
    if (after !== 0 && before !== 0 && after !== before) {
      let lo = from;
      let hi = to;
      for (let i = 0; i < 60 && hi - lo > 1e-16; i++) {
        const mid = 0.5 * (lo + hi);
        if (Math.sign(at(mid)) === before) lo = mid;
        else hi = mid;
      }
      const f = end === 0 && to === 1 ? 1 : 0.5 * (lo + hi);
      if (f > 0) found.push(f);
    }
    if (after !== 0) before = after;
    from = to;
  }
  return found;
}

interface State {
  w: number;
  dw: number;
  n: Vec3;
  dn: Vec3;
  chi: number;
}

const add = (p: Vec3, q: Vec3, k: number): Vec3 => [p[0] + k * q[0], p[1] + k * q[1], p[2] + k * q[2]];

function turned(n: Vec3, chi: number): Vec3 {
  const c = Math.cos(chi);
  const s = Math.sin(chi);
  const size = Math.hypot(...n);
  return [(c * n[0] - s * n[1]) / size, (s * n[0] + c * n[1]) / size, n[2] / size];
}

export function trace(photon: Photon, options: TraceOptions): Ray {
  const { step, maxSteps } = options;
  if (!(step > 0) || !Number.isInteger(maxSteps) || maxSteps < 1) throw new RangeError('needs a positive step and at least one step');
  const { spin: a, lambda, eta } = photon;
  const a2 = a * a;
  const K = eta + lambda * lambda;
  const c1 = a2 - K;
  const c2 = 3 * ((lambda - a) ** 2 + eta);
  const c3 = 2 * a2 * eta;
  const h = step / Math.sqrt(Math.max(K, 0) + a2 + 1);
  const wOut = options.until === undefined ? 0 : 1 / options.until;
  const wIn = 1 / (options.stop ?? horizon(a) * (1 + HORIZON_MARGIN));
  if (!(wIn > wOut) || !(wIn < 1 / horizon(a))) throw new RangeError('needs horizon < stop < until');
  const coplanar = photon.n[2] === 0 && photon.dn[2] === 0;

  const fall = (w: number): number => w * (c1 + w * (c2 - c3 * w));
  const pull = (n: Vec3): Vec3 => {
    const k = K + 2 * a2 * n[2] * n[2];
    return [-k * n[0], -k * n[1], a2 * n[2] - k * n[2]];
  };
  // Rate of the dragging angle, backwards in time, hence the sign. 1 - 2 w + a^2 w^2, by its two roots.
  const outer = horizon(a);
  const inner = a2 / outer;
  const drag = (w: number): number => (-1 * a * w * (2 - a * lambda * w)) / ((1 - w * outer) * (1 - w * inner));
  const pole = a / (2 * halfGap(a));

  const ray = (fate: Fate, steps: number, sky: Vec3 | null = null, why: Ray['why'] = null): Ray => ({ fate, why, sky, crossings, coplanar, steps });
  const crossings: Crossing[] = [];
  let y: State = { w: photon.w, dw: photon.dw, n: photon.n, dn: photon.dn, chi: 0 };
  if (![y.w, y.dw, ...y.n, ...y.dn, lambda, eta, h].every(Number.isFinite)) return ray('unresolved', 0, null, 'not finite');
  if (y.w < wOut || y.w > wIn) throw new RangeError(`the ray starts at r = ${1 / y.w} M, outside the space between ${1 / wIn} and ${1 / wOut} M`);
  if (y.w === wOut || y.w === wIn) {
    const heading = y.dw || fall(y.w);
    if (y.w === wOut && heading < 0) return ray('escaped', 0, turned(y.n, 0));
    if (y.w === wIn && heading > 0) return ray('captured', 0);
  }

  for (let i = 1; i <= maxSteps; i++) {
    const w1 = y.dw;
    const v1 = fall(y.w);
    const m1 = pull(y.n);
    const w2 = y.dw + 0.5 * h * v1;
    const v2 = fall(y.w + 0.5 * h * w1);
    const n2 = add(y.dn, m1, 0.5 * h);
    const m2 = pull(add(y.n, y.dn, 0.5 * h));
    const w3 = y.dw + 0.5 * h * v2;
    const v3 = fall(y.w + 0.5 * h * w2);
    const n3 = add(y.dn, m2, 0.5 * h);
    const m3 = pull(add(y.n, n2, 0.5 * h));
    const w4 = y.dw + h * v3;
    const v4 = fall(y.w + h * w3);
    const n4 = add(y.dn, m3, h);
    const m4 = pull(add(y.n, n3, h));
    const next: State = {
      w: y.w + (h / 6) * (w1 + 2 * w2 + 2 * w3 + w4),
      dw: y.dw + (h / 6) * (v1 + 2 * v2 + 2 * v3 + v4),
      n: AXES.map((k) => y.n[k] + (h / 6) * (y.dn[k] + 2 * n2[k] + 2 * n3[k] + n4[k])) as unknown as Vec3,
      dn: AXES.map((k) => y.dn[k] + (h / 6) * (m1[k] + 2 * m2[k] + 2 * m3[k] + m4[k])) as unknown as Vec3,
      chi: 0,
    };
    if (![next.w, next.dw, ...next.n, ...next.dn].every(Number.isFinite)) return ray('unresolved', i, null, 'not finite');

    // Inside the step. The dragging is integrated on w(f), never beyond the point asked for.
    const from = y;
    const wAt = (f: number): number => cubic(from.w, next.w, h * from.dw, h * next.dw, f);
    // The rate has a pole at the horizon. What goes with it is the logarithm of 1 - w r+, times a / (r+ - r-): it is
    // taken out of what is integrated, and added back whole. True for any step whose radius goes one way. The inner
    // horizon stays close behind when the spin is high: five points there, three elsewhere.
    const near = a !== 0 && Math.max(from.w, next.w) * outer >= 0.25;
    const sense = near && from.dw > 0 && next.dw > 0 ? 1 : near && from.dw < 0 && next.dw < 0 ? -1 : 0;
    const rate = (f: number): number => {
      const w = wAt(f);
      return drag(w) + (sense === 0 ? 0 : (sense * pole * outer * cubicSlope(from.w, next.w, h * from.dw, h * next.dw, f)) / (h * (1 - w * outer)));
    };
    const chiAt = (f: number): number => {
      const smooth = near ? (7 * rate(0) + 32 * rate(0.25 * f) + 12 * rate(0.5 * f) + 32 * rate(0.75 * f) + 7 * rate(f)) / 90 : (rate(0) + 4 * rate(0.5 * f) + rate(f)) / 6;
      return from.chi + f * h * smooth + (sense === 0 ? 0 : sense * pole * Math.log((1 - wAt(f) * outer) / (1 - from.w * outer)));
    };
    const nAt = (f: number): Vec3 => AXES.map((k) => cubic(from.n[k], next.n[k], h * from.dn[k], h * next.dn[k], f)) as unknown as Vec3;

    const leaves = signChanges(from.w - wOut, next.w - wOut, h * from.dw, h * next.dw)[0] ?? Infinity;
    const falls = signChanges(from.w - wIn, next.w - wIn, h * from.dw, h * next.dw)[0] ?? Infinity;
    const end = Math.min(leaves, falls);

    if (!coplanar) {
      let above = from.n[2] > 0 || (from.n[2] === 0 && from.dn[2] > 0);
      for (const f of signChanges(from.n[2], next.n[2], h * from.dn[2], h * next.dn[2])) {
        if (f > end) break;
        const n = turned(nAt(f), chiAt(f));
        crossings.push({ r: (1 / wAt(f)) as LengthM, phi: Math.atan2(n[1], n[0]), mino: (i - 1 + f) * h, downwards: above });
        above = !above;
      }
    }
    if (falls < leaves) return ray('captured', i);
    if (leaves < Infinity) return ray('escaped', i, turned(nAt(leaves), chiAt(leaves)));
    next.chi = chiAt(1);
    y = next;
  }
  return ray('unresolved', maxSteps, null, 'budget');
}
