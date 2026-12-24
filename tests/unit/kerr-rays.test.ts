import { describe, expect, it } from 'vitest';
import gold from './fixtures/kerr-gold.json';
import { lengthM, lengthRs, rsToM, spin, type LengthM, type Spin } from '@/modules/singularity/physics/units';
import { horizon } from '@/modules/singularity/physics/kerr/metric';
import { observe, photonFrom, place, principalObserver, type Look, type Photon } from '@/modules/singularity/physics/kerr/observer';
import { lastStableOrbit, photonOrbits } from '@/modules/singularity/physics/kerr/orbits';
import { signChanges, trace, type Ray } from '@/modules/singularity/physics/kerr/rays';
import { radialPotential, shadowEdge, sphericalOrbit, verdict } from '@/modules/singularity/physics/kerr/shadow';
import { exactDeflection } from '@/modules/singularity/physics/geodesic';
import { shadowAngularRadius } from '@/modules/singularity/physics/schwarzschild';

const SPINS = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998].map(spin);
const rad = (d: number): number => (d * Math.PI) / 180;
const FINE = { step: 0.02, maxSteps: 20000 };
const wrap = (x: number): number => Math.abs(Math.atan2(Math.sin(x), Math.cos(x)));
const gap = (p: readonly number[] | null, q: readonly number[] | null): number => (p && q ? Math.hypot(...p.map((x, i) => x - (q[i] ?? NaN))) : NaN);
const from = (distanceRs: number, deg: number, a: Spin, look: Look, phi = 0): Photon => photonFrom(observe('static', place(rsToM(lengthRs(distanceRs)), rad(deg), phi), a), look);
/** Directions spread over a square around the hole, never symmetric. */
const spreadLooks = (half: number, n = 7): Look[] =>
  Array.from({ length: n * n }, (_, i) => ({ right: half * (((i % n) + 0.43) / n - 0.5) * 2, up: half * ((Math.floor(i / n) + 0.61) / n - 0.5) * 2, forward: 1 }));

describe('light paths against a reference in thirty digits', () => {
  const rays = gold.rays.map((q) => {
    const a = spin(q.spin);
    const [right = NaN, up = NaN, forward = NaN] = q.look;
    const photon = from(q.distanceRs, q.inclinationDeg, a, { right, up, forward });
    return { q, a, photon };
  });

  it('covers the 168 configurations', () => {
    expect(new Set(gold.rays.map((q) => `${q.spin} ${q.distanceRs} ${q.inclinationDeg}`)).size).toBe(168);
  });

  it('starts from the same constants of motion', () => {
    for (const { q, photon } of rays) {
      const scale = 1 + q.lambda ** 2 + Math.abs(q.eta);
      expect(Math.abs(photon.lambda - q.lambda) / Math.sqrt(scale)).toBeLessThan(1e-12);
      expect(Math.abs(photon.eta - q.eta) / scale).toBeLessThan(1e-12);
    }
  });

  it('knows which rays fall, by following them and without following them', () => {
    for (const { q, a, photon } of rays) {
      expect(trace(photon, a, FINE).fate).toBe(q.fate);
      expect(verdict(photon, a).fate).toBe(q.fate);
    }
  });

  it('finds the sky, and the place, the azimuth and the order of every crossing', () => {
    for (const { q, a, photon } of rays) {
      const ray = trace(photon, a, { step: 0.005, maxSteps: 60000 });
      // Near the edge of the shadow an error grows with every turn: the bound follows the distance to it.
      const bound = 1e-7 * Math.max(1, 0.01 / verdict(photon, a).margin);
      if (q.sky) expect(gap(ray.sky, q.sky)).toBeLessThan(bound);
      q.crossings.forEach(([r = NaN, phi = NaN], k) => {
        const c = ray.crossings[k];
        expect(c).toBeDefined();
        if (!c) return;
        // Dragging has no limit at the horizon: closer than 2 % of it, the azimuth is not compared.
        if (r < 1.02 * horizon(a)) return;
        // Beyond 100 M nothing is drawn, and 1/r is what is computed.
        expect(Math.abs(c.r / r - 1) / Math.max(1, r / 100)).toBeLessThan(10 * bound);
        expect(wrap(c.phi - phi)).toBeLessThan(10 * bound);
      });
      ray.crossings.forEach((c, k) => {
        const before = ray.crossings[k - 1];
        if (before) {
          expect(c.mino).toBeGreaterThan(before.mino);
          expect(c.downwards).toBe(!before.downwards);
        }
      });
    }
  });
});

describe('limits and symmetries of light paths', () => {
  it('bends light as the exact Schwarzschild integral, once the spin is zero', () => {
    for (const r0 of [1.6, 2, 3, 10]) {
      const { b, deflection } = exactDeflection(r0);
      const far = 1e7;
      const w = 1 / far;
      const lambda = 2 * b;
      const photon: Photon = { lambda, eta: 0, localEnergy: 1, w, dw: Math.sqrt(1 - lambda * lambda * w * w * (1 - 2 * w)), n: [1, 0, 0], dn: [0, -lambda, 0] };
      const ray = trace(photon, spin(0), { step: 0.02, maxSteps: 5000 });
      const [x = NaN, y = NaN] = ray.sky ?? [];
      expect(wrap(Math.atan2(-y, x) - (Math.PI + deflection - lambda / far))).toBeLessThan(1e-6);
    }
  });

  it('goes smoothly from one sense of rotation to the other', () => {
    for (const look of spreadLooks(0.35)) {
      const at = (a: number): Ray => trace(from(23, 70, spin(a), look), spin(a), FINE);
      const [still, plus, minus] = [at(0), at(1e-6), at(-1e-6)];
      if (verdict(from(23, 70, spin(0), look), spin(0)).margin < 1e-2) continue;
      expect([plus.fate, minus.fate]).toEqual([still.fate, still.fate]);
      if (!still.sky) continue;
      expect(gap(plus.sky, still.sky)).toBeLessThan(1e-4);
      // Continuous, and with one slope: what +a adds, -a removes.
      const sum = still.sky.map((x, i) => (plus.sky?.[i] ?? NaN) + (minus.sky?.[i] ?? NaN) - 2 * x);
      expect(Math.hypot(...sum)).toBeLessThan(1e-7);
      expect(still.crossings.length).toBe(plus.crossings.length);
    }
  });

  it('has for only symmetries those of the hole: reversing the spin mirrors light, not the disk', () => {
    for (const a of SPINS) for (const { right, up, forward } of spreadLooks(0.35, 4)) {
      const opposite = spin(-1 * a);
      const ray = trace(from(23, 70, a, { right, up, forward }), a, FINE);
      const mirror = trace(from(23, 70, opposite, { right: -right, up, forward }), opposite, FINE);
      expect(mirror.fate).toBe(ray.fate);
      if (ray.sky && mirror.sky) expect(gap([mirror.sky[0], -mirror.sky[1], mirror.sky[2]], ray.sky)).toBeLessThan(1e-12);
      ray.crossings.forEach((c, k) => {
        expect(mirror.crossings[k]?.r).toBeCloseTo(c.r, 9);
        expect(wrap((mirror.crossings[k]?.phi ?? NaN) + c.phi)).toBeLessThan(1e-9);
      });
      // The gas keeps turning the same way: its inner edge moves, so the picture is not a mirror image.
      if (a !== 0) expect(Math.abs(lastStableOrbit(a) - lastStableOrbit(opposite))).toBeGreaterThan(3);
    }
  });

  it('sees the same above and below from the plane, and the same from both poles', () => {
    for (const a of SPINS) for (const { right, up, forward } of spreadLooks(0.35, 4)) {
      const high = trace(from(23, 90, a, { right, up, forward }), a, FINE);
      const low = trace(from(23, 90, a, { right, up: -up, forward }), a, FINE);
      expect(low.fate).toBe(high.fate);
      if (high.sky && low.sky) expect(gap([low.sky[0], low.sky[1], -low.sky[2]], high.sky)).toBeLessThan(1e-12);
      const north = trace(from(23, 40, a, { right, up, forward }), a, FINE);
      const south = trace(from(23, 140, a, { right, up: -up, forward }), a, FINE);
      if (north.sky && south.sky) expect(gap([south.sky[0], south.sky[1], -south.sky[2]], north.sky)).toBeLessThan(1e-11);
    }
  });

  it('turns with the camera: only the azimuth changes', () => {
    const a = spin(0.9);
    for (const look of spreadLooks(0.35, 4)) {
      const [here, there] = [trace(from(8, 60, a, look), a, FINE), trace(from(8, 60, a, look, 1.1), a, FINE)];
      here.crossings.forEach((c, k) => expect(wrap((there.crossings[k]?.phi ?? NaN) - c.phi - 1.1)).toBeLessThan(1e-10));
    }
  });

  it('goes through the pole without noticing', () => {
    // From the axis every ray has no angular momentum and meets the pole again.
    for (const a of SPINS) for (const tilt of [0, 1e-9, 1e-4]) {
      const at = (deg: number): Ray => trace(from(23, deg, a, { right: 0.21, up: 0.13, forward: 1 }), a, FINE);
      const ray = at(tilt);
      expect(ray.fate).toBe('escaped');
      expect(gap(ray.sky, at(0).sky)).toBeLessThan(0.05 * tilt + 1e-9);
    }
  });

  it('is of the fourth order, within 0.2', () => {
    const photons = [-0.9, 0.5, 0.998].map(spin).flatMap((a) => [2, 8, 23].flatMap((r) => spreadLooks(1.2, 5).map((look) => ({ a, photon: from(r, 63, a, look) }))));
    const best = photons.map(({ a, photon }) => trace(photon, a, { step: 0.01, maxSteps: 30000 }));
    const median = (step: number): number => {
      const errors = photons.map(({ a, photon }, i) => gap(trace(photon, a, { step, maxSteps: 9000 }).sky, best[i]?.sky ?? null)).filter(Number.isFinite).toSorted((p, q) => p - q);
      expect(errors.length).toBeGreaterThan(80);
      return errors[errors.length >> 1] ?? NaN;
    };
    const [coarse, middle, fine] = [median(0.2), median(0.1), median(0.05)];
    for (const order of [Math.log2(coarse / middle), Math.log2(middle / fine)]) expect(Math.abs(order - 4)).toBeLessThan(0.2);
  });
});

describe('the edge of the shadow', () => {
  it('has the size of Synge (1966) without rotation, at every distance', () => {
    for (const r of [2, 8, 23, 60]) for (const angle of [0, 1, 2.5, 4]) {
      expect(shadowEdge(observe('static', place(rsToM(lengthRs(r)), 1.1), spin(0)), angle).opening).toBeCloseTo(shadowAngularRadius(r), 10);
    }
  });

  it('is made of the light that circles for ever: Perlick & Tsupko (2022), equation 58', () => {
    for (const a of SPINS) for (const r of [2, 8, 23, 60]) for (const deg of [30, 60, 89]) for (const frame of ['static', 'zamo'] as const) {
      if (a === 0) continue;
      const o = observe(frame, place(rsToM(lengthRs(r)), rad(deg)), a);
      const [inner, outer] = photonOrbits(a);
      for (const angle of [0.2, 1.7, 2.9, 4.4]) {
        const { lambda, eta } = photonFrom(o, shadowEdge(o, angle).look);
        // Radius whose circling ray has this angular momentum: lambda falls steadily with the radius for a > 0.
        let [lo, hi]: [number, number] = [inner, outer];
        const sense = Math.sign(sphericalOrbit(inner, a).lambda - sphericalOrbit(outer, a).lambda);
        for (let i = 0; i < 80; i++) {
          const mid = 0.5 * (lo + hi);
          if (sense * (sphericalOrbit(lengthM(mid), a).lambda - lambda) > 0) lo = mid;
          else hi = mid;
        }
        const exact = sphericalOrbit(lengthM(lo), a);
        expect(Math.abs(Math.sqrt(Math.max(0, eta + lambda ** 2)) - Math.sqrt(Math.max(0, exact.eta + exact.lambda ** 2)))).toBeLessThan(2e-6);
      }
    }
  });

  it('separates rays that fall from rays that leave, a hundred-thousandth away on each side', () => {
    for (const a of SPINS) for (const r of [2, 8, 23, 60]) for (const deg of [0, 60, 89]) {
      const o = observe('static', place(rsToM(lengthRs(r)), rad(deg)), a);
      for (const angle of [0.3, 2, 3.4, 5]) {
        // The half-planes are those of the principal frame, where each meets the edge once.
        const p = principalObserver(o, a);
        const { opening } = shadowEdge(p, angle);
        const at = (x: number): Ray =>
          trace(photonFrom(p, { right: Math.sin(x) * Math.cos(angle), up: Math.sin(x) * Math.sin(angle), forward: Math.cos(x) }), a, { step: 0.05, maxSteps: 4000 });
        expect(at(opening * (1 - 1e-5)).fate).toBe('captured');
        expect(at(opening * (1 + 1e-5)).fate).toBe('escaped');
      }
    }
  });

  it('is displaced to the receding side, and flattened on the other, when the hole turns with the disk', () => {
    const o = observe('static', place(lengthM(46), rad(89)), spin(0.998));
    const [right, left, top] = [0, Math.PI, Math.PI / 2].map((angle) => shadowEdge(o, angle).opening * 46);
    expect(right).toBeGreaterThan(6.5);
    expect(left).toBeLessThan(2.5);
    expect(top).toBeGreaterThan(4);
  });

  it('refuses to describe circling rays without a spin', () => {
    expect(() => sphericalOrbit(lengthM(3), spin(0))).toThrow(RangeError);
  });
});

describe('events inside a step', () => {
  it('finds the sign changes of a cubic, in order, and only them', () => {
    // (f - 0.2)(f - 0.5)(f - 0.9), from its ends and derivatives.
    const p = (f: number): number => (f - 0.2) * (f - 0.5) * (f - 0.9);
    const d = (f: number): number => (f - 0.5) * (f - 0.9) + (f - 0.2) * (f - 0.9) + (f - 0.2) * (f - 0.5);
    const three = signChanges(p(0), p(1), d(0), d(1));
    expect(three).toHaveLength(3);
    [0.2, 0.5, 0.9].forEach((f, i) => expect(three[i]).toBeCloseTo(f, 12));
    // Two crossings in one step: both ends on the same side.
    const two = signChanges(1, 1, -6, 6);
    expect(two).toHaveLength(2);
    expect((two[0] ?? NaN) + (two[1] ?? NaN)).toBeCloseTo(1, 12);
    // Touching is not crossing: (f - 0.5)^2.
    expect(signChanges(0.25, 0.25, -1, 1)).toEqual([]);
    expect(signChanges(1, 2, 0.1, 0.1)).toEqual([]);
  });

  it('gives an event at a boundary to one step only', () => {
    expect(signChanges(1, 0, -1, -1)).toEqual([1]);
    expect(signChanges(0, -1, -1, -1)).toEqual([]);
    expect(signChanges(0, 1, 1, 1)).toEqual([]);
    // Reaching zero to turn back is not a crossing.
    expect(signChanges(1, 0, -2, 0)).toEqual([]);
  });

  it('loses no crossing to the end of the ray, whatever the step: the fault found in the phase A prototype', () => {
    // The same crossings must be listed whether the last step is long or short.
    for (const a of SPINS) for (const deg of [30, 75, 89]) for (const look of spreadLooks(0.3, 6)) {
      const photon = from(23, deg, a, look);
      if (verdict(photon, a).margin < 1e-3) continue;
      const stop = lengthM(1.02 * horizon(a));
      const list = (step: number): Ray => trace(photon, a, { step, maxSteps: 20000, until: lengthM(400), stop });
      const fine = list(0.01);
      for (const step of [0.05, 0.13, 0.2]) {
        const coarse = list(step);
        const inside = (r: Ray): number => r.crossings.filter((c) => c.r < 390 && c.r > 1.03 * horizon(a)).length;
        expect(inside(coarse)).toBe(inside(fine));
      }
    }
  });

  it('keeps a crossing that shares its step with the fall, and drops what would come after it', () => {
    const a = spin(0.5);
    let shared = 0;
    for (const look of spreadLooks(0.12, 9)) {
      const photon = from(23, 60, a, look);
      const whole = trace(photon, a, FINE);
      if (whole.fate !== 'captured') continue;
      for (const c of whole.crossings) {
        // Stop just below, then just above, this crossing, with a long step.
        const below = trace(photon, a, { step: 0.2, maxSteps: 500, stop: lengthM(c.r * 0.995) });
        const above = trace(photon, a, { step: 0.2, maxSteps: 500, stop: lengthM(c.r * 1.005) });
        expect(below.crossings.length).toBe(above.crossings.length + 1);
        shared++;
      }
    }
    expect(shared).toBeGreaterThan(20);
  });

  it('never crosses the plane twice in a step up to 0.2 (see docs/singularity-ii/PHYSICS.md)', () => {
    for (const a of SPINS) for (const look of spreadLooks(0.3, 6)) {
      const photon = from(8, 75, a, look);
      const h = 0.2 / Math.sqrt(Math.max(photon.eta + photon.lambda ** 2, 0) + a * a + 1);
      const { crossings } = trace(photon, a, { step: 0.05, maxSteps: 20000 });
      crossings.slice(1).forEach((c, k) => expect(c.mino - (crossings[k]?.mino ?? NaN)).toBeGreaterThan((Math.PI / 0.2) * h * 0.999));
    }
  });

  it('follows rays that lie in the plane, graze it, or start from it', () => {
    for (const a of SPINS) {
      // In the plane: no crossing, whatever the turns.
      const flat = trace(from(23, 90, a, { right: 0.25, up: 0, forward: 1 }), a, FINE);
      expect(flat.coplanar).toBe(true);
      expect(flat.crossings).toEqual([]);
      expect(flat.fate).toBe('escaped');
      expect(flat.sky?.[2]).toBe(0);
      // A hair above: it crosses, first after about half a turn, never where the camera stands.
      const grazing = trace(from(23, 90, a, { right: 0.25, up: 1e-6, forward: 1 }), a, FINE);
      expect(gap(grazing.sky, flat.sky)).toBeLessThan(1e-4);
      for (const c of grazing.crossings) expect(c.mino).toBeGreaterThan(0.01);
      // Along the plane from slightly above it.
      const low = trace(from(23, 89.9, a, { right: 0.25, up: 0, forward: 1 }), a, FINE);
      expect(low.fate).toBe('escaped');
      expect(low.crossings.length).toBeGreaterThan(0);
    }
  });

  it('passes the turning points without a jump: radius and height of a ray cut at any length', () => {
    const a = spin(0.9);
    const photon = from(23, 40, a, { right: -0.11, up: 0.14, forward: 1 });
    const whole = trace(photon, a, FINE);
    expect(whole.fate).toBe('escaped');
    expect(whole.crossings.length).toBeGreaterThanOrEqual(1);
    // The potential is positive along the way and vanishes where the ray turns.
    expect(radialPotential(photon.w, photon, a)).toBeGreaterThan(0);
    for (const step of [0.05, 0.07, 0.11, 0.19]) {
      const other = trace(photon, a, { step, maxSteps: 5000 });
      expect(other.crossings.length).toBe(whole.crossings.length);
      expect(gap(other.sky, whole.sky)).toBeLessThan(3 * step ** 4);
    }
  });

  it('sees the disk several times: direct image, then the others', () => {
    const a = spin(0.5);
    const counts = new Set<number>();
    const o = observe('static', place(lengthM(46), rad(80)), a);
    const { opening, look: edge } = shadowEdge(o, 1.4);
    const side = Math.atan2(edge.up, edge.right);
    for (const x of [1.4, 1.02, 1.0004, 1.0000003]) {
      const look = { right: Math.sin(opening * x) * Math.cos(side), up: Math.sin(opening * x) * Math.sin(side), forward: Math.cos(opening * x) };
      counts.add(trace(photonFrom(o, look), a, FINE).crossings.length);
    }
    expect(Math.max(...counts)).toBeGreaterThanOrEqual(4);
    expect(counts.size).toBe(4);
  });
});

describe('rays that are not followed to their end', () => {
  const a = spin(0.9);
  /** On the radius of a circling ray, with its constants: a double root of the potential. */
  const critical = (r: LengthM): Photon => {
    const { lambda, eta } = sphericalOrbit(r, a);
    return { lambda, eta, localEnergy: 1, w: 1 / r, dw: 0, n: [1, 0, 0], dn: [0, -lambda, Math.sqrt(eta)] };
  };

  it('says so, instead of calling them captured', () => {
    const photon = from(23, 60, a, { right: 0.02, up: 0.02, forward: 1 });
    expect(trace(photon, a, FINE).fate).toBe('captured');
    for (const maxSteps of [1, 5, 10]) {
      const cut = trace(photon, a, { step: 0.05, maxSteps });
      expect(cut).toMatchObject({ fate: 'unresolved', why: 'budget', sky: null, steps: maxSteps });
    }
    // What was found before the cut is kept: the same ray, cut just after its first crossing.
    const other = from(23, 60, a, { right: 0.12, up: -0.1, forward: 1 });
    const whole = trace(other, a, { step: 0.05, maxSteps: 4000 });
    const h = 0.05 / Math.sqrt(other.eta + other.lambda ** 2 + a * a + 1);
    const cut = trace(other, a, { step: 0.05, maxSteps: Math.ceil((whole.crossings[0]?.mino ?? NaN) / h) });
    expect(cut.fate).toBe('unresolved');
    expect(cut.crossings).toEqual(whole.crossings.slice(0, 1));
  });

  it('circles on a critical orbit until the budget runs out, crossing the plane at each half turn', () => {
    const r = lengthM(2.4);
    const photon = critical(r);
    expect(radialPotential(1 / r, photon, a)).toBeCloseTo(0, 12);
    expect(verdict({ ...photon, dw: 1e-9 }, a).margin).toBeLessThan(1e-9);
    const ray = trace(photon, a, { step: 0.05, maxSteps: 200 });
    expect(ray.fate).toBe('unresolved');
    expect(ray.crossings.length).toBeGreaterThan(2);
    // Unstable: rounding errors grow, but the first turns stay on the sphere.
    for (const c of ray.crossings.slice(0, 2)) expect(c.r).toBeCloseTo(r, 6);
  });

  it('reports numbers that are not finite, and refuses senseless settings', () => {
    const photon = from(23, 60, a, { right: 0.1, up: 0.1, forward: 1 });
    expect(trace({ ...photon, eta: NaN }, a, FINE)).toMatchObject({ fate: 'unresolved', why: 'not finite' });
    // Too large for its square: found on the way, not at the start.
    expect(trace({ ...photon, lambda: 1e200 }, a, { step: 0.1, maxSteps: 50 })).toMatchObject({ fate: 'unresolved', why: 'not finite', steps: 1 });
    expect(() => trace(photon, a, { step: 0, maxSteps: 10 })).toThrow(RangeError);
    expect(() => trace(photon, a, { step: 0.1, maxSteps: 0 })).toThrow(RangeError);
    expect(() => trace(photon, a, { step: NaN, maxSteps: 10 })).toThrow(RangeError);
  });
});
