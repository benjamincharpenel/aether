/**
 * The disk of AETHER up to version 0.2.4: Shakura & Sunyaev (1973), Newtonian, with a fixed efficiency. The application
 * no longer uses it. Kept to measure gap E-17, and for the pictures before and after in research/accretion.
 */
import { eddingtonLuminosity } from '@/core/physics/accretion/disk';
import { C, GM_SUN, SIGMA_SB } from '@/core/physics/constants';

/** Energy released per unit rest mass down to the last stable orbit, used whatever the inner edge. */
export const ISCO_EFFICIENCY = 1 - Math.sqrt(8 / 9);

/** Radius of the temperature maximum, in units of the inner radius. */
export const PEAK_RADIUS = 49 / 36;

const shape = (x: number): number => x ** -0.75 * (1 - Math.sqrt(1 / x)) ** 0.25;
/** Maximum of the unnormalised profile, about 0.488. */
export const PEAK_SHAPE = shape(PEAK_RADIUS);

/** T(r) / T_max, with r and rIn in the same unit. */
export const temperatureProfile = (r: number, rIn: number): number => (r <= rIn ? 0 : shape(r / rIn) / PEAK_SHAPE);

/** Maximum temperature in kelvin. Mass in solar masses, inner radius in units of r_s. */
export function diskPeakTemperature(mass: number, eddingtonRatio: number, rIn: number): number {
  const mdot = (eddingtonRatio * eddingtonLuminosity(mass)) / (ISCO_EFFICIENCY * C ** 2);
  const r = (rIn * 2 * GM_SUN * mass) / C ** 2;
  return PEAK_SHAPE * ((3 * GM_SUN * mass * mdot) / (8 * Math.PI * SIGMA_SB * r ** 3)) ** 0.25;
}
