/**
 * The disk of Page & Thorne in SI units, for a mass, a spin and a brightness.
 *
 * Six quantities that are easily taken for one another:
 *   flux          W/m^2 leaving ONE face, measured by the gas, per unit of ITS time
 *   luminosity    W far away: both faces, each ring weighted by the energy its light keeps once far away
 *   efficiency    luminosity / (Mdot c^2) = 1 - E(r_in): light that the hole swallows is still COUNTED
 *   temperature   (flux / sigma)^(1/4), effective, in the frame of the gas
 *   what reaches infinity: luminosity less the light swallowed: 0.4 % less without rotation, 5 % at 0.998
 *   the colour shown on screen: an artistic setting, which lives elsewhere and does not come from here
 */
import { C, GM_SUN, M_PROTON, SIGMA_SB, SIGMA_T, WIEN_B } from '../constants';
import { bindingEfficiency } from '../kerrOrbits';
import { gravitationalRadius, type Kelvins, type KilogramsPerSecond, type LengthM, type SolarMasses, type Spin, type Watts, type WattsPerSquareMetre } from '../units';
import { brightestRing, fluxShape, innerEdge } from './pageThorne';

/** Range of Eddington ratios where the thin-disk model is usually considered applicable. */
export const THIN_DISK_RANGE = [0.01, 0.3] as const;

/** Eddington luminosity in watts for ionised hydrogen. Mass in solar masses. */
export const eddingtonLuminosity = (mass: number): number => (4 * Math.PI * GM_SUN * mass * M_PROTON * C) / SIGMA_T;

export interface DiskSettings {
  mass: SolarMasses;
  spin: Spin;
  /** Luminosity over that of Eddington, as defined above: before any capture. */
  eddington: number;
  /** Inner edge. The last stable orbit when absent; never nearer. */
  inner?: LengthM;
}

export interface ThinDisk {
  readonly mass: SolarMasses;
  readonly spin: Spin;
  readonly inner: LengthM;
  readonly efficiency: number;
  readonly luminosity: Watts;
  readonly accretionRate: KilogramsPerSecond;
  /** Mdot c^2 / (GM/c^2)^2, which turns `fluxShape` into W/m^2. */
  readonly fluxUnit: WattsPerSquareMetre;
}

export function thinDisk({ mass, spin, eddington, inner: asked }: DiskSettings): ThinDisk {
  if (!Number.isFinite(eddington) || eddington <= 0) throw new RangeError(`not a luminosity: ${eddington}`);
  const inner = innerEdge(spin, asked);
  const efficiency = bindingEfficiency(inner, spin);
  const luminosity = eddington * eddingtonLuminosity(mass);
  const accretionRate = luminosity / (efficiency * C ** 2);
  const fluxUnit = (accretionRate * C ** 2) / gravitationalRadius(mass) ** 2;
  return { mass, spin, inner, efficiency, luminosity: luminosity as Watts, accretionRate: accretionRate as KilogramsPerSecond, fluxUnit: fluxUnit as WattsPerSquareMetre };
}

/** Energy leaving one face, in the frame of the gas. */
export const fluxAt = (disk: ThinDisk, r: LengthM): WattsPerSquareMetre => (disk.fluxUnit * fluxShape(r, disk.inner, disk.spin)) as WattsPerSquareMetre;

/** Temperature of the black body that would give the same flux. No hardening of the spectrum. */
export const effectiveTemperature = (flux: WattsPerSquareMetre): Kelvins => (flux / SIGMA_SB) ** 0.25 as Kelvins;

export function hottestRing(disk: ThinDisk): { r: LengthM; temperature: Kelvins } {
  const { r, shape } = brightestRing(disk.inner, disk.spin);
  return { r, temperature: effectiveTemperature((disk.fluxUnit * shape) as WattsPerSquareMetre) };
}

export type SpectralBand = 'infrared' | 'visible' | 'ultraviolet' | 'xray';

/** Band holding the peak of B_lambda (Wien). */
export function peakBand(T: number): { wavelength: number; band: SpectralBand } {
  const wavelength = WIEN_B / T;
  const nm = wavelength * 1e9;
  const band = nm < 10 ? 'xray' : nm < 380 ? 'ultraviolet' : nm < 780 ? 'visible' : 'infrared';
  return { wavelength, band };
}
