/**
 * Counter-examples of the review of phase B (ChatGPT, December 2026) and their family, kept for ever and
 * independent of the 168 configurations.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { horizon, staticLimit } from '@/modules/singularity/physics/kerr/metric';
import { energyFarAway, observe, photonFrom, place, principalObserver, type Frame, type Look, type Observer, type Photon } from '@/modules/singularity/physics/kerr/observer';
import { photonOrbits } from '@/modules/singularity/physics/kerr/orbits';
import { trace } from '@/modules/singularity/physics/kerr/rays';
import { barrier, radialPotential, shadowEdge, sphericalOrbit, verdict } from '@/modules/singularity/physics/kerr/shadow';
import { lengthM, spin, type LengthM, type Spin } from '@/modules/singularity/physics/units';

const SPINS = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998].map(spin);
const RADII = [2.5, 3, 4, 6, 16, 46, 120].map(lengthM);
const deg = 180 / Math.PI;
const PLANE = Math.PI / 2;
const still = spin(0);
const LONG = { step: 0.01, maxSteps: 10000 };
const toLook = (opening: number, angle: number): Look => ({ right: Math.sin(opening) * Math.cos(angle), up: Math.sin(opening) * Math.sin(angle), forward: Math.cos(opening) });
const at = (r: LengthM, a: Spin, theta = PLANE, frame: Frame = 'static'): Observer => observe(frame, place(r, theta), a);
/** Every sense of the word tangential: right, left, up, down and between. */
const TANGENT: Look[] = [0, 0.7, PLANE, 2.2, Math.PI, 4, 3 * PLANE].map((x) => ({ right: Math.cos(x), up: Math.sin(x), forward: 0 }));

/** With light of no positive energy far away, which exists below the static limit, counted as what it is: not from the sky. */
const fateOf = (o: Observer, look: Look): string => (energyFarAway(o, look) > 0 ? verdict(photonFrom(o, look), o.spin).fate : 'captured');

describe('rays that start tangentially', () => {
  it.each([6, 16, 120])('escape at %d M without rotation, which the review found called captured', (r) => {
    const photon = photonFrom(at(lengthM(r), still), { right: 1, up: 0, forward: 0 });
    expect(trace(photon, still, LONG).fate).toBe('escaped');
    expect(verdict(photon, still).fate).toBe('escaped');
  });

  it('go to the side of the critical orbit where they start, for every spin, height and observer', () => {
    let seen = 0;
    for (const a of SPINS) for (const r of RADII) for (const theta of [0.4, 1.1, PLANE, 2.5]) for (const frame of ['static', 'zamo', 'principal'] as const) for (const look of TANGENT) {
      const photon = photonFrom(at(r, a, theta, frame), look);
      expect(photon.dw).toBe(0);
      const v = verdict(photon, a);
      const place = barrier(photon, a);
      if (place && Math.abs(photon.w / place.w - 1) < 1e-9) {
        expect(v.fate).toBe('undecided'); // on the critical orbit itself: 3 M without rotation
        continue;
      }
      seen++;
      expect(v.fate).not.toBe('undecided');
      expect(v.towards).toBe(false);
      expect(trace(photon, a, { step: 0.05, maxSteps: 4000 }).fate).toBe(v.fate);
    }
    expect(seen).toBeGreaterThan(3900);
  });

  it('have no margin problem: starting at a zero of the potential is not being on the edge of the shadow', () => {
    const photon = photonFrom(at(lengthM(16), still), { right: 1, up: 0, forward: 0 });
    expect(radialPotential(photon.w, photon, still)).toBeCloseTo(0, 14);
    // b^2 = r^3 / (r - 2), and the lowest potential is 1 - b^2 / 27.
    expect(verdict(photon, still).margin).toBeCloseTo(16 ** 3 / 14 / 27 - 1, 12);
  });

  it('change fate where they should when tilted by a hair, and agree with the ray that is followed', () => {
    for (const r of [2.5, 4, 16]) for (const tilt of [-1e-3, -1e-9, -1e-15, 1e-15, 1e-9, 1e-3]) {
      const photon = photonFrom(at(lengthM(r), still), { right: 1, up: 0, forward: tilt });
      const expected = r > 3 ? 'escaped' : 'captured';
      expect(verdict(photon, still).fate).toBe(expected);
      expect(trace(photon, still, LONG).fate).toBe(expected);
    }
  });
});

describe('the one barrier', () => {
  const each = (check: (photon: Photon, a: Spin, r: LengthM) => void): void => {
    for (const a of SPINS) for (const k of [1.02, 1.2, 1.6, 2.4, 5, 30]) for (const theta of [0.3, 1.2, PLANE]) for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) {
      const r = lengthM(k * horizon(a));
      const o = at(r, a, theta, 'zamo');
      const look = toLook(((i + 0.31) / 9) * Math.PI, ((j + 0.17) / 8) * 2 * Math.PI);
      if (energyFarAway(o, look) > 0) check(photonFrom(o, look), a, r);
      else {
        expect(r).toBeLessThan(staticLimit(a, Math.cos(theta)));
        expect(() => photonFrom(o, look)).toThrow(/no positive energy/);
      }
    }
  };

  it('is the only local minimum of the potential outside the horizon', () => {
    each((photon, a) => {
      const end = 1 / horizon(a);
      const n = 400;
      const v = Array.from({ length: n + 1 }, (_, i) => radialPotential((end * i) / n, photon, a));
      const minima = v.flatMap((x, i) => (i > 0 && i < n && x < (v[i - 1] ?? NaN) && x <= (v[i + 1] ?? NaN) ? [i / n] : []));
      expect(minima.length).toBeLessThanOrEqual(1);
      const found = barrier(photon, a);
      if (minima[0] !== undefined) expect(Math.abs((found?.w ?? NaN) / end - minima[0])).toBeLessThan(1.01 / n);
      else if (found) expect(Math.min(found.w / end, 1 - found.w / end)).toBeLessThan(1.01 / n);
      // Ends of the proof: one at infinity, a square at the horizon, K of Carter never negative.
      expect(v[0]).toBe(1);
      expect(v[n]).toBeGreaterThan(-1e-9 * (1 + photon.lambda ** 2 + Math.abs(photon.eta)));
      expect((photon.lambda - a) ** 2 + photon.eta).toBeGreaterThan(-1e-9 * (1 + photon.lambda ** 2));
    });
  });

  it('gives the fate of every ray, coming in or going out, on both sides of the photon region', () => {
    let [inside, outside, open] = [0, 0, 0];
    each((photon, a) => {
      const v = verdict(photon, a);
      expect(v.fate).not.toBe('undecided');
      const found = barrier(photon, a);
      if (!found || radialPotential(found.w, photon, a) > 0) open++;
      else if (photon.w > found.w) inside++;
      else outside++;
      if (v.margin < 1e-4) return; // winds for too long
      expect(trace(photon, a, { step: 0.05, maxSteps: 3000 }).fate).toBe(v.fate);
    });
    expect(Math.min(inside, outside, open)).toBeGreaterThan(500);
  });

  it('has the depth it announces, computed without cancellation', () => {
    each((photon, a) => {
      const found = barrier(photon, a);
      const { margin } = verdict(photon, a);
      if (!found) expect(margin).toBe(Infinity);
      else expect(Math.abs(margin - Math.abs(radialPotential(found.w, photon, a)))).toBeLessThan(1e-9 * (1 + photon.lambda ** 2 + Math.abs(photon.eta)));
    });
  });
});

describe('critical rays', () => {
  /** Exactly the constants of a circling ray, seen from another radius. */
  const asymptotic = (orbit: number, a: Spin, r: number, sense: 1 | -1): Photon => {
    const { lambda, eta } = sphericalOrbit(lengthM(orbit), a);
    const w = 1 / r;
    return { lambda, eta, localEnergy: 1, w, dw: sense * Math.sqrt(Math.max(0, radialPotential(w, { lambda, eta }, a))), n: [1, 0, 0], dn: [0, -lambda, Math.sqrt(eta)] };
  };

  it('are undecided when they head for the orbit, and decided when they leave it', () => {
    const a = spin(0.9);
    for (const orbit of [1.8, 2.4, 3.1, 3.6]) {
      for (const [r, sense] of [[20, 1], [orbit * 1.3, 1], [Math.max(1.5, orbit * 0.85), -1]] as const) {
        const v = verdict(asymptotic(orbit, a, r, sense), a);
        expect(v.towards).toBe(true);
        expect(v.margin).toBeLessThan(1e-11);
        // Rounding of the constants themselves can tip it: then the margin still says how close it was.
        expect(['undecided', 'captured', 'escaped']).toContain(v.fate);
      }
      expect(verdict(asymptotic(orbit, a, 20, -1), a)).toMatchObject({ fate: 'escaped', towards: false });
      expect(verdict(asymptotic(orbit, a, Math.max(1.5, orbit * 0.85), 1), a)).toMatchObject({ fate: 'captured', towards: false });
    }
  });

  it('are undecided on the orbit, where the followed ray circles until its budget is spent', () => {
    const photon = photonFrom(at(lengthM(3), still), { right: 1, up: 0, forward: 0 });
    expect(verdict(photon, still)).toMatchObject({ fate: 'undecided', margin: 0, towards: false });
    expect(trace(photon, still, { step: 0.1, maxSteps: 200 })).toMatchObject({ fate: 'unresolved', why: 'budget' });
  });

  it('are the only undecided ones: a millionth of a millionth away, the answer is right', () => {
    // Without rotation the edge is known exactly: sin(opening) = sqrt(27 (1 - 2/r)) / r.
    for (const r of [4, 16, 120]) {
      const edge = Math.asin(Math.sqrt(27 * (1 - 2 / r)) / r);
      for (const e of [1e-6, 1e-9, 1e-12]) {
        expect(verdict(photonFrom(at(lengthM(r), still), toLook(edge * (1 - e), 1)), still).fate).toBe('captured');
        expect(verdict(photonFrom(at(lengthM(r), still), toLook(edge * (1 + e), 1)), still).fate).toBe('escaped');
      }
      // Within rounding it may be undecided, never wrong by more than rounding.
      expect(verdict(photonFrom(at(lengthM(r), still), toLook(edge, 1)), still).margin).toBeLessThan(1e-12);
    }
  });
});

describe('the edge of the shadow, everywhere outside the horizon', () => {
  /** Synge (1966), with the branch that a camera below the orbit of light needs. */
  const synge = (r: number): number => {
    const x = Math.asin(Math.min(1, Math.sqrt(27 * (1 - 2 / r)) / r));
    return r >= 3 ? x : Math.PI - x;
  };

  it('is that of Synge at 2.5, 3, 4, 6, 16, 46 and 120 M: 111.640506 degrees at 2.5 M', () => {
    for (const r of RADII) for (const angle of [0, 1, PLANE, 2.5, Math.PI, 5]) for (const theta of [0, 0.8, PLANE]) {
      // The angle itself, as good as an arc sine lets it be next to a right angle.
      expect(Math.abs(shadowEdge(at(r, still, theta), angle).opening - synge(r))).toBeLessThan(r === 3 ? 1e-7 : 1e-11);
    }
    expect(shadowEdge(at(lengthM(2.5), still), 0).opening * deg).toBeCloseTo(111.640506, 6);
  });

  it('separates the rays that fall from those that leave, for both observers and every spin, at every place they can stand', () => {
    let behind = 0;
    for (const a of SPINS) for (const theta of [0, 0.6, 1.2, PLANE]) {
      const near = [1.02, 1.15].map((k) => k * horizon(a));
      const rest = 1.06 * staticLimit(a, Math.cos(theta));
      for (const [frame, radii] of [['zamo', [...near, ...RADII]], ['static', [rest, rest * 1.05, ...RADII.filter((r) => r > rest)]]] as const) for (const r of radii) for (const angle of [0, 0.9, PLANE, 2.4, Math.PI, 5.2]) {
        const o = at(lengthM(r), a, theta, frame);
        const principal = principalObserver(o, a);
        const { opening, look } = shadowEdge(o, angle);
        const edge = photonFrom(o, look);
        expect(verdict(edge, a).margin).toBeLessThan(1e-9 * (1 + edge.lambda ** 2 + edge.eta));
        // Just inside and just outside, moving along the half-plane of the principal frame.
        const own = shadowEdge(principal, angle).opening;
        for (const [e, fate] of [[-1e-6, 'captured'], [1e-6, 'escaped']] as const) {
          expect(fateOf(principal, toLook(own + e, angle))).toBe(fate);
        }
        if (opening > PLANE) behind++;
      }
    }
    expect(behind).toBeGreaterThan(200);
  });

  it('covers even the direction opposite to the hole, for a camera at rest next to the static limit', () => {
    // Found while checking the review: searching around the forward direction had no meaning there.
    const a = spin(0.998);
    const o = at(lengthM(1.055 * staticLimit(a, 0)), a);
    expect(verdict(photonFrom(o, { right: 0, up: 0, forward: -1 }), a).fate).toBe('captured');
    expect(trace(photonFrom(o, { right: 0, up: 0, forward: -1 }), a, LONG).fate).toBe('captured');
    // Light comes from the sky through a window on one side only.
    const [right, left] = [shadowEdge(o, 0), shadowEdge(o, Math.PI)];
    expect(Math.sign(right.look.right)).toBe(Math.sign(left.look.right));
  });

  it('is met once by each half-plane between the two principal rays, which never turn back', () => {
    for (const a of SPINS) for (const r of [1.02 * horizon(a), 2.2, 3.1, 7, 120]) for (const theta of [0.3, 1.2, PLANE]) {
      const o = principalObserver(place(lengthM(r), theta), a);
      expect(verdict(photonFrom(o, toLook(0, 0)), a)).toMatchObject({ fate: 'captured', margin: Infinity });
      expect(verdict(photonFrom(o, { right: 0, up: 0, forward: -1 }), a)).toMatchObject({ fate: 'escaped', margin: Infinity });
      for (const angle of [0, 1.3, 2.9, 4.5]) {
        const fates = Array.from({ length: 181 }, (_, i) => fateOf(o, toLook((i * Math.PI) / 180, angle))).filter((f) => f !== 'undecided');
        expect(fates.filter((f, i) => i > 0 && f !== fates[i - 1])).toEqual(['escaped']);
      }
    }
  });

  it('is precise wherever AETHER looks from, and down to a millionth above the horizon (gap E-22 beyond)', () => {
    for (const a of SPINS) for (const r of [4, 16, 46, 120]) for (const theta of [0.01, 0.8, PLANE]) for (let angle = 0; angle < 6.2; angle += 0.4) {
      const { look } = shadowEdge(at(lengthM(r), a, theta), angle);
      expect(verdict(photonFrom(at(lengthM(r), a, theta), look), a).margin).toBeLessThan(1e-12);
      expect(Math.abs(Math.hypot(look.right, look.up, look.forward) - 1)).toBeLessThan(1e-14);
    }
    // Next to the horizon the sky is a small window behind the observer. Closer than this, digits run out:
    // at 1e-14 the answer is wrong by a factor of millions, and nothing says so. Not yet solved.
    for (const e of [1e-2, 1e-4, 1e-6]) {
      const r = 2 * (1 + e);
      const window = Math.PI - shadowEdge(at(lengthM(r), still, 1, 'zamo'), 0).opening;
      expect(Math.abs(window / Math.asin(Math.sqrt((27 * (r - 2)) / r) / r) - 1)).toBeLessThan(1e-6);
    }
  });

  it('meets the photon region: an observer on a circular orbit of light sees the edge straight to the side', () => {
    for (const a of SPINS) {
      const [inner, outer] = photonOrbits(a);
      // The outer orbit turns against the hole: light received from it comes along the plane, without radial motion.
      for (const r of [inner, outer]) {
        const o = at(r, a, PLANE, 'principal');
        const sides = [0, Math.PI].map((angle) => Math.abs(shadowEdge(o, angle).opening - PLANE));
        expect(Math.min(...sides)).toBeLessThan(2e-6);
      }
    }
  });
});

describe('the spheres where a ray stops', () => {
  const look = (forward: number, right = 0): Look => ({ right, up: 0, forward });
  const from = (r: number, l: Look, a = still): Photon => photonFrom(at(lengthM(r), a), l);
  const SHORT = { step: 0.1, maxSteps: 100 };

  it('ends at once a ray that starts on the outer one and goes out: the case of the review', () => {
    const ray = trace(from(16, look(-1)), still, { ...SHORT, until: lengthM(16) });
    expect(ray).toMatchObject({ fate: 'escaped', why: null, steps: 0, crossings: [] });
    // It has not moved: the direction is that of the camera.
    expect(ray.sky).toEqual([1, 0, 0]);
  });

  it('ends at once a ray that starts on the inner one and goes in', () => {
    expect(trace(from(16, look(1)), still, { ...SHORT, stop: lengthM(16) })).toMatchObject({ fate: 'captured', steps: 0 });
  });

  it('follows a ray that comes in from either of them, and ends it when it returns', () => {
    const through = trace(from(16, look(1, 0.7)), still, { ...LONG, until: lengthM(16) });
    expect(through.fate).toBe('escaped');
    expect(through.steps).toBeGreaterThan(50);
    expect(trace(from(16, look(1)), still, { ...LONG, until: lengthM(16) }).fate).toBe('captured');
    expect(trace(from(2.6, look(-1)), still, { ...LONG, stop: lengthM(2.6) }).fate).toBe('escaped');
    // Out from the inner sphere, turned back by the barrier, and in again.
    const back = trace(from(2.6, look(-0.05, 1)), still, { ...LONG, stop: lengthM(2.6) });
    expect(back.fate).toBe('captured');
    expect(back.steps).toBeGreaterThan(2);
  });

  it('comes back within the first step if it must: a chord just under the surface', () => {
    const ray = trace(from(16, look(1e-3, 1)), still, { step: 0.2, maxSteps: 50, until: lengthM(16) });
    expect(ray).toMatchObject({ fate: 'escaped', steps: 1 });
    expect(ray.sky?.[0]).toBeGreaterThan(0.99);
  });

  it('uses the acceleration when there is no radial speed', () => {
    // Above 3 M a tangential ray leaves; below, it falls.
    expect(trace(from(16, look(0, 1)), still, { ...SHORT, until: lengthM(16) })).toMatchObject({ fate: 'escaped', steps: 0 });
    expect(trace(from(16, look(0, 1)), still, { ...LONG, stop: lengthM(16) }).fate).toBe('escaped');
    expect(trace(from(2.5, look(0, 1)), still, { ...SHORT, stop: lengthM(2.5) })).toMatchObject({ fate: 'captured', steps: 0 });
    expect(trace(from(2.5, look(0, 1)), still, { ...LONG, until: lengthM(2.5) }).fate).toBe('captured');
    // On the circular orbit itself it stays on the sphere: neither in nor out.
    expect(trace(from(3, look(0, 1)), still, { ...SHORT, until: lengthM(3) })).toMatchObject({ fate: 'unresolved', why: 'budget' });
  });

  it('refuses a ray that starts outside, and spheres in the wrong order, instead of running out of steps', () => {
    for (const forward of [-1, 1]) {
      expect(() => trace(from(16, look(forward)), still, { ...SHORT, until: lengthM(15.9) })).toThrow(/outside the space/);
      expect(() => trace(from(16, look(forward)), still, { ...SHORT, stop: lengthM(16.1) })).toThrow(/outside the space/);
      expect(trace(from(16, look(forward)), still, { ...SHORT, until: lengthM(16.1), stop: lengthM(15.9) }).fate).toBe(forward > 0 ? 'captured' : 'escaped');
    }
    expect(() => trace(from(16, look(1)), still, { ...SHORT, until: lengthM(20), stop: lengthM(20) })).toThrow(/horizon < stop < until/);
    expect(() => trace(from(16, look(1)), still, { ...SHORT, stop: lengthM(2) })).toThrow(/horizon < stop < until/);
  });

  it('counts a crossing of the plane that happens on the sphere itself, and none beyond', () => {
    const a = spin(0.5);
    const photon = photonFrom(at(lengthM(23), a, 1.1), { right: 0.3, up: -0.3, forward: 1 });
    const whole = trace(photon, a, LONG);
    const first = whole.crossings[0];
    expect(first).toBeDefined();
    if (!first) return;
    const cut = (r: number, step: number): number => trace(photon, a, { step, maxSteps: 5000, stop: lengthM(r) }).crossings.length;
    for (const step of [0.01, 0.1]) {
      // On either side of it, by a millionth: beyond the error of the step.
      expect(cut(first.r * (1 - 1e-6), 0.01)).toBe(1);
      expect(cut(first.r * (1 + 1e-6), 0.01)).toBe(0);
      expect(cut(first.r * 0.99, step)).toBe(1);
      expect(cut(first.r * 1.01, step)).toBe(0);
    }
    // Exactly together, rounding chooses: the crossing is seen once or not at all, never twice.
    expect([0, 1]).toContain(cut(first.r, 0.01));
  });
});

describe('close to the hole, under 4 M', () => {
  interface Known { spin: number; r: number; theta: number; frame: Frame; look: [number, number, number]; fate: string; sky: [number, number, number] | null; first: [number, number] | null }
  const { until, rays } = JSON.parse(readFileSync('tests/unit/fixtures/kerr-inner.json', 'utf8')) as { until: number; rays: Known[] };

  it('agrees with rays followed in other coordinates, by other equations: fate, sky, first crossing', () => {
    expect(rays.length).toBeGreaterThan(600);
    expect(rays.filter((q) => q.look[2] === 0).length).toBeGreaterThan(150);
    for (const q of rays) {
      const a = spin(q.spin);
      const photon = photonFrom(at(lengthM(q.r), a, q.theta, q.frame), { right: q.look[0], up: q.look[1], forward: q.look[2] });
      expect(verdict(photon, a).fate).toBe(q.fate);
      const ray = trace(photon, a, { step: 0.02, maxSteps: 8000, until: lengthM(until) });
      expect(ray.fate).toBe(q.fate);
      if (q.sky) expect(Math.hypot(...q.sky.map((x, i) => x - (ray.sky?.[i] ?? NaN)))).toBeLessThan(1e-5);
      if (q.first) expect(Math.abs((ray.crossings[0]?.r ?? NaN) / q.first[0] - 1)).toBeLessThan(1e-4);
    }
  });
});
