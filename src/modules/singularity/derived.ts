import { hottestRing, peakBand, THIN_DISK_RANGE, thinDisk } from '@/core/physics/accretion/disk';
import { G_STANDARD } from '@/core/physics/constants';
import { lengthRs, rsToM, solarMasses, spin } from '@/core/physics/units';
import {
  hawkingTemperature,
  lightCrossingTime,
  orbitalPeriod,
  schwarzschildRadius,
  tidalStretch,
} from './physics/schwarzschild';
import type { PhysicalParams } from './store';

/** Dimensional values that follow from the physical parameters. */
export function derive(p: PhysicalParams) {
  const rs = schwarzschildRadius(p.mass);
  const disk = thinDisk({ mass: solarMasses(p.mass), spin: spin(0), eddington: p.eddington, inner: rsToM(lengthRs(p.innerRadius)) });
  const { temperature } = hottestRing(disk);
  return {
    rs,
    timeUnit: lightCrossingTime(p.mass),
    innerPeriod: orbitalPeriod(p.mass, p.innerRadius),
    temperature,
    /** Share of the rest mass turned into light, all of it: also what the hole then swallows. */
    efficiency: disk.efficiency,
    luminosity: disk.luminosity,
    ...peakBand(temperature),
    thinDiskValid: p.eddington >= THIN_DISK_RANGE[0] && p.eddington <= THIN_DISK_RANGE[1],
    /** In units of standard gravity. */
    tide: tidalStretch(p.mass, 1, 2) / G_STANDARD,
    hawking: hawkingTemperature(p.mass),
  };
}

export type Derived = ReturnType<typeof derive>;

/** Real objects whose measured mass can be picked. */
export const MASS_PRESETS = [
  { name: 'Cygnus X-1', mass: 21.2, source: 'millerjones2021' },
  { name: 'Sagittarius A*', mass: 4.3e6, source: 'gravity2022' },
  { name: 'M87*', mass: 6.5e9, source: 'eht2019' },
] as const;
