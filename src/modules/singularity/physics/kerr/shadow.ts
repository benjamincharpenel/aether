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
 * Rounding, in units of 2^-53, of what `verdict` compares. Two subtractions lose digits next to the horizon:
 * r^2 - 2 r + a^2, by a factor r^2 / delta, and the energy at infinity, by the local energy. Once both are
 * counted, the worst of 12 000 rays from 1.01 to 100 horizon radii, against 40 digits, is 2.1 units
 * (research/kerr/b/rounding.py). The bound keeps a factor of nearly eight above it.
 */
const ROUNDING = 16 * 2 ** -53;

/**
 * Whether a photon received by an observer comes from the hole or from afar.
 *
 * Near w*, W = W* + (w - w*)^2 S(w), exactly. At the observer W is dw^2, so W* < 0 means |dw| < h, with
 * h = |w - w*| sqrt(S). Comparing |dw| with h, instead of computing W*, leaves nothing to cancel: a ray that
 * starts tangentially has dw = 0, exactly, and is never in doubt unless it starts on the critical orbit.
 */
export function verdict(photon: Photon, a: Spin): Verdict {
  const { lambda, eta, w, dw } = photon;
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
  const unit = ROUNDING * (1 / (1 - w * (2 - a * a * w)) + photon.localEnergy);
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

/**
 * A point of the edge of the shadow, for any observer outside the horizon.
 *
 * The search is done in the principal frame, where two facts hold everywhere: straight ahead is the
 * ingoing principal ray, which falls, and straight behind the outgoing one, which escapes; between the two,
 * each half-plane meets the edge exactly once (Perlick & Tsupko 2022, after their equation 45). The
 * direction is then carried to the frame of the observer. Searching around the forward direction of the
 * observer itself is not enough: next to the static limit, the shadow reaches behind an observer at rest.
 *
 * @param angle which point: 0 is on the right, pi/2 at the top, seen from the principal frame. Points on the
 *   horizontal and symmetric pairs stay so for every observer; other angles turn a little with the frame.
 * @returns the line of sight in the frame of `o`, and its angle to the forward direction, up to pi
 */
export function shadowEdge(o: Observer, angle: number): { opening: number; look: Look } {
  const principal = principalObserver(o, o.spin);
  const at = (x: number): Look => ({ right: Math.sin(x) * Math.cos(angle), up: Math.sin(x) * Math.sin(angle), forward: Math.cos(x) });
  let lo = 0;
  let hi = Math.PI;
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo + hi);
    // Below the static limit, some light has no positive energy far away: it cannot come from the sky.
    const fate = energyFarAway(principal, at(mid)) > 0 ? verdict(photonFrom(principal, at(mid)), o.spin).fate : 'captured';
    if (fate === 'undecided') {
      lo = hi = mid; // on the edge, to rounding
      break;
    }
    if (fate === 'captured') lo = mid;
    else hi = mid;
  }
  const look = lookOf(o, photonFrom(principal, at(0.5 * (lo + hi))));
  return { opening: Math.atan2(Math.hypot(look.right, look.up), look.forward), look };
}
