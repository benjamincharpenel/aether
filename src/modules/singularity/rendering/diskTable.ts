/**
 * The profile of the disk, prepared for a shader. Used by no image yet: the shader of today keeps its own.
 *
 * With xi = sqrt(r_in / r), from 1 at the edge to 0 far away, and slack = 1 - sqrt(last stable orbit / r_in):
 *
 *   flux / greatest flux = scale xi^6 (1 - xi) ((1 - xi)/2 + slack xi) T(xi) / (1 - 3 z^2 + 2 a z^3),  z = xi / sqrt(r_in)
 *
 * T alone is in the table. What vanishes at the edge, as the square of the distance at the last stable orbit
 * and in proportion to it elsewhere, is written out: the flux there is zero, not nearly zero, and never
 * negative. A table of the temperature itself cannot follow its vertical slope: it is wrong by
 * 100 % next to the edge, whatever its size (research/kerr/c/tables.mjs).
 *
 * Mass and accretion rate only scale the flux: the table depends on the spin and the inner edge, no more.
 */
import { brightestRing, innerEdge, release, rootGap } from '@/core/physics/accretion/pageThorne';
import { lastStableOrbit } from '@/core/physics/kerrOrbits';
import type { LengthM, Spin } from '@/core/physics/units';

/** Smallest power of two whose worst error on the flux stays under one part in a thousand. */
export const TABLE_SIZE = 256;

export interface DiskTable {
  readonly spin: Spin;
  readonly inner: LengthM;
  /** T at xi = i / (size - 1), one kilobyte. */
  readonly values: Float32Array;
  readonly scale: number;
  /** Zero when the disk goes down to the last stable orbit. Given whole: a shader could not subtract it. */
  readonly slack: number;
}

const lean = (xi: number, slack: number): number => 0.5 * (1 - xi) + slack * xi;

export function diskTable(a: Spin, asked?: LengthM, size = TABLE_SIZE): DiskTable {
  const inner = innerEdge(a, asked);
  const slack = rootGap(inner, lastStableOrbit(a)) / Math.sqrt(inner);
  const values = Float32Array.from({ length: size }, (_, i) => {
    // Both ends are limits: infinity, where T is 2, and the edge, where it is a ratio of two zeros.
    if (i === 0) return 2;
    const xi = Math.min(i / (size - 1), 1 - 1e-7);
    return release((inner / (xi * xi)) as LengthM, inner, a).mean / lean(xi, slack);
  });
  return { spin: a, inner, values, slack, scale: 3 / (8 * Math.PI * inner ** 3 * brightestRing(inner, a).shape) };
}

/** What the shader will do with it. Flux over the greatest flux; the fourth root is the temperature. */
export function readTable({ spin: a, inner, values, slack, scale }: DiskTable, r: LengthM): number {
  if (r <= inner) return 0;
  const xi = Math.sqrt(inner / r);
  const place = xi * (values.length - 1);
  const i = Math.min(Math.floor(place), values.length - 2);
  const [left = NaN, right = NaN] = values.subarray(i, i + 2);
  const z = xi / Math.sqrt(inner);
  // 1 - xi from r - r_in, which is exact next to the edge: 1 - xi itself has lost its digits there.
  const gap = (r - inner) / (r * (1 + xi));
  return (scale * xi ** 6 * gap * (0.5 * gap + slack * xi) * (left + (place - i) * (right - left))) / (1 - 3 * z * z + 2 * a * z ** 3);
}

/** One table at a time, remade only when the spin or the edge has changed: never once per image. */
export function diskTableKeeper(): (a: Spin, asked?: LengthM) => DiskTable {
  let kept: DiskTable | undefined;
  return (a, asked) => {
    const inner = innerEdge(a, asked);
    if (kept?.spin !== a || kept.inner !== inner) kept = diskTable(a, inner);
    return kept;
  };
}
