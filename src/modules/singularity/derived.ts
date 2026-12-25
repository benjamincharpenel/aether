import { hottestRing, peakBand, THIN_DISK_RANGE, thinDisk } from '@/core/physics/accretion/disk';
import { G_STANDARD } from '@/core/physics/constants';
import { lastStableOrbit } from '@/core/physics/kerrOrbits';
import { mToRs, solarMasses, type LengthM, type Spin } from '@/core/physics/units';
import { appliedEdge, edgeIsHeld } from './diskEdge';
import { circlingLight, gasSpeed, lapseInPlane, surfaceGravity } from './physics/kerr/measures';
import { horizon } from './physics/kerr/metric';
import { hawkingTemperature, lightCrossingTime, schwarzschildRadius, tidalStretch } from './physics/schwarzschild';
import type { PhysicalParams } from './store';

/** Duration of one circular orbit, seen from afar, in units of GM/c^3. */
const turn = (r: LengthM, a: Spin): number => 2 * Math.PI * (r ** 1.5 + a);

/**
 * Dimensional values that follow from the physical parameters. `a` is the rotation that is drawn, as engine.ts gives it, not
 * the one asked for: an engine without rotation must not be described with it.
 */
export function derive(p: PhysicalParams, a: Spin) {
  const rs = schwarzschildRadius(p.mass);
  const unit = lightCrossingTime(p.mass) / 2; // GM/c^3
  const edge = appliedEdge(p, a);
  const limit = lastStableOrbit(a);
  const disk = thinDisk({ mass: solarMasses(p.mass), spin: a, eddington: p.eddington, inner: edge });
  const { temperature } = hottestRing(disk);
  return {
    rs,
    timeUnit: lightCrossingTime(p.mass),
    /** Radii as the coordinate r, in r_s. */
    edge: mToRs(edge) as number,
    limit: mToRs(limit) as number,
    /** The radius chosen by hand is not possible with this rotation. */
    held: edgeIsHeld(p, a),
    horizon: mToRs(horizon(a)) as number,
    /** With the disk first, then against it. */
    circlingLight: circlingLight(a).map(mToRs) as unknown as readonly [number, number],
    innerPeriod: turn(edge, a) * unit,
    iscoPeriod: turn(limit, a) * unit,
    /** Measured on the spot by an observer without angular momentum: at rest when the hole is, carried by space otherwise. */
    innerSpeed: gasSpeed(edge, a),
    /** Frequency received far away from such an observer at the edge, apart from its motion. */
    innerShift: lapseInPlane(edge, a),
    temperature,
    /** Share of the rest mass turned into light, all of it: also what the hole then swallows. */
    efficiency: disk.efficiency,
    luminosity: disk.luminosity,
    ...peakBand(temperature),
    thinDiskValid: p.eddington >= THIN_DISK_RANGE[0] && p.eddington <= THIN_DISK_RANGE[1],
    /** In units of standard gravity. Null with rotation: it then depends on where and how one falls. */
    tide: a === 0 ? tidalStretch(p.mass, 1, 2) / G_STANDARD : null,
    hawking: hawkingTemperature(p.mass) * surfaceGravity(a),
  };
}

export type Derived = ReturnType<typeof derive>;

/** Real objects whose measured mass can be picked. */
export const MASS_PRESETS = [
  { name: 'Cygnus X-1', mass: 21.2, source: 'millerjones2021' },
  { name: 'Sagittarius A*', mass: 4.3e6, source: 'gravity2022' },
  { name: 'M87*', mass: 6.5e9, source: 'eht2019' },
] as const;

/** Rotations worth a look, in order. */
export const NOTABLE_SPINS = [-0.998, -0.9, 0, 0.5, 0.9, 0.998] as const;
