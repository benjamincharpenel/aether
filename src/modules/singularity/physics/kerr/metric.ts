/**
 * Geometry of a rotating black hole in Boyer-Lindquist coordinates (t, r, theta, phi).
 *
 * Signature (-+++), G = c = M = 1. The spin carries its sign: positive when the hole turns the same
 * way as the disk, that is towards increasing phi. BPT is Bardeen, Press & Teukolsky 1972.
 * Used by the engine in preparation only (KerrMaterial.ts), never by the black hole on screen.
 */
import type { LengthM, RateM, Spin } from '@/core/physics/units';

const m = (value: number): LengthM => value as LengthM;

/** sqrt(1 - a^2), half the distance between the two horizons. Written as a product: 1 - a * a would lose digits near a = 1. */
export const halfGap = (a: Spin): number => Math.sqrt((1 - a) * (1 + a));

/** Outer event horizon (BPT 2.6). */
export const horizon = (a: Spin): LengthM => m(1 + halfGap(a));

/**
 * Height above the horizon, r - r+. Taking 1 away first is exact, so that the only error is that of the
 * square root: 1 + halfGap(a) would already have been rounded, by more than the height itself in the end.
 */
export const heightAbove = (r: LengthM, a: Spin): LengthM => m(r - 1 - halfGap(a));

/**
 * Relative error of that height, in units of 2^-53, when all that is known is r. It is the price of
 * naming a place next to the horizon by its radius; a place given by its height does not pay it.
 */
export const heightBlur = (above: number, a: Spin): number => (a === 0 ? 0 : (2 * halfGap(a)) / above);

/** Outer boundary of the ergosphere: nothing stays at rest below it (BPT 2.7). */
export const staticLimit = (a: Spin, cosTheta: number): LengthM => m(1 + Math.sqrt(1 - (a * cosTheta) ** 2));

export const inErgosphere = (r: LengthM, cosTheta: number, a: Spin): boolean => r > horizon(a) && r < staticLimit(a, cosTheta);

export interface MetricFunctions {
  /** r^2 + a^2 cos^2 theta */
  sigma: number;
  /** r^2 - 2 r + a^2, zero at the horizon */
  delta: number;
  /** (r^2 + a^2)^2 - a^2 delta sin^2 theta */
  bigA: number;
  /** Angular velocity at which space is dragged. */
  omega: RateM;
}

/**
 * BPT 2.3 and 2.5. delta is (r - r+)(r - r-), never r^2 - 2 r + a^2, whose terms cancel at the horizon.
 *
 * @param above height above the horizon, when it is known better than r tells
 */
export function metricFunctions(r: LengthM, cosTheta: number, a: Spin, above: number = heightAbove(r, a)): MetricFunctions {
  const a2 = a * a;
  const sigma = r * r + a2 * cosTheta * cosTheta;
  const delta = above * (above + 2 * halfGap(a));
  const bigA = (r * r + a2) ** 2 - a2 * delta * (1 - cosTheta * cosTheta);
  return { sigma, delta, bigA, omega: ((2 * a * r) / bigA) as RateM };
}

type Row4 = readonly [number, number, number, number];
export type Matrix4 = readonly [Row4, Row4, Row4, Row4];

/** g_mu_nu, order t, r, theta, phi (BPT 2.1). */
export function covariantMetric(r: LengthM, cosTheta: number, a: Spin): Matrix4 {
  const { sigma, delta } = metricFunctions(r, cosTheta, a);
  const s2 = 1 - cosTheta * cosTheta;
  const cross = (-2 * a * r * s2) / sigma;
  return [
    [-(1 - (2 * r) / sigma), 0, 0, cross],
    [0, sigma / delta, 0, 0],
    [0, 0, sigma, 0],
    [cross, 0, 0, (r * r + a * a + (2 * a * a * r * s2) / sigma) * s2],
  ];
}

/** g^mu^nu, written from BPT 2.2 and not from an inversion, so that the two check each other. */
export function contravariantMetric(r: LengthM, cosTheta: number, a: Spin): Matrix4 {
  const { sigma, delta, bigA } = metricFunctions(r, cosTheta, a);
  const s2 = 1 - cosTheta * cosTheta;
  const cross = (-2 * a * r) / (sigma * delta);
  return [
    [-bigA / (sigma * delta), 0, 0, cross],
    [0, delta / sigma, 0, 0],
    [0, 0, 1 / sigma, 0],
    [cross, 0, 0, (delta - a * a * s2) / (sigma * delta * s2)],
  ];
}

/** Length measured with rulers along the radius, in the plane of the disk: dl = r dr / sqrt(delta). */
export function properRadialDistance(from: LengthM, to: LengthM, a: Spin): LengthM {
  if (from < horizon(a) || to < from) throw new RangeError('needs horizon <= from <= to');
  // Primitive of r / sqrt((r - 1)^2 - d^2), with d^2 = 1 - a^2.
  const d2 = 1 - a * a;
  const primitive = (r: number): number => {
    const root = Math.sqrt(Math.max(0, (r - 1) ** 2 - d2));
    return root + Math.log(r - 1 + root);
  };
  return m(primitive(to) - primitive(from));
}
