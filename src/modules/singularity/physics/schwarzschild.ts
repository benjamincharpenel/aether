/**
 * Exact relations of the Schwarzschild metric (non-rotating, uncharged black hole).
 *
 * Unless stated otherwise, lengths are in units of the Schwarzschild radius r_s = 2GM/c^2
 * and times in units of r_s / c, so none of these depend on the mass.
 */
import { C, G, GM_SUN, H_PLANCK, K_B } from '@/core/physics/constants';

/** Unstable circular photon orbit. */
export const R_PHOTON_SPHERE = 1.5;
/** Innermost stable circular orbit of a massive particle. */
export const R_ISCO = 3;
/** Critical impact parameter, 3*sqrt(3)/2: rays aimed closer than this are captured. */
export const B_CRITICAL = (3 * Math.sqrt(3)) / 2;
/** Energy released per unit rest mass by matter spiralling down to the ISCO, 1 - sqrt(8/9). */
export const ISCO_EFFICIENCY = 1 - Math.sqrt(8 / 9);

/** Clock rate of a static observer relative to a distant one. */
export const lapse = (r: number): number => Math.sqrt(Math.max(0, 1 - 1 / r));

/** Coordinate angular velocity of a circular orbit (as seen from infinity). */
export const orbitalOmega = (r: number): number => Math.sqrt(1 / (2 * r ** 3));

/** Speed of a circular orbit measured by a local static observer, in units of c. Needs r > 1.5. */
export const orbitalSpeed = (r: number): number => 1 / Math.sqrt(2 * (r - 1));

/** Angular radius of the shadow (radians) for a static observer at radius r (Synge 1966). */
export function shadowAngularRadius(r: number): number {
  const s = Math.min(1, (B_CRITICAL * lapse(r)) / r);
  const a = Math.asin(s);
  return r >= R_PHOTON_SPHERE ? a : Math.PI - a;
}

/**
 * Impact parameter of the direct light ray from a point at radius r to a distant observer, where
 * `cosPsi` is the cosine of the angle between the point and the observer seen from the centre.
 * Analytic approximation of Beloborodov (2002, ApJ 566, L85), about 1 % accurate for r > 2 as long
 * as the point is not behind the black hole. Used to place labels, never for the image.
 */
export function directImpactParameter(r: number, cosPsi: number): number {
  const cosAlpha = 1 - (1 - cosPsi) * (1 - 1 / r);
  return (r * Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha))) / lapse(r);
}

/** Angular distance from the centre, for a static observer at radius `distance`. */
export const apparentAngle = (impact: number, distance: number): number =>
  Math.asin(Math.min(1, (impact * lapse(distance)) / distance));

/**
 * Same as directImpactParameter for an observer at a finite distance. The ray still turns by about
 * asin(b / distance) beyond the observer, which is added to the angle it has to sweep.
 */
export function impactParameterFrom(r: number, cosPsi: number, distance: number): number {
  const psi = Math.acos(Math.max(-1, Math.min(1, cosPsi)));
  let b = directImpactParameter(r, cosPsi);
  for (let i = 0; i < 6; i++) {
    b = directImpactParameter(r, Math.cos(Math.min(Math.PI, psi + Math.asin(Math.min(1, b / distance)))));
  }
  return b;
}

// --- Dimensional quantities. `mass` is in solar masses. ---

/** Schwarzschild radius in metres. */
export const schwarzschildRadius = (mass: number): number => (2 * GM_SUN * mass) / C ** 2;

/** Time unit r_s / c in seconds. */
export const lightCrossingTime = (mass: number): number => schwarzschildRadius(mass) / C;

/** Orbital period in seconds, as seen from far away. `r` in units of r_s. */
export const orbitalPeriod = (mass: number, r: number): number =>
  ((2 * Math.PI) / orbitalOmega(r)) * lightCrossingTime(mass);

/**
 * Difference in acceleration (m/s^2) along the radial direction between two points `size` metres
 * apart, for a freely falling body at radius r (units of r_s).
 */
export const tidalStretch = (mass: number, r: number, size: number): number =>
  (2 * GM_SUN * mass * size) / (r * schwarzschildRadius(mass)) ** 3;

/** Hawking temperature in kelvin. Theoretical: never observed. */
export const hawkingTemperature = (mass: number): number =>
  (H_PLANCK * C ** 3) / (16 * Math.PI ** 2 * GM_SUN * mass * K_B);

/** Mass in kilograms, for display only. */
export const massKg = (mass: number): number => (GM_SUN * mass) / G;
