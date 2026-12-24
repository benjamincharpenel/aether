/** Gap E-22: the edge of the shadow for observers as close to the horizon as one likes. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lengthM, spin, type LengthM, type Spin } from '@/core/physics/units';
import { halfGap, heightAbove, horizon, metricFunctions } from '@/modules/singularity/physics/kerr/metric';
import { ImpossibleObserver, LOWEST_HEIGHT, observe, photonFrom, place, placeAbove, type Frame, type Place } from '@/modules/singularity/physics/kerr/observer';
import { EDGE_PRECISION, shadowEdge, verdict, type ShadowEdge } from '@/modules/singularity/physics/kerr/shadow';

type Row = readonly [a: number, theta: number | 'plane', angle: number | 'pi', given: 'above' | 'radius', value: number, frame: Frame, opening: string, sky: string];
const { rows } = JSON.parse(readFileSync('tests/unit/fixtures/kerr-edges.json', 'utf8')) as { rows: Row[] };
const still = spin(0);
/** Synge (1966) for a camera below the orbit of light: half-angle of what is left of the sky, from the height itself. */
const synge = (above: number): number => Math.asin(Math.sqrt((27 * above) / (2 + above)) / (2 + above));
const holds = ([low, high]: readonly [number, number], value: number): boolean => low <= value && value <= high;
const width = ([low, high]: readonly [number, number]): number => high / low - 1;

describe('distance to the horizon', () => {
  it('leaves nothing to cancel in delta, for a place given by its height', () => {
    for (const a of [0, 0.5, -0.9, 0.998].map(spin)) for (const above of [1, 1e-3, 1e-9, 1e-15, 1e-40]) {
      const at = observe('zamo', placeAbove(lengthM(above), a, 1), a);
      const { delta } = metricFunctions(at.r, at.cosTheta, a, at.height.above);
      expect(Math.abs(delta / (above * (above + 2 * halfGap(a))) - 1)).toBeLessThan(1e-15);
      expect(at.height).toEqual({ spin: a, above, blur: 0 });
    }
  });

  it('is found again from a radius as well as that radius tells it', () => {
    for (const a of [0, 0.5, -0.9, 0.998].map(spin)) for (const above of [1, 1e-3, 1e-9]) {
      const r = (horizon(a) + above) as LengthM;
      // Adding the height to the radius of the horizon has already rounded it.
      expect(Math.abs(heightAbove(r, a) - above)).toBeLessThan(4e-16);
    }
    // Without rotation the horizon is at 2, exactly: nothing is lost at all.
    expect(heightAbove(lengthM(2 * (1 + 1e-14)), still)).toBe(2 * (1 + 1e-14) - 2);
    expect(observe('zamo', place(lengthM(2.0000001), 1), still).height.blur).toBe(0);
  });

  it('agrees with r^2 - 2 r + a^2 where that form is good, so that nothing changes far away', () => {
    for (const a of [0, 0.5, -0.9, 0.998].map(spin)) for (const r of [4, 16, 46, 120]) {
      expect(Math.abs(metricFunctions(lengthM(r), 0.3, a).delta / (r * r - 2 * r + a * a) - 1)).toBeLessThan(5e-16);
    }
  });

  it('has a floor, written, and an error under it', () => {
    expect(() => placeAbove(lengthM(LOWEST_HEIGHT / 2), still, 1)).toThrow(ImpossibleObserver);
    expect(() => placeAbove(lengthM(0), still, 1)).toThrow(ImpossibleObserver);
    expect(() => observe('zamo', place(horizon(spin(0.9)), 1), spin(0.9))).toThrow(ImpossibleObserver);
    expect(shadowEdge(observe('zamo', placeAbove(lengthM(LOWEST_HEIGHT), spin(0.998), 1), spin(0.998)), 1).status).toBe('located');
  });
});

describe('the edge of the shadow next to the horizon', () => {
  it('answers the counterexamples of the review: 1e-14 and 1e-15 above the horizon, without rotation', () => {
    // It used to say 0.785 and 1.571 radians, and nothing told that this was wrong.
    for (const [e, expected] of [[1e-14, 2.597e-7], [1e-15, 8.657e-8]] as const) {
      const r = lengthM(2 * (1 + e));
      for (const frame of ['zamo', 'principal'] as const) for (const theta of [0, 1, Math.PI / 2]) {
        const edge = shadowEdge(observe(frame, place(r, theta), still), 0);
        if (edge.status !== 'located') throw new Error('undetermined');
        expect(edge.sky / expected).toBeCloseTo(1, 3);
        expect(Math.abs(edge.sky / synge(r - 2) - 1)).toBeLessThan(1e-14);
      }
    }
  });

  it('is that of Synge at every height, down to the lowest', () => {
    for (let k = 0; k >= -79; k -= 0.5) {
      const above = lengthM(10 ** k);
      const edge = shadowEdge(observe('zamo', placeAbove(above, still, 1), still), 2);
      if (edge.status !== 'located') throw new Error('undetermined');
      expect(Math.abs(edge.sky / (above > 1 ? Math.PI - synge(above) : synge(above)) - 1)).toBeLessThan(above === 1 ? 1e-7 : 1e-13);
    }
  });

  it('agrees with spherical orbits computed by another method with 240 digits, wherever it gives a value', () => {
    let located = 0;
    for (const [a, theta, angle, given, value, frame, opening, sky] of rows) {
      const t = theta === 'plane' ? Math.PI / 2 : theta;
      const at: Place = given === 'above' ? placeAbove(lengthM(value), spin(a), t) : place(lengthM(value), t);
      const edge = shadowEdge(observe(frame, at, spin(a)), angle === 'pi' ? Math.PI : angle);
      const where = JSON.stringify([a, theta, angle, given, value, frame]);
      // Located or not, the truth is always between the bounds.
      expect(holds(edge.openingBetween, Number(opening)) && holds(edge.skyBetween, Number(sky)), where).toBe(true);
      // Given its height, an observer always gets an answer.
      if (given === 'above') expect(edge.status, where).toBe('located');
      if (edge.status !== 'located') continue;
      located++;
      expect(Math.max(Math.abs(edge.opening / Number(opening) - 1), Math.abs(edge.sky / Number(sky) - 1)), where).toBeLessThan(EDGE_PRECISION);
      if (given === 'above' || value > 2.2) expect(Math.abs(edge.sky / Number(sky) - 1), where).toBeLessThan(1e-13);
    }
    expect(located).toBeGreaterThan(1000);
  });

  it('says that it does not know, instead of giving the middle of its ignorance', () => {
    const edges = [1e-9, 1e-11, 1e-13, 1e-15].map((e): ShadowEdge => {
      const a: Spin = spin(0.9);
      return shadowEdge(observe('zamo', place(lengthM(horizon(a) * (1 + e)), 1), a), 0.9);
    });
    expect(edges.map((e) => e.status)).toEqual(Array(4).fill('undetermined'));
    // No value to take by mistake, and bounds that widen as the digits go.
    for (const e of edges) expect(Object.keys(e).toSorted()).toEqual(['openingBetween', 'skyBetween', 'status']);
    const widths = edges.map((e) => width(e.skyBetween));
    expect(widths).toEqual(widths.toSorted((x, y) => x - y));
    expect(widths[0]).toBeLessThan(1e-3);
  });

  it('calls no direction critical that is not, just inside and just outside the window', () => {
    for (const a of [0, 0.5, -0.5, 0.9, -0.9, 0.998, -0.998].map(spin)) for (const above of [1e-6, 1e-14, 1e-30]) {
      const o = observe('principal', placeAbove(lengthM(above), a, 1.2), a);
      const edge = shadowEdge(o, 0.9);
      if (edge.status !== 'located') throw new Error('undetermined');
      const at = (k: number) => verdict(photonFrom(o, { right: k * Math.tan(edge.sky) * Math.cos(0.9), up: k * Math.tan(edge.sky) * Math.sin(0.9), forward: -1 })).fate;
      expect([at(1 - 1e-9), at(1 + 1e-9)]).toEqual(['escaped', 'captured']);
    }
  });
});
