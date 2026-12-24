import { describe, expect, it } from 'vitest';
import { lengthM, lengthRs, rsToM, spin, type Spin } from '@/core/physics/units';
import {
  contravariantMetric, covariantMetric, horizon, inErgosphere, metricFunctions, properRadialDistance, staticLimit, type Matrix4,
} from '@/modules/singularity/physics/kerr/metric';
import {
  canStandStill, ImpossibleObserver, lookInScene, lookOf, observe, photonFrom, place, placeInScene, tetrad, toHoleAxes, toSceneAxes, type Frame, type Look,
} from '@/modules/singularity/physics/kerr/observer';
import {
  bindingEfficiency, frequencyRatio, gasClock, lastStableOrbit, orbitalEnergy, orbitalMomentum, orbitalRate, photonOrbit, photonOrbits,
} from '@/core/physics/kerrOrbits';
import { lapse, orbitalOmega, orbitalSpeed } from '@/modules/singularity/physics/schwarzschild';
import { ISCO_EFFICIENCY } from './newtonianDisk';

const SPINS = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998].map(spin);
const DISTANCES = [2, 8, 23, 60].map((r) => rsToM(lengthRs(r)));
const rad = (d: number): number => (d * Math.PI) / 180;
const ANGLES = [0, 30, 60, 75, 85, 89, 90, 120, 180].map(rad);
/** The limit formulas of the paper hold at spin one, which the model does not reach. */
const extreme = (sign: 1 | -1): Spin => sign as Spin;
/** Beyond any special direction. */
const LOOKS: Look[] = [
  { right: 0.3, up: -0.2, forward: 0.9 }, { right: -0.7, up: 0.1, forward: 0.4 }, { right: 0.05, up: 0.9, forward: -0.3 },
  { right: 1, up: 0, forward: 0 }, { right: 0, up: 1, forward: 0 }, { right: 0, up: 0, forward: 1 }, { right: 0, up: 0, forward: -1 },
];
const unit = (l: Look): Look => {
  const s = Math.hypot(l.right, l.up, l.forward);
  return { right: l.right / s, up: l.up / s, forward: l.forward / s };
};
const product = (p: Matrix4, q: Matrix4): number[][] => p.map((row) => [0, 1, 2, 3].map((k) => row.reduce((sum, x, j) => sum + x * (q[j]?.[k] ?? NaN), 0)));

describe('Kerr metric', () => {
  it('has its horizon and static limit where Bardeen et al. (1972) print them', () => {
    expect(horizon(spin(0))).toBe(2);
    expect(horizon(extreme(1))).toBe(1);
    for (const a of SPINS) {
      expect(staticLimit(a, 0)).toBe(2);
      expect(staticLimit(a, 1)).toBeCloseTo(horizon(a), 14);
      expect(metricFunctions(horizon(a), 0.4, a).delta).toBeCloseTo(0, 14);
      // On the static limit a clock at rest would stop: g_tt = 0.
      const edge = staticLimit(a, 0.4);
      expect(covariantMetric(edge, 0.4, a)[0][0]).toBeCloseTo(0, 14);
      expect(inErgosphere(lengthM(1.99), 0, a)).toBe(a !== 0);
      expect(inErgosphere(lengthM(2.01), 0, a)).toBe(false);
    }
  });

  it('agrees with its inverse, the two being written from different equations', () => {
    for (const a of SPINS) for (const r of [1.2, 2.5, 4, 46]) for (const c of [0, 0.3, -0.9]) {
      if (r <= horizon(a)) continue;
      const identity = product(covariantMetric(lengthM(r), c, a), contravariantMetric(lengthM(r), c, a));
      identity.forEach((row, i) => row.forEach((x, k) => expect(x).toBeCloseTo(i === k ? 1 : 0, 9)));
    }
  });

  it('measures more than the coordinate says along a radius', () => {
    // Without rotation: sqrt(r (r - 2)) + ln(r - 1 + sqrt(r (r - 2))).
    const still = (r: number): number => Math.sqrt(r * (r - 2)) + Math.log(r - 1 + Math.sqrt(r * (r - 2)));
    expect(properRadialDistance(lengthM(2), lengthM(10), spin(0))).toBeCloseTo(still(10) - still(2), 12);
    for (const a of SPINS) {
      let sum = 0;
      for (let i = 0; i < 20000; i++) {
        const r = 4 + (6 * (i + 0.5)) / 20000;
        sum += (r / Math.sqrt(r * r - 2 * r + a * a)) * (6 / 20000);
      }
      expect(properRadialDistance(lengthM(4), lengthM(10), a)).toBeCloseTo(sum, 7);
      expect(sum).toBeGreaterThan(6);
    }
    expect(() => properRadialDistance(lengthM(1), lengthM(3), spin(0))).toThrow(RangeError);
  });
});

describe('circular orbits', () => {
  it('has the limits printed by Bardeen et al. (1972)', () => {
    expect(photonOrbit(spin(0))).toBeCloseTo(3, 14);
    expect(photonOrbit(extreme(1))).toBeCloseTo(1, 14);
    expect(photonOrbit(extreme(-1))).toBeCloseTo(4, 14);
    expect(lastStableOrbit(spin(0))).toBeCloseTo(6, 14);
    expect(lastStableOrbit(extreme(1))).toBeCloseTo(1, 14);
    expect(lastStableOrbit(extreme(-1))).toBeCloseTo(9, 14);
    expect(photonOrbits(spin(-0.9))).toEqual(photonOrbits(spin(0.9)));
  });

  it('puts the last stable orbit where the energy is lowest', () => {
    for (const a of SPINS) {
      const r = lastStableOrbit(a);
      const e = orbitalEnergy(r, a);
      expect(orbitalEnergy(lengthM(r * 1.01), a)).toBeGreaterThan(e);
      expect(orbitalEnergy(lengthM(r * 0.99), a)).toBeGreaterThan(e);
      const d = 2e-3 * r;
      const at = (k: number): number => orbitalEnergy(lengthM(r + k * d), a);
      // Slope of the energy, sixth order.
      expect(Math.abs(45 * (at(1) - at(-1)) - 9 * (at(2) - at(-2)) + at(3) - at(-3)) / (60 * d)).toBeLessThan(1e-9);
    }
  });

  it('follows geodesics: u.u = -1, constant E and L from the metric, and the right period', () => {
    for (const a of SPINS) for (const k of [1, 1.4, 5, 40]) {
      const r = lengthM(lastStableOrbit(a) * k);
      const g = covariantMetric(r, 0, a);
      const ut = gasClock(r, a);
      const up = ut * orbitalRate(r, a);
      expect(g[0][0] * ut * ut + 2 * g[0][3] * ut * up + g[3][3] * up * up).toBeCloseTo(-1, 12);
      expect(-(g[0][0] * ut + g[0][3] * up)).toBeCloseTo(orbitalEnergy(r, a), 11);
      expect((g[0][3] * ut + g[3][3] * up) / orbitalMomentum(r, a)).toBeCloseTo(1, 11);
      // No radial force: d(g_mn)/dr u^m u^n = 0.
      const d = 1e-3 * r;
      const pull = (x: number): number => {
        const m = covariantMetric(lengthM(x), 0, a);
        return m[0][0] * ut * ut + 2 * m[0][3] * ut * up + m[3][3] * up * up;
      };
      expect((8 * (pull(r + d) - pull(r - d)) - pull(r + 2 * d) + pull(r - 2 * d)) / (12 * d)).toBeCloseTo(0, 9);
    }
  });

  it('has no orbit below that of light', () => {
    for (const a of SPINS) {
      expect(() => orbitalEnergy(lengthM(photonOrbit(a) * 0.999), a)).toThrow(RangeError);
      expect(() => gasClock(lengthM(photonOrbit(a) * 1.001), a)).not.toThrow();
    }
  });

  it('releases what Thorne (1974) prints: 0.0572, 0.318 and 0.423', () => {
    expect(bindingEfficiency(lengthM(6), spin(0))).toBeCloseTo(ISCO_EFFICIENCY, 14);
    expect(bindingEfficiency(lengthM(6), spin(0))).toBeCloseTo(0.0572, 4);
    expect(bindingEfficiency(lastStableOrbit(spin(0.9978)), spin(0.9978))).toBeCloseTo(0.318, 3);
    expect(1 - 1 / Math.sqrt(3)).toBeCloseTo(0.423, 3);
  });

  it('shifts light as the present shader without rotation', () => {
    for (const r of [3, 5, 14]) for (const lambda of [-2.4, 0, 1.7]) {
      const present = ((lapse(r) / lapse(23)) * Math.sqrt(1 - orbitalSpeed(r) ** 2)) / (1 - orbitalOmega(r) * lambda);
      expect(frequencyRatio(rsToM(lengthRs(r)), spin(0), 2 * lambda, 1 / lapse(23))).toBeCloseTo(present, 13);
    }
  });
});

describe('observers', () => {
  const each = (check: (frame: Frame, r: (typeof DISTANCES)[number], theta: number, a: Spin) => void): void => {
    for (const frame of ['static', 'zamo'] as const) for (const r of DISTANCES) for (const theta of ANGLES) for (const a of SPINS) check(frame, r, theta, a);
  };

  it('carries orthonormal frames, at the four distances', () => {
    each((frame, r, theta, a) => {
      if (Math.sin(theta) < 1e-9) return; // phi means nothing on the axis
      const o = observe(frame, place(r, theta), a);
      const e = tetrad(o);
      const g = covariantMetric(r, o.cosTheta, a);
      for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
        let dot = 0;
        for (let m = 0; m < 4; m++) for (let n = 0; n < 4; n++) dot += (e[i]?.[m] ?? NaN) * (g[m]?.[n] ?? NaN) * (e[k]?.[n] ?? NaN);
        expect(dot).toBeCloseTo(i !== k ? 0 : i === 0 ? -1 : 1, 9);
      }
      // What each observer is by definition.
      if (frame === 'static') expect(e[0][3]).toBeCloseTo(0, 14);
      else expect(g[0][3] * e[0][0] + g[3][3] * e[0][3]).toBeCloseTo(0, 10);
    });
  });

  it('receives null photons whose constants are those of the metric', () => {
    each((frame, r, theta, a) => {
      if (Math.sin(theta) < 1e-9) return;
      const o = observe(frame, place(r, theta), a);
      const e = tetrad(o);
      const g = covariantMetric(r, o.cosTheta, a);
      for (const raw of LOOKS) {
        const l = unit(raw);
        const p = photonFrom(o, l);
        const up = [0, 1, 2, 3].map((m) => (e[0][m] ?? NaN) + l.forward * (e[1][m] ?? NaN) + l.up * (e[2][m] ?? NaN) - l.right * (e[3][m] ?? NaN));
        const low = [0, 1, 2, 3].map((m) => up.reduce((s, x, n) => s + x * (g[m]?.[n] ?? NaN), 0));
        const energy = -(low[0] ?? NaN);
        expect(low.reduce((s, x, m) => s + x * (up[m] ?? NaN), 0)).toBeCloseTo(0, 9);
        expect((low[3] ?? NaN) / energy).toBeCloseTo(p.lambda, 9);
        expect(1 / energy).toBeCloseTo(p.localEnergy, 11);
        // Carter constant, from BPT 2.8.
        const c = o.cosTheta;
        const carter = ((low[2] ?? NaN) / energy) ** 2 + c * c * ((p.lambda / o.sinTheta) ** 2 - a * a);
        expect(Math.abs(p.eta - carter)).toBeLessThan(1e-11 * (1 + r * r));
      }
    });
  });

  it('sees the direction it was given, back and forth, on the axis too', () => {
    each((frame, r, theta, a) => {
      const o = observe(frame, place(r, theta, 0.7), a);
      for (const raw of LOOKS) {
        const l = unit(raw);
        const back = lookOf(o, photonFrom(o, l));
        expect(Math.hypot(back.right - l.right, back.up - l.up, back.forward - l.forward)).toBeLessThan(1e-12);
      }
    });
  });

  it('gives the static observer the same energy in every direction, and the clock 1/sqrt(1 - 2r/sigma)', () => {
    for (const a of SPINS) for (const r of DISTANCES) for (const theta of ANGLES) {
      const o = observe('static', place(r, theta), a);
      const clock = 1 / Math.sqrt(1 - (2 * r) / metricFunctions(r, o.cosTheta, a).sigma);
      for (const l of LOOKS) expect(photonFrom(o, l).localEnergy / clock).toBeCloseTo(1, 12);
    }
  });

  it('has a single kind of observer without rotation, and close to it', () => {
    for (const r of DISTANCES) for (const l of LOOKS) {
      const at = place(r, rad(60));
      const still = photonFrom(observe('static', at, spin(0)), l);
      const carried = photonFrom(observe('zamo', at, spin(0)), l);
      for (const k of ['lambda', 'eta', 'localEnergy', 'dw'] as const) expect(carried[k] === still[k]).toBe(true);
      // The gap shrinks in proportion to the spin.
      const gap = (a: number): number => Math.abs(photonFrom(observe('static', at, spin(a)), l).lambda - photonFrom(observe('zamo', at, spin(a)), l).lambda);
      expect(gap(1e-3)).toBeLessThan(0.02 * r);
      if (gap(1e-3) > 1e-9) expect(gap(1e-3) / gap(1e-4)).toBeCloseTo(10, 1);
    }
  });

  it('refuses an observer that cannot exist, and never lets the camera of AETHER reach that place', () => {
    for (const a of SPINS) {
      expect(() => observe('static', place(lengthM(2.05), Math.PI / 2), a)).toThrow(ImpossibleObserver);
      expect(() => observe('zamo', place(horizon(a), 1), a)).toThrow(ImpossibleObserver);
      if (horizon(a) < 1.9) expect(observe('zamo', place(lengthM(1.95), Math.PI / 2), a).beta).toBe(0);
      for (const theta of ANGLES) expect(canStandStill(place(rsToM(lengthRs(2)), theta), a)).toBe(true);
    }
    const o = observe('static', place(lengthM(8), 1), spin(0.5));
    expect(() => photonFrom(o, { right: 0, up: 0, forward: 0 })).toThrow(RangeError);
    expect(() => photonFrom(o, { right: NaN, up: 0, forward: 1 })).toThrow(RangeError);
    expect(() => place(lengthM(8), -0.1)).toThrow(RangeError);
  });

  it('keeps the axes of the scene: same handedness, azimuth of the camera, straight ahead is the hole', () => {
    expect(toSceneAxes(toHoleAxes([1, 2, 3]))).toEqual([1, 2, 3]);
    const [x, y, z] = [toHoleAxes([1, 0, 0]), toHoleAxes([0, 1, 0]), toHoleAxes([0, 0, 1])];
    expect([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]).toEqual([...z]);
    // Position written as CameraDriver does.
    const [azimuth, polar, distance] = [0.55, rad(82), 23];
    const flat = Math.sin(polar) * distance;
    const position = [Math.sin(azimuth) * flat, Math.cos(polar) * distance, Math.cos(azimuth) * flat] as const;
    const at = placeInScene(position);
    expect(at.r).toBeCloseTo(46, 12);
    expect(at.phi).toBeCloseTo(azimuth, 12);
    expect(Math.acos(at.cosTheta)).toBeCloseTo(polar, 12);
    const o = observe('static', at, spin(0.9));
    const ahead = lookInScene(o, [-position[0] / 23, -position[1] / 23, -position[2] / 23]);
    expect(Math.hypot(ahead.right, ahead.up, ahead.forward - 1)).toBeLessThan(1e-12);
    // The right of the screen is where the azimuth grows, the top is towards +y.
    const right = lookInScene(o, [Math.cos(azimuth), 0, -Math.sin(azimuth)]);
    expect(right.right).toBeCloseTo(1, 12);
    expect(lookInScene(o, [0, 1, 0]).up).toBeCloseTo(Math.sin(polar), 12);
  });
});
