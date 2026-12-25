/** Gap E-24: a radius, a height and a direction that do not describe one place. Found by the review of D.1. */
import { describe, expect, it } from 'vitest';
import { lengthM, spin, type LengthM } from '@/core/physics/units';
import { horizon } from '@/modules/singularity/physics/kerr/metric';
import { energyFarAway, ImpossibleObserver, IncoherentPlace, lookOf, MismatchedSpin, observe, photonFrom, place, placeAbove, principalObserver, tetrad, type Observer, type Place } from '@/modules/singularity/physics/kerr/observer';
import { trace } from '@/modules/singularity/physics/kerr/rays';
import { shadowEdge, verdict } from '@/modules/singularity/physics/kerr/shadow';
import { kerrView } from '@/modules/singularity/rendering/kerrView';

const SPINS = [0, 0.5, -0.5, 0.9, -0.9, 0.998, -0.998].map(spin);
const LOOK = { right: 0.3, up: 0.2, forward: 0.9 };
const NOT_FINITE = [Infinity, -Infinity, NaN];
const m = (r: number): LengthM => r as LengthM;
/** Every way an observer is used once it exists. */
const uses: ((o: Observer) => unknown)[] = [
  tetrad, kerrView, (o) => photonFrom(o, LOOK), (o) => energyFarAway(o, LOOK), (o) => shadowEdge(o, 0.9),
  (o) => observe('zamo', o, o.spin), (o) => principalObserver(o, o.spin),
  (o) => lookOf(o, photonFrom(observe('zamo', place(lengthM(16), 1), o.spin), LOOK)),
];

describe('a radius, a height and a direction that belong together', () => {
  it('refuses the first counterexample: 1.5 M, said to be 0.1 M above a horizon at 2 M', () => {
    const p = placeAbove(lengthM(0.1), spin(0), 1);
    for (const r of [1.5, 2.1000001, 30, Infinity, NaN]) {
      expect(() => observe('zamo', { ...p, r: m(r) }, spin(0))).toThrow(IncoherentPlace);
      expect(() => principalObserver({ ...p, r: m(r) }, spin(0))).toThrow(IncoherentPlace);
      expect(() => observe('static', { ...p, r: m(r) }, spin(0))).toThrow(IncoherentPlace);
    }
    // The other half changed alone, and the same thing done in place, which the types already forbid.
    expect(() => observe('zamo', { ...p, height: { spin: spin(0), above: m(5), blur: 0 } }, spin(0))).toThrow(IncoherentPlace);
    const altered = { ...p };
    Object.assign(altered, { r: 1.5 });
    expect(() => observe('zamo', altered, spin(0))).toThrow(IncoherentPlace);
  });

  it('refuses a radius below the horizon by a single rounding, and an uncertainty without end: the review of RESONANCE 0', () => {
    for (const a of SPINS) {
      const low = placeAbove(lengthM(1e-60), a, 1);
      const edge = horizon(a);
      // The number just below: 1.9999999999999998 M without rotation.
      const under = edge - edge * Number.EPSILON * 0.5;
      expect(under).toBeLessThan(edge);
      for (const use of [(p: Place) => observe('zamo', p, a), (p: Place) => observe('principal', p, a), (p: Place) => principalObserver(p, a)]) {
        expect(() => use({ ...low, r: m(under) })).toThrow(IncoherentPlace);
        for (const blur of NOT_FINITE) expect(() => use({ ...placeAbove(lengthM(0.1), a, 1), height: { spin: a, above: lengthM(0.1), blur } })).toThrow(IncoherentPlace);
        // Rounded exactly to the horizon, a tiny height is a place like any other, and stays one from frame to frame.
        expect(use(low)).toMatchObject({ r: edge, height: { above: 1e-60, blur: 0 } });
        expect(use(use(use(low))).height).toEqual(low.height);
      }
      const o = observe('zamo', low, a);
      expect(() => photonFrom({ ...o, r: m(under) }, LOOK)).toThrow(IncoherentPlace);
      expect(() => kerrView({ ...o, height: { ...o.height, blur: Infinity } })).toThrow(IncoherentPlace);
      // Valid uncertainties, however large, go through.
      const near = observe('zamo', place(m(edge + 4 * edge * Number.EPSILON), 1), a);
      expect(near.height.blur).toBeLessThan(Infinity);
      expect(observe('principal', near, a).height).toEqual(near.height);
    }
  });

  it('converts nothing on the way: null, text, lists and wrapped numbers are not numbers: the review of D.3', () => {
    const p = placeAbove(lengthM(0.1), spin(0), 1);
    // The three counterexamples, as they were given.
    expect(() => observe('zamo', { ...p, height: { ...p.height, blur: null } } as unknown as Place, spin(0))).toThrow(IncoherentPlace);
    expect(() => observe('zamo', { ...p, height: { ...p.height, blur: '0' } } as unknown as Place, spin(0))).toThrow(IncoherentPlace);
    expect(() => observe('zamo', { ...p, sinTheta: -p.sinTheta }, spin(0))).toThrow(IncoherentPlace);

    const disguises: ((x: number) => unknown)[] = [() => null, () => undefined, () => true, () => [], String, (x) => [x], (x) => Object(x) as unknown, () => ({}), () => 1n, () => new Date(0)];
    for (const a of SPINS) for (const [above, by] of [[0.1, 'height'], [16, 'radius']] as const) {
      const good = by === 'height' ? placeAbove(lengthM(above), a, 1) : place(lengthM(above), 1);
      const seen = observe('zamo', good, a);
      const photon = photonFrom(observe('static', place(lengthM(16), 1), a), LOOK);
      for (const [i, disguise] of disguises.entries()) {
        const with_ = <T extends object>(o: T, k: keyof T): T => ({ ...o, [k]: disguise(o[k] as number) });
        for (const k of ['r', 'cosTheta', 'sinTheta', 'phi'] as const) for (const frame of ['zamo', 'static', 'principal'] as const) expect(() => observe(frame, with_<Place>(good, k), a), `${by} ${k} ${i}`).toThrow(IncoherentPlace);
        for (const k of ['spin', 'above', 'blur'] as const) {
          expect(() => observe('zamo', { ...seen, height: with_(seen.height, k) }, a), `${k} ${i}`).toThrow(IncoherentPlace);
          for (const use of [tetrad, kerrView]) expect(() => use({ ...seen, height: with_(seen.height, k) }), `${k} ${i}`).toThrow(IncoherentPlace);
        }
        expect(() => kerrView(with_(seen, 'beta')), `beta ${i}`).toThrow(IncoherentPlace);
        for (const k of ['right', 'up', 'forward'] as const) expect(() => photonFrom(seen, with_(LOOK, k)), `${k} ${i}`).toThrow(/no direction/);
        for (const k of ['spin', 'lambda', 'eta', 'w', 'dw', 'loss'] as const) expect(() => verdict(with_(photon, k)), `${k} ${i}`).toThrow(RangeError);
        expect(() => placeAbove(disguise(0.1) as LengthM, a, 1)).toThrow(ImpossibleObserver);
        expect(() => place(disguise(16) as LengthM, 1)).toThrow(ImpossibleObserver);
      }
    }
  });

  it('refuses a direction beyond a pole, and a velocity that is not that of its frame', () => {
    for (const a of SPINS) for (const good of [placeAbove(lengthM(1e-60), a, 1), placeAbove(lengthM(0.1), a, 2), place(lengthM(16), 1)]) {
      for (const frame of ['zamo', 'principal'] as const) expect(() => observe(frame, { ...good, sinTheta: -good.sinTheta }, a)).toThrow(IncoherentPlace);
      // The same mirror place, said properly: theta stays between the poles, and the azimuth turns by half a turn.
      expect(observe('zamo', { ...good, phi: Math.PI }, a).sinTheta).toBe(good.sinTheta);
    }
    // Even when only the radius is known: such a place used to become an observer, refused later on.
    expect(() => observe('zamo', { ...place(lengthM(16), 1), cosTheta: 2 }, spin(0))).toThrow(IncoherentPlace);
    // The poles themselves are places.
    for (const theta of [0, Math.PI]) for (const frame of ['zamo', 'static', 'principal'] as const) expect(() => tetrad(observe(frame, place(lengthM(16), theta), spin(0.9)))).not.toThrow();
    const zamo = observe('zamo', place(lengthM(16), 1), spin(0.9));
    for (const forged of [{ ...zamo, beta: 0.5 }, { ...zamo, frame: 'static' }, { ...zamo, frame: 'principal' }, { ...zamo, frame: 'other' }]) expect(() => kerrView(forged as Observer)).toThrow(IncoherentPlace);
    expect(() => observe('other' as 'zamo', place(lengthM(16), 1), spin(0.9))).toThrow(IncoherentPlace);
    // A height below the depth that has been checked is refused however it is written.
    expect(() => observe('zamo', { ...placeAbove(lengthM(1e-60), spin(0), 1), height: { spin: spin(0), above: lengthM(1e-100), blur: 0 } }, spin(0))).toThrow(IncoherentPlace);
    expect(observe('zamo', placeAbove(lengthM(1e-80), spin(0.998), 1), spin(0.998)).height.above).toBe(1e-80);
  });

  it('refuses the second one: a height, or a radius, that is not a finite number', () => {
    for (const x of NOT_FINITE) {
      expect(() => placeAbove(m(x), spin(0), 1)).toThrow(ImpossibleObserver);
      expect(() => place(m(x), 1)).toThrow(ImpossibleObserver);
      expect(() => place(lengthM(16), x)).toThrow(RangeError);
      expect(() => place(lengthM(16), 1, x)).toThrow(RangeError);
    }
    // Finite, and yet its fourth power is not.
    expect(() => photonFrom(observe('zamo', place(lengthM(1e160), 1), spin(0.9)), LOOK)).toThrow(ImpossibleObserver);
    expect(photonFrom(observe('static', place(lengthM(1e60), 1), spin(0.9)), LOOK).localEnergy).toBe(1);
  });

  it('refuses an observer altered after it was made, whatever is asked of it', () => {
    for (const a of SPINS) {
      const o = observe('static', place(lengthM(16), 1), a);
      const wrong: Partial<Record<keyof Observer, unknown>>[] = [
        { r: 1.5 }, { r: 17 }, { r: NaN }, { cosTheta: 2 }, { sinTheta: NaN }, { phi: Infinity }, { beta: 1 }, { beta: NaN },
        { spin: a === 0.5 ? 0 : 0.5 }, { height: { ...o.height, above: 1 } }, { height: { ...o.height, blur: NaN } }, { height: { ...o.height, spin: 0.25 } },
      ];
      for (const patch of wrong) {
        const forged = { ...o, ...patch } as Observer;
        // Another frame starts again from the place alone: a wrong velocity is left behind, not carried over.
        const asked = 'beta' in patch ? uses.slice(0, 4) : uses;
        for (const use of asked) expect(() => use(forged), `${a} ${JSON.stringify(patch)}`).toThrow(/spin|place|above|direction|speed/);
      }
      for (const use of uses) expect(() => use(o)).not.toThrow();
    }
    expect(() => tetrad({ ...observe('zamo', place(lengthM(16), 1), spin(0)), spin: spin(0.9) })).toThrow(MismatchedSpin);
  });

  it('never gives a verdict on a photon that is not made of numbers', () => {
    const photon = photonFrom(observe('static', place(lengthM(16), 1), spin(0.9)), LOOK);
    for (const key of ['lambda', 'eta', 'w', 'dw', 'loss'] as const) for (const x of NOT_FINITE) {
      expect(() => verdict({ ...photon, [key]: x })).toThrow(RangeError);
      if (key !== 'loss') expect(trace({ ...photon, [key]: x }, { step: 0.1, maxSteps: 100 }).fate).toBe('unresolved');
    }
  });

  it('lets through every place that is one: by its radius or its height, however small, at any distance', () => {
    for (const a of SPINS) {
      const places: Place[] = [];
      for (let e = -79; e <= 40; e++) for (const k of [1, 1.7, 3.3, 7.9]) places.push(placeAbove(lengthM(k * 10 ** e), a, 1, 2));
      for (let e = -13; e <= 40; e += 0.13) places.push(place(lengthM(horizon(a) + 10 ** e), 1, 2));
      for (const p of places) for (const frame of ['zamo', 'principal'] as const) {
        const o = observe(frame, p, a);
        const again = observe('zamo', observe('principal', o, a), a);
        expect(again.height).toEqual(o.height);
        expect(kerrView(again).uPlace[0]).toBe(1 / o.r);
      }
      // The radius no longer tells it from the horizon; the height still does.
      const low = observe('zamo', placeAbove(lengthM(1e-60), a, 1), a);
      expect([low.r, low.height.above, low.height.blur]).toEqual([horizon(a), 1e-60, 0]);
      expect(shadowEdge(low, 0.9).status).toBe('located');
    }
  });
});
