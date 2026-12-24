/**
 * Flux of a thin relativistic disk: Page & Thorne 1974 (PT below). G = c = M = Mdot = 1.
 *
 * Conservation of angular momentum and energy (PT 32), with E, L and Omega of circular orbits, w the
 * torque carried outwards and f = 4 pi r F, F being the energy that leaves ONE face, per unit of area and
 * of proper time, in the frame of the gas:
 *
 *   (L - w)' = f L        (E - Omega w)' = f E        with  E' = Omega L'
 *   =>  f = -Omega' / (E - Omega L)^2 [ integral from r_in to r of (E - Omega L) L' dr  +  constant ]
 *
 * The constant is w (E - Omega L) at r_in. PT set it to zero at the last stable orbit because the gas falls
 * from there. The equations ask for circular orbits only: they hold for any r_in at or outside that orbit,
 * where setting it to zero is one more hypothesis, NO TORQUE ON A TRUNCATED EDGE. Below that orbit L grows
 * inwards and the flux would be negative: such a disk is refused.
 *
 * With x = sqrt(r), D = x^3 - 3 x + 2 a and q = sqrt(last stable orbit):
 *
 *   F = 3 / (8 pi x^4 D) W,   W = integral from x_in to x of (x - q) (x^3 + q x^2 + (q^2 - 6) x + q^3 - 6 q + 8 a) / (x D) dx
 *
 * PT 15n is this integral in closed form. It subtracts nearly equal numbers next to the edge; here every
 * factor is positive outside q, so nothing cancels and the flux cannot be negative. The closed form is in
 * the tests, as the other route. Derivation: docs/singularity-ii/ACCRETION.md.
 */
import { lastStableOrbit, photonOrbit } from '../kerr/orbits';
import type { LengthM, Spin } from '../units';

/** A disk that the model cannot describe. Never silently replaced by another one. */
export class ImpossibleDisk extends RangeError {}

/** Inner edge of the disk: the last stable orbit unless another is asked for, which cannot be nearer. */
export function innerEdge(a: Spin, asked?: LengthM): LengthM {
  const last = lastStableOrbit(a);
  if (asked === undefined) return last;
  if (!Number.isFinite(asked) || asked < last) throw new ImpossibleDisk(`no steady thin disk down to ${asked} M: for a spin of ${a}, orbits are stable from ${last} M`);
  return asked;
}

/** Sixteen Gauss-Legendre nodes and weights on (0, 1): the positive half, the other being its mirror. */
const GAUSS: readonly (readonly [node: number, weight: number])[] = [
  [0.09501250983763744, 0.1894506104550685], [0.2816035507792589, 0.18260341504492358],
  [0.45801677765722737, 0.16915651939500254], [0.6178762444026438, 0.14959598881657674],
  [0.755404408355003, 0.12462897125553388], [0.8656312023878318, 0.09515851168249279],
  [0.9445750230732326, 0.062253523938647894], [0.9894009349916499, 0.027152459411754096],
].flatMap(([x = 0, w = 0]) => [[0.5 * (1 - x), 0.5 * w], [0.5 * (1 + x), 0.5 * w]] as const);

/** sqrt(p) - sqrt(q) without cancellation. */
export const rootGap = (p: number, q: number): number => (p - q) / (Math.sqrt(p) + Math.sqrt(q));

/**
 * The parts of F: `mean` is W / (x - x_in), the mean of the integrand, finite and smooth down to the edge;
 * `room` is D. Kept apart because the table for the image stores the smooth part only.
 */
export function release(r: LengthM, inner: LengthM, a: Spin): { gap: number; mean: number; room: number } {
  const last = lastStableOrbit(a);
  const x0 = Math.sqrt(inner);
  const q = Math.sqrt(last);
  const fromLast = rootGap(inner, last);
  // D = (x - p)(x^2 + p x + p^2 - 3), p^2 being the radius of the circular orbit of light.
  const p = Math.sqrt(photonOrbit(a));
  const start = rootGap(inner, p * p);
  const gap = rootGap(r, inner);
  const integrand = (d: number): number => {
    const x = x0 + d;
    return ((fromLast + d) * (((x + q) * x + q * q - 6) * x + q ** 3 - 6 * q + 8 * a)) / (x * (x * x + p * x + p * p - 3));
  };
  const x = x0 + gap;
  const room = (start + gap) * (x * x + p * x + p * p - 3);
  if (gap === 0) return { gap, mean: integrand(0) / start, room };
  // x - p = start * exp(t) removes the nearest singularity, and makes any distance a matter of a few pieces.
  const length = Math.log1p(gap / start);
  const pieces = Math.ceil(length);
  let sum = 0;
  for (let k = 0; k < pieces; k++) for (const [node, weight] of GAUSS) sum += weight * integrand(start * Math.expm1((length * (k + node)) / pieces));
  return { gap, mean: (sum * length) / pieces / gap, room };
}

/**
 * Energy leaving one face of the disk, in the frame of the gas, in units of Mdot c^2 / (GM/c^2)^2.
 * Exactly zero at the inner edge, and inside it where there is no disk.
 */
export function fluxShape(r: LengthM, inner: LengthM, a: Spin): number {
  if (!Number.isFinite(r) || r < 0) throw new RangeError(`not a radius: ${r}`);
  innerEdge(a, inner);
  if (r <= inner) return 0;
  const { gap, mean, room } = release(r, inner, a);
  return ((3 / (8 * Math.PI)) * gap * mean) / (r * r * room);
}

/** Ring where the flux is greatest. The flux is flat there: its value is exact, its place good to 1e-7. */
export function brightestRing(inner: LengthM, a: Spin): { r: LengthM; shape: number } {
  const ratio = (Math.sqrt(5) - 1) / 2;
  const at = (s: number): LengthM => (inner * Math.exp(s)) as LengthM;
  // Between the edge and three times its radius: 49/36 for a Newtonian disk, 1.2 to 1.6 for the others.
  let [lo, hi] = [0, Math.log(3)];
  for (let i = 0; i < 45; i++) {
    const [s, t] = [hi - ratio * (hi - lo), lo + ratio * (hi - lo)];
    if (fluxShape(at(s), inner, a) > fluxShape(at(t), inner, a)) hi = t;
    else lo = s;
  }
  const r = at(0.5 * (lo + hi));
  return { r, shape: fluxShape(r, inner, a) };
}
