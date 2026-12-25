/**
 * What an observer sees with, prepared in double precision for kerr-rays.glsl: everything that does not depend on
 * the pixel. The shader is left with sums and products of numbers that single precision can hold.
 */
import { lengthM, type LengthM, type Spin } from '@/core/physics/units';
import { halfGap, horizon } from '../physics/kerr/metric';
import { lookInScene, metricAt, type Observer } from '../physics/kerr/observer';

/** Fraction of the horizon radius kept as a margin, as in rays.ts. */
const HORIZON_MARGIN = 1e-3;

export interface KerrView {
  uSpin: number;
  uHorizons: readonly [outer: number, inner: number];
  uDragScale: number;
  uPlace: readonly [w: number, cosTheta: number, sinTheta: number, phi: number];
  uFar: readonly [number, number];
  uAlong: readonly [number, number];
  uScales: readonly [number, number];
  uEnds: readonly [stop: number, until: number];
  uInnerEdge: number;
  /** Energy measured here, for light of energy one far away. The same for every direction, at rest. */
  uClock: number;
}

export interface Ends {
  /** Radius where a falling ray stops; just above the horizon by default. */
  stop?: LengthM;
  /** Radius where a leaving ray stops; infinity by default. */
  until?: LengthM;
  /** Inner edge of the disk: a ray that falls for sure is not followed below it. The horizon by default. */
  inner?: LengthM;
}

/** Holes and observers of `observer.ts`, `received`: the same formulas, with the direction of the light left open. */
export function kerrView(o: Observer, ends: Ends = {}): KerrView {
  const { r, cosTheta: c, sinTheta: s, spin: a, beta } = o;
  const { sigma, delta, bigA, omega } = metricAt(o);
  const g = 1 / Math.sqrt(1 - beta * beta);
  const lapse = Math.sqrt((sigma * delta) / bigA);
  const round = Math.sqrt(bigA / sigma) * g;
  const still = o.frame === 'static';
  const outer = horizon(a);
  return {
    uSpin: a,
    // r+ r- = a^2: the inner one without a subtraction.
    uHorizons: [outer, (a * a) / outer],
    uDragScale: a / (2 * halfGap(a)),
    uPlace: [1 / r, c, s, o.phi],
    // An observer at rest sees the same energy whatever the direction: its second term is zero, exactly.
    uFar: [g * lapse + omega * s * round * beta, still ? 0 : g * lapse * beta + omega * s * round],
    uAlong: [round * beta, round],
    uScales: [Math.sqrt(sigma), Math.sqrt(sigma * delta) / (r * r)],
    uEnds: [1 / (ends.stop ?? lengthM(outer * (1 + HORIZON_MARGIN))), ends.until === undefined ? 0 : 1 / ends.until],
    uInnerEdge: 1 / (ends.inner ?? outer),
    uClock: 1 / (g * lapse + omega * s * round * beta),
  };
}

/** Matrix from a direction of the scene to a line of sight (right, up, forward), column after column. */
export const lookMatrix = (o: Observer): number[] =>
  ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as const).flatMap((axis) => { const { right, up, forward } = lookInScene(o, axis); return [right, up, forward]; });

/** Spin of a view, for whoever needs to check that two halves go together. */
export const spinOf = (view: KerrView): Spin => view.uSpin as Spin;
