/** Geometry of the size figures. Kept apart from the drawing so that proportions can be tested. */

export interface ScaledPair {
  /** Radii in pixels, in the order given. */
  radii: readonly [number, number];
  /** False when the smaller disk had to be enlarged to be seen at all. */
  toScale: boolean;
  /** Radius the smaller disk should have, in pixels. */
  trueSmallest: number;
}

/** Fits two disks side by side, the same scale for both. */
export function fitPair(a: number, b: number, width: number, height: number, gap: number, minRadius = 0.6): ScaledPair {
  if (!(a > 0) || !(b > 0)) throw new Error('Sizes must be positive');
  const scale = Math.min((width - gap) / (2 * (a + b)), height / (2 * Math.max(a, b)));
  const ra = a * scale;
  const rb = b * scale;
  const smallest = Math.min(ra, rb);
  return {
    radii: [Math.max(ra, minRadius), Math.max(rb, minRadius)],
    toScale: smallest >= minRadius,
    trueSmallest: smallest,
  };
}

/** Pixels per unit for concentric circles that must hold in a square. */
export const fitConcentric = (radii: readonly number[], size: number): number => size / 2 / Math.max(...radii);
