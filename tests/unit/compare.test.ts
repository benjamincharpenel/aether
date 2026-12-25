import { describe, expect, it } from 'vitest';
import { AU, C, G, GM_SUN, YEAR } from '@/core/physics/constants';
import { SOURCES } from '@/data/sources';
import { compare, compareWith, describe as say, lightTime, picture } from '@/knowledge/compare';
import type { Measure } from '@/knowledge/measure';
import { REFERENCES } from '@/knowledge/references';
import { fitConcentric, fitPair } from '@/knowledge/scale';
import { derive } from '@/modules/singularity/derived';
import { schwarzschildRadius } from '@/modules/singularity/physics/schwarzschild';
import { spin } from '@/core/physics/units';
import { DEFAULT_PARAMS } from '@/modules/singularity/store';

const diameterOf = (mass: number): Measure => ({ aspect: 'diameter', si: 2 * schwarzschildRadius(mass) });
const massOf = (mass: number): Measure => ({ aspect: 'mass', si: (mass * GM_SUN) / G });

describe('comparisons', () => {
  it('never crosses aspects: no mass against a volume, no radius against a diameter', () => {
    for (const { aspect } of REFERENCES) {
      for (const c of compare({ aspect, si: REFERENCES[0]?.si ?? 1 }, 10)) expect(c.reference.aspect).toBe(aspect);
    }
    expect(compare({ aspect: 'radius', si: 1e7 })).toEqual([]);
    expect(compareWith({ aspect: 'radius', si: 1e7 }, 'earthDiameter')).toBeNull();
    expect(compareWith(massOf(10), 'sunDiameter')).toBeNull();
  });

  it.each([
    [21.2, 'moonDiameter'],
    [4.3e6, 'sunDiameter'],
    [6.5e9, 'neptuneOrbit'],
  ])('picks a reference of the right size for the horizon of %d solar masses', (mass, id) => {
    const [best] = compare(diameterOf(mass));
    expect(best?.reference.id).toBe(id);
  });

  it('gives true ratios', () => {
    // Horizon of 4.3 million suns: 25.4 million km, against 1.3914 million km for the Sun.
    expect(compare(diameterOf(4.3e6))[0]?.ratio).toBeCloseTo(25.398 / 1.3914, 1);
    expect(compareWith(massOf(21.2), 'sunMass')?.ratio).toBeCloseTo(21.2, 9);
    expect(compareWith(massOf(1), 'earthMass')?.ratio).toBeCloseTo(332_946, 0);
    expect(lightTime(AU).si).toBeCloseTo(499.005, 3);
  });

  it('follows the parameters: twice the mass, twice the ratio', () => {
    const ratio = (mass: number): number => compareWith(diameterOf(mass), 'earthDiameter')?.ratio ?? 0;
    expect(ratio(2000) / ratio(1000)).toBeCloseTo(2, 12);
  });

  it('words both directions without ambiguity', () => {
    expect(picture(massOf(4.3e6), 'fr')[0]).toBe('environ 4,3\u00a0millions de fois la masse du Soleil');
    expect(picture(massOf(21.2), 'en')).toEqual(['about 21 times the mass of the Sun', 'about 7.1\u00a0million times the mass of Earth']);
    const small = compareWith(diameterOf(21.2), 'earthDiameter');
    expect(small && say(small, 'fr')).toBe('environ 100 fois moins que le diamètre de la Terre');
    const equal = compareWith(massOf(4.3e6), 'sgrMass');
    expect(equal && say(equal, 'en')).toMatch(/^about the mass of Sagittarius A\*/);
  });

  it('counts turns per second for very short orbits', () => {
    const period = derive({ ...DEFAULT_PARAMS, mass: 21.2 }, spin(0)).innerPeriod;
    expect(picture({ aspect: 'period', si: period }, 'en')).toEqual(['about 100 turns per second']);
  });

  it('stays silent rather than absurd for extreme or invalid values', () => {
    for (const si of [0, -1, NaN, Infinity, 1e-200, 1e200]) expect(compare({ aspect: 'mass', si }, 3)).toEqual([]);
    for (const mass of [3, 1e10]) {
      for (const aspect of ['mass', 'diameter', 'period', 'temperature', 'power'] as const) {
        const text = picture({ aspect, si: massOf(mass).si / 1e20 }, 'fr').join(' ');
        expect(text).not.toMatch(/NaN|Infinity|undefined/);
      }
    }
  });

  it('sources every reference, except the round human lifetime', () => {
    for (const r of REFERENCES) {
      if (r.id !== 'lifetime') expect(r.sources.length, r.id).toBeGreaterThan(0);
      for (const s of r.sources) expect(SOURCES[s]).toBeDefined();
      expect(r.name.fr && r.name.en && r.of.fr && r.of.en, r.id).toBeTruthy();
    }
    expect(REFERENCES.find((r) => r.id === 'lifetime')?.si).toBe(80 * YEAR);
  });

  it('expresses half the speed of light in turns of Earth', () => {
    expect(picture({ aspect: 'speed', si: C / 2 }, 'en')).toEqual(['about 3.7 times around Earth in one second']);
  });
});

describe('proportions of the figures', () => {
  it('keeps the true ratio when both disks can be seen', () => {
    const { radii, toScale } = fitPair(25.4, 1.39, 320, 132, 48);
    expect(toScale).toBe(true);
    expect(radii[0] / radii[1]).toBeCloseTo(25.4 / 1.39, 10);
    expect(2 * (radii[0] + radii[1]) + 48).toBeLessThanOrEqual(320 + 1e-9);
    expect(2 * radii[0]).toBeLessThanOrEqual(132);
  });

  it('admits when the smaller one had to be enlarged', () => {
    const { radii, toScale, trueSmallest } = fitPair(1, 1000, 320, 132, 48);
    expect(toScale).toBe(false);
    expect(trueSmallest).toBeLessThan(0.1);
    expect(radii[0]).toBeGreaterThan(trueSmallest);
  });

  it('is to scale for the three real black holes offered', () => {
    for (const mass of [21.2, 4.3e6, 6.5e9]) {
      const d = diameterOf(mass);
      expect(fitPair(d.si, compare(d)[0]?.reference.si ?? 0, 320, 132, 48).toScale, String(mass)).toBe(true);
    }
  });

  it('fits concentric circles in their square', () => {
    const scale = fitConcentric([1, 1.5, 2.598, 3], 152);
    expect(3 * scale).toBe(76);
  });

  it('refuses sizes that make no sense', () => expect(() => fitPair(0, 1, 100, 100, 10)).toThrow());
});
