/** Gap E-23: a place, an observer and a photon belong to one hole. Found by the review of C.2.1. */
import { describe, expect, it } from 'vitest';
import { lengthM, spin, type Spin } from '@/core/physics/units';
import { horizon } from '@/modules/singularity/physics/kerr/metric';
import { ImpossibleObserver, lookOf, MismatchedSpin, observe, photonFrom, place, placeAbove, principalObserver, type Frame, type Observer } from '@/modules/singularity/physics/kerr/observer';
import { trace } from '@/modules/singularity/physics/kerr/rays';
import { shadowEdge, verdict } from '@/modules/singularity/physics/kerr/shadow';

const SPINS = [0, 0.5, -0.5, 0.9, -0.9, 0.998, -0.998].map(spin);
const FRAMES: Frame[] = ['zamo', 'principal'];
/** Everything about the hole that an observer carries. */
const hole = (o: Observer): unknown => [o.spin, o.height];

describe('one hole for a place, its observer and the light', () => {
  it('refuses the counterexample: an observer at 1.163 M around a hole whose horizon is at 2 M', () => {
    // It was accepted, and the shadow said to be located, at 2.719 radians.
    const there = placeAbove(lengthM(0.1), spin(0.998), 1);
    expect(there.r).toBeLessThan(horizon(spin(0)));
    expect(() => observe('zamo', there, spin(0))).toThrow(MismatchedSpin);
    // The other way round was accepted as well, with a height wrong by a factor of ten.
    expect(() => observe('zamo', placeAbove(lengthM(0.1), spin(0), 1), spin(0.998))).toThrow(MismatchedSpin);
    // Even a radius that is allowed for both holes.
    expect(() => observe('static', placeAbove(lengthM(20), spin(0.5), 1), spin(0.9))).toThrow(MismatchedSpin);
  });

  it('refuses it on every road: any frame, an observer taken for a place, the principal frame', () => {
    for (const a of SPINS) for (const b of SPINS) if (a !== b) for (const frame of FRAMES) {
      const o = observe(frame, place(lengthM(30), 1), a);
      for (const other of ['static', ...FRAMES] as const) expect(() => observe(other, o, b)).toThrow(MismatchedSpin);
      expect(() => principalObserver(o, b)).toThrow(MismatchedSpin);
      expect(() => lookOf(observe(frame, place(lengthM(30), 1), b), photonFrom(o, { right: 0.1, up: 0, forward: 1 }))).toThrow(MismatchedSpin);
    }
  });

  it('still lets a place given by its radius be used for any hole that has it outside', () => {
    const at = place(lengthM(1.5), 1);
    expect(observe('zamo', at, spin(0.998)).height.above).toBeCloseTo(1.5 - horizon(spin(0.998)), 15);
    expect(() => observe('zamo', at, spin(0.5))).toThrow(ImpossibleObserver);
    // Using it once has not tied it to that hole.
    expect(at.height).toBeNull();
  });

  it('keeps the height and its uncertainty through any chain of conversions', () => {
    for (const a of SPINS) for (const e of [1e-3, 1e-9, 1e-13]) {
      const chain = (o: Observer): Observer[] => [o, observe('principal', o, a), observe('zamo', observe('principal', o, a), a), principalObserver(observe('zamo', o, a), a)];
      // Known by its radius: the error stays, and the shadow stays as doubtful as it was.
      const byRadius = chain(observe('zamo', place(lengthM(horizon(a) * (1 + e)), 1), a));
      const [first] = byRadius;
      if (a !== 0) expect(first?.height.blur).toBeGreaterThan(0.05 / e);
      for (const o of byRadius) {
        expect(hole(o)).toEqual(first && hole(first));
        expect(shadowEdge(o, 0.9).status).toBe(first && shadowEdge(first, 0.9).status);
      }
      // Known by its height: exact, even when r no longer tells it from the horizon.
      for (const o of chain(observe('zamo', placeAbove(lengthM(1e-30 * e), a, 1), a))) {
        expect(o.r).toBe(horizon(a));
        expect(o.height).toEqual({ spin: a, above: 1e-30 * e, blur: 0 });
        expect(shadowEdge(o, 0.9).status).toBe('located');
      }
    }
  });

  it('lets a photon carry its own hole, so that nobody can follow it around another', () => {
    const look = { right: 0.3, up: 0.2, forward: 1 };
    for (const a of SPINS) {
      const photon = photonFrom(observe('static', place(lengthM(16), 1), a), look);
      expect(photon.spin).toBe(a);
      // The only way to name another spin is to change the photon, which the types show at once.
      expect([verdict.length, trace.length]).toEqual([1, 2]);
    }
    const fates = SPINS.map((a: Spin) => trace(photonFrom(observe('static', place(lengthM(16), Math.PI / 2), a), { right: -0.36, up: 0, forward: 1 }), { step: 0.05, maxSteps: 4000 }).fate);
    expect(new Set(fates).size).toBe(2);
  });
});
