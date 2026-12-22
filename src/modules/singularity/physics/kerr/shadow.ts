/**
 * Which rays fall, decided without following any, and the edge of the shadow. G = c = M = 1.
 *
 * Along a ray (dw/dtau)^2 = W(w) = 1 + (a^2 - lambda^2 - eta) w^2 + 2 ((lambda - a)^2 + eta) w^3
 * - a^2 eta w^4. A ray turns back where W vanishes. W' is w times a polynomial of degree two, so the
 * lowest value of W on any interval is known in closed form: no quartic to solve, no step to choose.
 */
import type { LengthM, Spin } from '../units';
import { horizon } from './metric';
import { photonFrom, type Look, type Observer, type Photon } from './observer';
import type { Fate } from './rays';

/** Right-hand side of (dw/dtau)^2, zero at the turning points. */
export function radialPotential(w: number, { lambda, eta }: Pick<Photon, 'lambda' | 'eta'>, a: Spin): number {
  const c = (lambda - a) ** 2 + eta;
  return 1 + w * w * (a * a - lambda * lambda - eta + w * (2 * c - a * a * eta * w));
}

/** Lowest value of the potential for lo <= w <= hi. */
export function lowestPotential(lo: number, hi: number, constants: Pick<Photon, 'lambda' | 'eta'>, a: Spin): number {
  const { lambda, eta } = constants;
  // W' / w = 2 (A + B w + C w^2)
  const A = a * a - lambda * lambda - eta;
  const B = 3 * ((lambda - a) ** 2 + eta);
  const C = -2 * a * a * eta;
  const candidates = [lo, hi];
  const disc = B * B - 4 * A * C;
  if (disc >= 0) {
    const q = -0.5 * (B + (B < 0 ? -1 : 1) * Math.sqrt(disc));
    for (const w of [q / C, A / q]) if (w > lo && w < hi) candidates.push(w);
  }
  return Math.min(...candidates.map((w) => radialPotential(w, constants, a)));
}

export interface Verdict {
  fate: Exclude<Fate, 'unresolved'>;
  /** Distance to the critical rays, in units of the potential: zero on the edge of the shadow. */
  margin: number;
}

/** Whether a photon received by an outside observer comes from the hole or from afar. */
export function verdict(photon: Photon, a: Spin): Verdict {
  const inwards = photon.dw > 0;
  const beyond = lowestPotential(0, photon.w, photon, a);
  if (!inwards) return beyond > 0 ? { fate: 'escaped', margin: beyond } : { fate: 'captured', margin: -beyond };
  const below = lowestPotential(photon.w, 1 / horizon(a), photon, a);
  return below > 0 ? { fate: 'captured', margin: below } : { fate: 'escaped', margin: -below };
}

/** Constants of the light that circles for ever at radius r (Perlick & Tsupko 2022, 58). Needs a spin. */
export function sphericalOrbit(r: LengthM, a: Spin): { lambda: number; eta: number } {
  if (a === 0) throw new RangeError('without rotation every circling ray is at 3 M: use lambda^2 + eta = 27');
  return {
    lambda: -(r * r * (r - 3) + a * a * (r + 1)) / (a * (r - 1)),
    eta: (r ** 3 * (4 * a * a - r * (r - 3) ** 2)) / (a * a * (r - 1) ** 2),
  };
}

/** Angle between the direction of the hole and the edge of the shadow, for a direction on the screen. */
export function shadowEdge(o: Observer, angle: number): { opening: number; look: Look } {
  const at = (opening: number): Look => ({ right: Math.sin(opening) * Math.cos(angle), up: Math.sin(opening) * Math.sin(angle), forward: Math.cos(opening) });
  let lo = 0;
  let hi = Math.PI;
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo + hi);
    if (verdict(photonFrom(o, at(mid)), o.spin).fate === 'captured') lo = mid;
    else hi = mid;
  }
  const opening = 0.5 * (lo + hi);
  return { opening, look: at(opening) };
}
