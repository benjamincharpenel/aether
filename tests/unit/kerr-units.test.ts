import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  gravitationalRadius, gravitationalTime, lengthM, lengthRs, MAX_SPIN, metres, metresToM, mToMetres, mToRs, rateM, rateMToRs, rateRsToM, rsToM,
  solarMasses, spin, timeM, timeMToRs, timeMToSeconds, timeRs, timeRsToM, type LengthM, type LengthRs, type RateRs,
} from '@/modules/singularity/physics/units';
import { horizon, staticLimit } from '@/modules/singularity/physics/kerr/metric';
import { lastStableOrbit, orbitalRate, photonOrbit } from '@/modules/singularity/physics/kerr/orbits';
import {
  B_CRITICAL, lightCrossingTime, orbitalOmega, orbitalPeriod, R_ISCO, R_PHOTON_SPHERE, schwarzschildRadius,
} from '@/modules/singularity/physics/schwarzschild';

describe('units of the rotating black hole', () => {
  it('gives the places of a black hole without rotation in both units, against the present engine', () => {
    const still = spin(0);
    expect(mToRs(horizon(still))).toBe(1);
    expect(mToRs(staticLimit(still, 0.3))).toBe(1);
    expect(mToRs(photonOrbit(still))).toBeCloseTo(R_PHOTON_SPHERE, 14);
    expect(mToRs(lastStableOrbit(still))).toBeCloseTo(R_ISCO, 14);
    expect(mToRs(lengthM(Math.sqrt(27)))).toBeCloseTo(B_CRITICAL, 14);
  });

  it('turns rates the other way round from times: orbits last as long in both units', () => {
    for (const r of [3, 4.7, 15, 60]) {
      expect(rateMToRs(orbitalRate(rsToM(lengthRs(r)), spin(0)))).toBeCloseTo(orbitalOmega(r), 14);
    }
    const mass = solarMasses(21.2);
    const period = timeM((2 * Math.PI) / orbitalRate(lengthM(6), spin(0)));
    expect(timeMToSeconds(period, mass) / orbitalPeriod(21.2, 3)).toBeCloseTo(1, 12);
    // Rate times time has no unit: the same number whatever the unit.
    const [t, w] = [timeM(12.5), rateM(0.04)];
    expect(rateMToRs(w) * timeMToRs(t)).toBe(w * t);
  });

  it('measures the Sun: 1476.6 m and 4.93 microseconds', () => {
    const sun = solarMasses(1);
    expect(gravitationalRadius(sun)).toBeCloseTo(1476.625, 2);
    expect(gravitationalTime(sun) * 1e6).toBeCloseTo(4.9255, 3);
    expect(mToMetres(lengthM(2), sun)).toBeCloseTo(schwarzschildRadius(1), 9);
    expect(timeMToSeconds(timeRsToM(timeRs(1)), sun) / lightCrossingTime(1)).toBeCloseTo(1, 14);
  });

  it('comes back exactly, however many times and however large or small', () => {
    for (const x of [0, 1e-300, 4.9e-324 * 8, 1e-9, 1 / 3, 3, 1e9, 1e300]) {
      let r: LengthRs = lengthRs(x);
      for (let i = 0; i < 1000; i++) r = mToRs(rsToM(r));
      expect(r).toBe(x);
      expect(rateMToRs(rateRsToM(x as RateRs))).toBe(x);
      expect(timeMToRs(timeRsToM(timeRs(-x)))).toBe(-x);
    }
    for (const m of [3, 4.3e6, 6.5e9]) expect(metresToM(mToMetres(lengthM(7.25), solarMasses(m)), solarMasses(m))).toBeCloseTo(7.25, 13);
  });

  it('refuses what is not a quantity', () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
      for (const make of [lengthM, lengthRs, metres, timeM, timeRs, rateM, solarMasses, spin]) expect(() => make(bad)).toThrow(RangeError);
    }
    expect(() => lengthM(-1)).toThrow(RangeError);
    expect(() => lengthRs(-1e-12)).toThrow(RangeError);
    expect(() => solarMasses(0)).toThrow(RangeError);
    expect(() => spin(0.9981)).toThrow(RangeError);
    expect(() => spin(-1)).toThrow(RangeError);
    expect(spin(-MAX_SPIN)).toBe(-0.998);
  });

  it('keeps units apart in the types', () => {
    expectTypeOf<LengthM>().not.toExtend<LengthRs>();
    expectTypeOf<number>().not.toExtend<LengthM>();
    // @ts-expect-error a length in Schwarzschild radii where GM/c^2 is expected
    void mToRs(lengthRs(3));
    // @ts-expect-error a bare number where a unit is expected
    void mToRs(6);
    // Adding the two is allowed by TypeScript, but the sum has lost its unit and is refused.
    const sum = lengthM(1) + lengthRs(1);
    // @ts-expect-error a bare number again
    void mToRs(sum);
    expect(sum).toBe(2);
  });

  it('survives single precision, as the shader will hold it', () => {
    for (const r of [2, 8, 23, 60, 250]) expect(Math.fround(rsToM(lengthRs(r)))).toBe(rsToM(lengthRs(Math.fround(r))));
  });
});
