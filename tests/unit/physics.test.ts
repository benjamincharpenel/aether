import { describe, expect, it } from 'vitest';
import { blackbodyChromaticity, blackbodyRgb, temperatureFromBV } from '@/core/physics/blackbody';
import { C, GM_SUN } from '@/core/physics/constants';
import {
  diskPeakTemperature,
  eddingtonLuminosity,
  PEAK_RADIUS,
  PEAK_SHAPE,
  peakBand,
  temperatureProfile,
} from '@/modules/singularity/physics/disk';
import {
  hawkingTemperature,
  ISCO_EFFICIENCY,
  lapse,
  orbitalOmega,
  orbitalPeriod,
  orbitalSpeed,
  schwarzschildRadius,
  shadowAngularRadius,
  tidalStretch,
} from '@/modules/singularity/physics/schwarzschild';

describe('Schwarzschild relations', () => {
  it('gives 2.95 km per solar mass', () => {
    expect(schwarzschildRadius(1)).toBeCloseTo(2953.25, 1);
  });
  it('puts ISCO matter at half the speed of light', () => {
    expect(orbitalSpeed(3)).toBeCloseTo(0.5, 12);
  });
  it('splits the orbiting clock rate into gravitational and Doppler parts', () => {
    for (const r of [3, 4.7, 12]) {
      const doppler = Math.sqrt(1 - orbitalSpeed(r) ** 2);
      expect(lapse(r) * doppler).toBeCloseTo(Math.sqrt(1 - 1.5 / r), 12);
    }
  });
  it('matches Kepler for the coordinate period', () => {
    const r = 10 * schwarzschildRadius(5);
    expect(orbitalPeriod(5, 10)).toBeCloseTo(2 * Math.PI * Math.sqrt(r ** 3 / (GM_SUN * 5)), 9);
    expect(orbitalOmega(3)).toBeCloseTo(0.13608, 5);
  });
  it('has a shadow filling half the sky at the photon sphere', () => {
    expect(shadowAngularRadius(1.5)).toBeCloseTo(Math.PI / 2, 6);
    expect(shadowAngularRadius(1000)).toBeCloseTo(2.598 / 1000, 5);
  });
  it('predicts the angular size of the M87* shadow measured by the EHT within its uncertainty', () => {
    // 6.5e9 solar masses at 16.8 Mpc; observed ring 42 +/- 3 microarcseconds.
    const distance = 16.8e6 * 3.085677581491367e16;
    const rad = 2 * shadowAngularRadius(distance / schwarzschildRadius(6.5e9));
    const uas = ((rad * 180) / Math.PI) * 3600e6;
    expect(uas).toBeGreaterThan(38);
    expect(uas).toBeLessThan(45);
  });
  it('gives a 6e-8 K Hawking temperature for one solar mass', () => {
    expect(hawkingTemperature(1)).toBeCloseTo(6.17e-8, 9);
  });
  it('has gentler horizon tides for larger masses', () => {
    expect(tidalStretch(10, 1, 2) / tidalStretch(100, 1, 2)).toBeCloseTo(100, 6);
  });
});

describe('thin disk', () => {
  it('peaks at 49/36 of the inner radius with the 0.488 factor', () => {
    expect(PEAK_SHAPE).toBeCloseTo(0.488, 3);
    const at = temperatureProfile(PEAK_RADIUS * 3, 3);
    expect(at).toBeCloseTo(1, 12);
    expect(temperatureProfile(PEAK_RADIUS * 3 * 0.97, 3)).toBeLessThan(at);
    expect(temperatureProfile(PEAK_RADIUS * 3 * 1.03, 3)).toBeLessThan(at);
  });
  it('has 5.7 % efficiency and a 1.26e31 W Eddington luminosity per solar mass', () => {
    expect(ISCO_EFFICIENCY).toBeCloseTo(0.0572, 4);
    expect(eddingtonLuminosity(1) / 1e31).toBeCloseTo(1.257, 2);
  });
  it('scales as (L/M)^(1/4) at fixed Eddington ratio', () => {
    const ratio = diskPeakTemperature(10, 0.1, 3) / diskPeakTemperature(1e5, 0.1, 3);
    expect(ratio).toBeCloseTo(10, 6);
    expect(peakBand(diskPeakTemperature(10, 0.1, 3)).band).toBe('xray');
    expect(peakBand(diskPeakTemperature(1e8, 0.1, 3)).band).toBe('ultraviolet');
  });
});

describe('blackbody colour', () => {
  // Points of the Planckian locus, CIE 1931.
  it.each([
    [2856, 0.4476, 0.4074], // CIE standard illuminant A
    [6500, 0.3135, 0.3237],
    [10000, 0.2807, 0.2884],
  ])('%d K falls on the Planckian locus', (T, x, y) => {
    const [cx, cy] = blackbodyChromaticity(T);
    expect(Math.abs(cx - x)).toBeLessThan(0.005);
    expect(Math.abs(cy - y)).toBeLessThan(0.005);
  });
  it('goes from red to blue', () => {
    const cool = blackbodyRgb(3000);
    const hot = blackbodyRgb(20000);
    expect(cool[0]).toBe(1);
    expect(cool[2]).toBeLessThan(0.3);
    expect(hot[2]).toBe(1);
  });
  it('recovers the solar temperature from its B-V index', () => {
    expect(Math.abs(temperatureFromBV(0.65) - 5772)).toBeLessThan(120);
  });
  it('uses the exact speed of light', () => expect(C).toBe(299792458));
});
