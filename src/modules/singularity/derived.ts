import { G_STANDARD } from '@/core/physics/constants';
import { diskPeakTemperature, peakBand, THIN_DISK_RANGE } from './physics/disk';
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
  const temperature = diskPeakTemperature(p.mass, p.eddington, p.innerRadius);
  return {
    rs,
    timeUnit: lightCrossingTime(p.mass),
    innerPeriod: orbitalPeriod(p.mass, p.innerRadius),
    temperature,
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
