/**
 * Which rays fall, decided without following any, and the edge of the shadow. G = c = M = 1.
 *
 * THE ONE BARRIER. Along a ray (dw/dtau)^2 = W(w) = 1 + A w^2 + (2/3) B w^3 + (C/2) w^4, with w = 1/r,
 *   A = a^2 - lambda^2 - eta,   B = 3 ((lambda - a)^2 + eta) >= 0,   C = -2 a^2 eta.
 * B is three times the constant K of Carter, never negative for light. Then W' = 2 w (A + B w + C w^2)
 * goes from negative to positive at one place at most, w*: outside the horizon W has at most ONE local
 * minimum. Besides, W(0) = 1 and W >= 0 at the horizon, where it is a square. So, with W* = W(w*):
 *   - no minimum outside the horizon, or W* > 0: the ray never turns back. Its direction decides.
 *   - W* < 0: light cannot cross w*. The SIDE of the observer decides, whatever the direction: from
 *     outside every ray comes from the sky, from inside every ray comes from the hole. A ray that starts
 *     tangentially needs no special case.
 *   - W* = 0: a double root. A ray going towards w* winds for ever; one going away is as above.
 * Proof and rounding analysis: docs/singularity-ii/PHYSICS.md.
 */
import type { LengthM, Spin } from '@/core/physics/units';
import { horizon } from './metric';
import { energyFarAway, lookOf, photonFrom, principalObserver, type Look, type Observer, type Photon } from './observer';

type Constants = Pick<Photon, 'lambda' | 'eta'>;

/** Right-hand side of (dw/dtau)^2, zero at the turning points. */
export function radialPotential(w: number, { lambda, eta }: Constants, a: Spin): number {
  const c = (lambda - a) ** 2 + eta;
  return 1 + w * w * (a * a - lambda * lambda - eta + w * (2 * c - a * a * eta * w));
}

/** The only local minimum of the potential, and W''/2 there; null when there is none outside the horizon. */
export function barrier({ lambda, eta }: Constants, a: Spin): { w: number; curvature: number } | null {
  const A = a * a - lambda * lambda - eta;
  if (A >= 0) return null; // W' is then positive, or positive before being negative: no minimum
  const B = 3 * ((lambda - a) ** 2 + eta);
  const disc = B * B + 8 * a * a * eta * A;
  if (!(disc > 0)) return null; // falls all the way to the horizon, where it is not negative
  // The root where W' goes from negative to positive, without cancellation: A < 0 and B >= 0.
  const slope = Math.sqrt(disc); // of A + B w + C w^2, at that root
  const w = (-2 * A) / (B + slope);
  return w > 0 && w < 1 / horizon(a) ? { w, curvature: w * slope } : null;
}

export interface Verdict {
  /** `undecided`: heading for a critical orbit, closer to it than rounding can tell. Neither fate is known. */
  fate: 'escaped' | 'captured' | 'undecided';
  /**
   * |W*|: how far the CONSTANTS of the ray are from those of light that circles for ever. Infinite when
   * there is no barrier. Zero does not mean that the ray is on the edge of the shadow: see `towards`.
   */
  margin: number;
  /** Whether the ray heads for the barrier. The edge of the shadow is where margin is zero AND this is true. */
  towards: boolean;
}

/**
 * Rounding, in units of 2^-53, of what `verdict` compares, once the losses counted by `photonFrom` are set
 * aside. The worst of 12 000 rays, from 100 horizon radii down to 1e-30 above the horizon, against 120 digits, is
 * 7.7 units (research/kerr/b/rounding.py). The bound keeps a factor of four above it. Measured, not proved.
 */
const ROUNDING = 32 * 2 ** -53;

/**
 * Whether a photon received by an observer comes from the hole or from afar.
 *
 * Near w*, W = W* + (w - w*)^2 S(w), exactly. At the observer W is dw^2, so W* < 0 means |dw| < h, with
 * h = |w - w*| sqrt(S). Comparing |dw| with h, instead of computing W*, leaves nothing to cancel: a ray that
 * starts tangentially has dw = 0, exactly, and is never in doubt unless it starts on the critical orbit.
 */
export function verdict(photon: Photon): Verdict {
  const { spin: a, lambda, eta, w, dw } = photon;
  // Every comparison below is false for NaN, and would end in a verdict that sounds certain; a sum would read null as 0.
  if (![a, lambda, eta, w, dw, photon.loss].every(Number.isFinite)) throw new RangeError('this photon is not made of finite numbers');
  const inwards: Verdict['fate'] = dw > 0 ? 'captured' : 'escaped';
  const found = barrier(photon, a);
  if (found === null) return { fate: inwards, margin: Infinity, towards: false };
  const at = found.w;
  const d = w - at;
  // S = W''(w*)/2 + W'''(w*) d/6 + W''''d^2/24, with W as above.
  const q = a * a * eta;
  const S = found.curvature + d * (2 * ((lambda - a) ** 2 + eta) - q * (4 * at + d));
  const root = Math.sqrt(Math.max(0, S));
  const h = Math.abs(d) * root;
  const speed = Math.abs(dw);
  const side: Verdict['fate'] = d < 0 ? 'escaped' : 'captured';
  // Without speed the ray leaves on the side where it is: the potential rises away from its minimum.
  const towards = dw !== 0 && d !== 0 && dw > 0 === d < 0;
  const margin = Math.abs(speed - h) * (speed + h);
  const unit = ROUNDING * photon.loss;
  const doubt = unit * (speed + h + (w + at) * root);
  if (speed < h - doubt) return { fate: side, margin, towards };
  if (speed > h + doubt) return { fate: inwards, margin, towards };
  // Critical constants, to rounding. Away from the orbit both answers are the same.
  if (!towards && Math.abs(d) > unit * (w + at)) return { fate: side, margin, towards };
  return { fate: 'undecided', margin, towards };
}

/** Constants of the light that circles for ever at radius r (Perlick & Tsupko 2022, 58). Needs a spin. */
export function sphericalOrbit(r: LengthM, a: Spin): { lambda: number; eta: number } {
  if (a === 0) throw new RangeError('without rotation every circling ray is at 3 M: use lambda^2 + eta = 27');
  return {
    lambda: -(r * r * (r - 3) + a * a * (r + 1)) / (a * (r - 1)),
    eta: (r ** 3 * (4 * a * a - r * (r - 3) ** 2)) / (a * a * (r - 1) ** 2),
  };
}

/** What is certain about the edge of the shadow in one half-plane. */
interface Bounds {
  /** Half-angle of the shadow around the forward direction, up to pi: certainly not less, certainly not more. */
  openingBetween: readonly [number, number];
  /** What is left of the sky, pi - opening, computed by itself: next to the horizon it is far smaller than the digits of pi. */
  skyBetween: readonly [number, number];
}
/** Known to `EDGE_PRECISION`. */
export interface Located extends Bounds {
  status: 'located';
  opening: number;
  sky: number;
  look: Look;
}
/** Hidden by rounding: the bounds are all that is known, and there is no single value to take by mistake. */
export interface Undetermined extends Bounds {
  status: 'undetermined';
}
export type ShadowEdge = Located | Undetermined;

/** Relative width, of the shadow or of the sky, whichever is smaller, up to which an edge is said to be located. */
export const EDGE_PRECISION = 1e-6;
/** Binary logarithm of the largest and smallest half-angle tangents searched: far beyond any place a double can name. */
const REACH = 500;
const HALVINGS = 64;

/**
 * A point of the edge of the shadow, for any observer outside the horizon.
 *
 * The search is done in the principal frame, where two facts hold everywhere: straight ahead is the
 * ingoing principal ray, which falls, and straight behind the outgoing one, which escapes; between the two,
 * each half-plane meets the edge exactly once (Perlick & Tsupko 2022, after their equation 45). The
 * direction is then carried to the frame of the observer. Searching around the forward direction of the
 * observer itself is not enough: next to the static limit, the shadow reaches behind an observer at rest.
 *
 * The direction is followed by t = tan(y / 2), y being its angle to straight BEHIND, on a logarithmic scale:
 * the last window of sky above the horizon keeps all its digits, however small.
 *
 * An undecided ray is not an edge. The search then closes in from both sides, on the last ray that surely
 * escapes and the first that surely falls, and says what lies between.
 *
 * @param angle which point: 0 is on the right, pi/2 at the top, seen from the principal frame. Points on the
 *   horizontal and symmetric pairs stay so for every observer; other angles turn a little with the frame.
 */
export function shadowEdge(o: Observer, angle: number): ShadowEdge {
  const principal = principalObserver(o, o.spin);
  const at = (s: number): Look => {
    const t = 2 ** s;
    // Twice the sine and cosine of y / 2, and of y, up to a common factor: only the direction matters.
    return { right: 2 * t * Math.cos(angle), up: 2 * t * Math.sin(angle), forward: (t - 1) * (t + 1) };
  };
  const fateOf = (s: number): Verdict['fate'] => {
    const look = at(s);
    // Below the static limit, some light has no positive energy far away: it cannot come from the sky.
    return energyFarAway(principal, look) > 0 ? verdict(photonFrom(principal, look)).fate : 'captured';
  };
  /** Halves the gap between a ray for which `is` holds and one for which it does not. */
  const close = (yes: number, no: number, is: (fate: Verdict['fate']) => boolean): [number, number] => {
    for (let i = 0; i < HALVINGS; i++) {
      const mid = 0.5 * (yes + no);
      if (is(fateOf(mid))) yes = mid;
      else no = mid;
    }
    return [yes, no];
  };
  const [escapes, doubtful] = close(-REACH, REACH, (fate) => fate === 'escaped');
  const falls = fateOf(doubtful) === 'captured' ? doubtful : close(REACH, doubtful, (fate) => fate === 'captured')[0];

  const seen = (s: number): { look: Look; opening: number; sky: number } => {
    const look = lookOf(o, photonFrom(principal, at(s)));
    const across = Math.hypot(look.right, look.up);
    return { look, opening: Math.atan2(across, look.forward), sky: Math.atan2(across, -look.forward) };
  };
  // Beyond the last ray that has a positive energy there is nothing to carry over: the whole sphere is possible.
  const known = (s: number): boolean => energyFarAway(principal, at(s)) > 0;
  const [a, b] = [seen(escapes), known(falls) ? seen(falls) : null];
  // The height of the observer also enters the change of frame.
  const slack = ROUNDING * (1 + o.height.blur);
  const between = (p: number, q: number): readonly [number, number] => [Math.max(0, Math.min(p, q) * (1 - slack)), Math.min(Math.PI, Math.max(p, q) * (1 + slack))];
  const openingBetween = between(a.opening, b?.opening ?? 0);
  const skyBetween = between(a.sky, b?.sky ?? Math.PI);
  const narrow = ([low, high]: readonly [number, number]): boolean => high - low <= EDGE_PRECISION * low;
  if (!b || !narrow(openingBetween) || !narrow(skyBetween)) return { status: 'undetermined', openingBetween, skyBetween };
  return { status: 'located', openingBetween, skyBetween, ...seen(0.5 * (escapes + falls)) };
}
