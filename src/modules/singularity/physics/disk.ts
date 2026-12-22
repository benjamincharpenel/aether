/**
 * Geometrically thin, optically thick accretion disk: Shakura & Sunyaev (1973) temperature
 * profile with zero torque at the inner edge.
 */
import { C, GM_SUN, M_PROTON, SIGMA_SB, SIGMA_T, WIEN_B } from '@/core/physics/constants';
import { ISCO_EFFICIENCY, schwarzschildRadius } from './schwarzschild';

/** Radius of the temperature maximum, in units of the inner radius. */
export const PEAK_RADIUS = 49 / 36;

const shape = (x: number): number => x ** -0.75 * (1 - Math.sqrt(1 / x)) ** 0.25;
/** Maximum of the unnormalised profile, about 0.488. */
export const PEAK_SHAPE = shape(PEAK_RADIUS);

/** T(r) / T_max, with r and rIn in the same unit. */
export const temperatureProfile = (r: number, rIn: number): number =>
  r <= rIn ? 0 : shape(r / rIn) / PEAK_SHAPE;

/** Eddington luminosity in watts for ionised hydrogen. */
export const eddingtonLuminosity = (mass: number): number =>
  (4 * Math.PI * GM_SUN * mass * M_PROTON * C) / SIGMA_T;

/**
 * Maximum effective temperature of the disk in kelvin.
 * @param mass solar masses
 * @param eddingtonRatio luminosity over Eddington luminosity
 * @param rIn inner radius in units of r_s
 */
export function diskPeakTemperature(mass: number, eddingtonRatio: number, rIn: number): number {
  const mdot = (eddingtonRatio * eddingtonLuminosity(mass)) / (ISCO_EFFICIENCY * C ** 2);
  const r = rIn * schwarzschildRadius(mass);
  return PEAK_SHAPE * ((3 * GM_SUN * mass * mdot) / (8 * Math.PI * SIGMA_SB * r ** 3)) ** 0.25;
}

export type SpectralBand = 'infrared' | 'visible' | 'ultraviolet' | 'xray';

/** Band holding the peak of B_lambda (Wien). */
export function peakBand(T: number): { wavelength: number; band: SpectralBand } {
  const wavelength = WIEN_B / T;
  const nm = wavelength * 1e9;
  const band = nm < 10 ? 'xray' : nm < 380 ? 'ultraviolet' : nm < 780 ? 'visible' : 'infrared';
  return { wavelength, band };
}

/** Range of Eddington ratios where the thin-disk model is usually considered applicable. */
export const THIN_DISK_RANGE = [0.01, 0.3] as const;
