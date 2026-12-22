import type { Orbit } from './OrbitRig';

/**
 * Endless, very slow camera path through chosen views, for contemplation.
 *
 * A closed Catmull-Rom spline in azimuth, polar angle and logarithm of the distance: position and
 * speed are both continuous, so the camera never stops nor jolts. Pure and testable.
 */
export class TourPath {
  readonly duration: number;
  private readonly keys: readonly (readonly [azimuth: number, polar: number, logDistance: number])[];

  /**
   * @param views views to pass through, in order
   * @param secondsPerView time from one view to the next
   * @param turnPerView azimuth gained from one view to the next, whatever their own azimuth
   */
  constructor(
    views: readonly Orbit[],
    private readonly secondsPerView: number,
    private readonly turnPerView: number,
  ) {
    this.keys = views.map((v, i) => [(views[0]?.azimuth ?? 0) + i * turnPerView, v.polar, Math.log(v.distance)]);
    this.duration = views.length * secondsPerView;
  }

  startOf(view: number): number {
    return (((view % this.keys.length) + this.keys.length) % this.keys.length) * this.secondsPerView;
  }

  /** Nearest view at a given time. */
  viewAt(time: number): number {
    return Math.round((time % this.duration) / this.secondsPerView) % this.keys.length;
  }

  private key(i: number): readonly [number, number, number] {
    const n = this.keys.length;
    const loop = Math.floor(i / n);
    const [a, p, d] = this.keys[i - loop * n] ?? [0, Math.PI / 2, 0];
    // The azimuth keeps growing from one loop to the next: the path never turns back.
    return [a + loop * n * this.turnPerView, p, d];
  }

  at(time: number): Orbit {
    const s = time / this.secondsPerView;
    const i = Math.floor(s);
    const t = s - i;
    const [k0, k1, k2, k3] = [this.key(i - 1), this.key(i), this.key(i + 1), this.key(i + 2)];
    const spline = (c: 0 | 1 | 2): number =>
      0.5 *
      (2 * k1[c] +
        (k2[c] - k0[c]) * t +
        (2 * k0[c] - 5 * k1[c] + 4 * k2[c] - k3[c]) * t * t +
        (3 * k1[c] - k0[c] - 3 * k2[c] + k3[c]) * t ** 3);
    return { azimuth: spline(0), polar: spline(1), distance: Math.exp(spline(2)) };
  }
}
