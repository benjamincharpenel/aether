/** What the interface says and marks around a hole that may rotate. */
import { describe, expect, it } from 'vitest';
import { lastStableOrbit, orbitalEnergy } from '@/core/physics/kerrOrbits';
import { lengthM, spin } from '@/core/physics/units';
import { gasSpeed, lapseInPlane, circlingLight, circleSeen, shadowBounds, shadowOutline, staticClock, surfaceGravity } from '@/modules/singularity/physics/kerr/measures';
import { covariantMetric, horizon, metricFunctions, staticLimit } from '@/modules/singularity/physics/kerr/metric';
import { observe, photonFrom, place } from '@/modules/singularity/physics/kerr/observer';
import { trace } from '@/modules/singularity/physics/kerr/rays';
import { shadowEdge, verdict } from '@/modules/singularity/physics/kerr/shadow';
import { lapse, orbitalSpeed, shadowAngularRadius } from '@/modules/singularity/physics/schwarzschild';

const SPINS = [0, 0.3, -0.3, 0.9, -0.9, 0.998, -0.998].map(spin);
const at = (r: number, theta: number, a: number) => observe('static', place(lengthM(r), theta), spin(a));

describe('measures around a rotating hole', () => {
  it('give back the values of Schwarzschild without rotation', () => {
    const still = spin(0);
    expect(circlingLight(still).map((r) => Number(r.toFixed(12)))).toEqual([3, 3]);
    expect(surfaceGravity(still)).toBe(1);
    for (const r of [3.5, 6, 10, 46]) {
      expect(staticClock(lengthM(r), 0.4, still)).toBeCloseTo(lapse(r / 2), 14);
      expect(lapseInPlane(lengthM(r), still)).toBeCloseTo(lapse(r / 2), 14);
      expect(gasSpeed(lengthM(r), still)).toBeCloseTo(orbitalSpeed(r / 2), 14);
    }
    for (const r of [4, 8, 46, 124]) for (const theta of [0.0, 0.4, Math.PI / 2]) {
      const { width, height } = shadowBounds(shadowOutline(at(r, theta, 0), 256));
      for (const size of [width, height]) expect(size / (2 * shadowAngularRadius(r / 2))).toBeCloseTo(1, 3);
    }
  });

  it('agree with the published limits of an extreme hole, and with the metric', () => {
    // BPT, table 1 and section 2: photon orbits at M and 4 M, for a = 1; 0.998 is close to it.
    const [direct, retrograde] = circlingLight(spin(0.998));
    expect(direct).toBeGreaterThan(horizon(spin(0.998)));
    expect(direct).toBeCloseTo(1.074, 3);
    expect(retrograde).toBeCloseTo(3.998, 2);
    expect(circlingLight(spin(-0.998)).toReversed()).toEqual(circlingLight(spin(0.998)));
    for (const a of SPINS) for (const r of [lastStableOrbit(a), lengthM(8), lengthM(20)]) {
      // The clock of the gas, two ways: energy of the orbit, or speed seen by the observer carried by space.
      const { omega, sigma, bigA } = metricFunctions(r, 0, a);
      const v = gasSpeed(r, a);
      const L = Math.sqrt(bigA / sigma) * (v / Math.sqrt(1 - v * v));
      expect(lapseInPlane(r, a) / Math.sqrt(1 - v * v) + omega * L, `${a} ${r}`).toBeCloseTo(orbitalEnergy(r, a), 12);
      expect(v).toBeGreaterThan(0);
      expect(v).toBeLessThan(1);
    }
    // At rest above the static limit only; its clock stops there.
    expect(staticClock(staticLimit(spin(0.9), 0.3), 0.3, spin(0.9))).toBeCloseTo(0, 7);
    expect(staticClock(lengthM(1.5), 0, spin(0.998))).toBe(0);
  });

  it('draw the edge of the shadow where light stops coming, for any spin and any seat', () => {
    for (const a of SPINS) for (const [r, theta] of [[4, 1.2], [16, 1.43], [46, 0.42], [46, Math.PI / 2], [124, 1.8], [30, 0]] as const) {
      const o = at(r, theta, a);
      for (const look of shadowOutline(o, 40)) {
        // One part in ten thousand inwards it falls, outwards it escapes. The centre is taken from the outline itself.
        const { left, right, top, bottom } = shadowBounds(shadowOutline(o, 40));
        const [cx, cy] = [Math.tan((left + right) / 2), Math.tan((top + bottom) / 2)];
        const [x, y] = [look.right / look.forward, look.up / look.forward];
        const fate = (k: number) => verdict(photonFrom(o, { right: cx + (x - cx) * k, up: cy + (y - cy) * k, forward: 1 })).fate;
        expect([fate(0.9995), fate(1.0005)], `${a} ${r} ${theta}`).toEqual(['captured', 'escaped']);
      }
    }
  });

  it('agree with the edge found by the search of phase B', () => {
    for (const a of SPINS) {
      const o = at(46, 1.43, a);
      const { left, right } = shadowBounds(shadowOutline(o, 400));
      const edges = [0, Math.PI].map((angle) => { const e = shadowEdge(o, angle); return e.status === 'located' ? Math.atan2(e.look.right, e.look.forward) : NaN; });
      expect(right).toBeGreaterThanOrEqual((edges[0] ?? NaN) - 2e-6);
      expect(left).toBeLessThanOrEqual((edges[1] ?? NaN) + 2e-6);
      expect(Math.abs(right - (edges[0] ?? NaN)) / right).toBeLessThan(0.03);
    }
  });

  it('say that the shadow is displaced and flattened by rotation, the two ways alike', () => {
    const { left, right, width, height } = shadowBounds(shadowOutline(at(1e5, Math.PI / 2, 0.998), 400));
    // Seen from afar in the plane: from about 2 M on one side to 7 M on the other. The side that comes towards us is the flat one.
    expect([left * 1e5, right * 1e5].map((x) => Math.abs(x)).toSorted((p, q) => p - q)[0]).toBeCloseTo(2.1, 1);
    expect(height * 1e5).toBeCloseTo(10.39, 1);
    expect(width).toBeLessThan(height);
    const other = shadowBounds(shadowOutline(at(1e5, Math.PI / 2, -0.998), 400));
    expect(other.left).toBeCloseTo(-right, 9);
  });

  it('share the frequency shift between gravitation and Doppler as the Atlas says, and never change their product', () => {
    let below = 0;
    for (const a of SPINS) for (const r of [lastStableOrbit(a) * 1.0001, 6.5, 12, 40]) for (const lambda of [-3, -0.5, 0, 1.5, 4]) {
      if (r < lastStableOrbit(a)) continue;
      const [ring, plane] = [lengthM(r), 0];
      const { sigma, delta, bigA, omega } = metricFunctions(ring, plane, a);
      const lapse = Math.sqrt((sigma * delta) / bigA);
      const [Omega, beta] = [1 / (r * Math.sqrt(r) + a), gasSpeed(ring, a)];
      // Clock of the gas from the metric alone: u.u = -1 on a circle.
      const g = covariantMetric(ring, plane, a);
      const clock = 1 / Math.sqrt(-(g[0][0] + 2 * g[0][3] * Omega + g[3][3] * Omega ** 2));
      const seen = place(lengthM(46), 1.2);
      const here = staticClock(seen.r, seen.cosTheta, a);
      const total = 1 / (clock * (1 - Omega * lambda)) / here;
      const [gravitational, doppler] = [lapseInPlane(ring, a) / here, Math.sqrt(1 - beta ** 2) / (1 - Omega * lambda)];
      expect(gravitational * doppler / total).toBeCloseTo(1, 10);
      // Dragging is in the second: (1 - omega lambda) (1 - beta cos psi), cos psi being the direction of the light for that observer.
      const cosPsi = (lambda * lapse) / (Math.sqrt(g[3][3]) * (1 - omega * lambda));
      expect((1 - omega * lambda) * (1 - beta * cosPsi) / (1 - Omega * lambda)).toBeCloseTo(1, 10);
      if (a === 0) expect(gravitational).toBeCloseTo(Math.sqrt(1 - 2 / r) / here, 12);
      // Where the disk reaches below the static limit, an observer at rest could not have been chosen.
      if (r < staticLimit(a, 0)) { below++; expect(() => observe('static', place(ring, Math.PI / 2), a)).toThrow(); expect(gravitational).toBeGreaterThan(0); }
    }
    expect(below).toBeGreaterThan(0);
  });

  it('explain the two sizes of the horizon: one girth for every rotation, a smaller coordinate, a flatter surface', () => {
    for (const a of SPINS) {
      const edge = horizon(a);
      const girth = Math.sqrt(edge ** 2 + a * a + (2 * a * a) / edge); // sqrt(g_phiphi) in the plane
      expect(girth).toBeCloseTo(2, 12);
      if (a !== 0) { expect(edge).toBeLessThan(2); expect(girth).toBeGreaterThan(edge); }
      let poles = 0;
      for (let i = 0; i < 2000; i++) poles += Math.sqrt(edge ** 2 + (a * Math.cos(((i + 0.5) * Math.PI) / 2000)) ** 2) / 1000;
      // Half of the girth through the poles over pi: 2 at rest, less with rotation.
      if (a === 0) expect(poles).toBeCloseTo(2 * 2, 9);
      else expect(poles).toBeLessThan(4);
    }
    expect(horizon(spin(0.998)) / 2).toBeCloseTo(0.53, 2);
  });

  it('find where a circle of the disk is seen, next to the horizon as far from it', () => {
    let found = 0;
    for (const a of SPINS) for (const [r, theta] of [[16, 1.43], [46, 1.2], [60, 0.5], [30, 1.9]] as const) for (const turn of [0, 0.6, -0.6, 1.2]) for (const ring of [lastStableOrbit(a), 2.2, 9, 16]) {
      if (ring > 0.6 * r) continue; // beside the observer, or behind
      const o = at(r, theta, a);
      const [x, y] = [Math.sin(turn), -Math.sign(Math.cos(theta)) * Math.cos(turn)];
      const seen = circleSeen(o, ring, [x, y]);
      expect(seen, `${ring} at ${a}`).not.toBeNull();
      if (!seen) continue;
      found++;
      const [hit] = trace(photonFrom(o, { right: seen[0], up: seen[1], forward: 1 }), { step: 0.02, maxSteps: 9000 }).crossings;
      expect(Math.abs((hit?.r ?? 0) / ring - 1), `${ring} at ${a}`).toBeLessThan(0.01);
    }
    expect(found).toBeGreaterThan(300);
  });
});
