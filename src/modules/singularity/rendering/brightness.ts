/**
 * Three ways of showing a disk whose brightness changes ten thousandfold with the rotation. All three start from the
 * same computed light; none of them reaches the light paths, the shifts or the flux themselves. To be compared by the
 * founder: docs/singularity-ii/KERR_D2.md.
 */
import type { LengthM } from '@/core/physics/units';
import { diskTable, readTable, type DiskTable } from './diskTable';

/**
 * - `fixed`: the exposure of the hole at rest, whatever the rotation. The scientific reference.
 * - `camera`: opens and closes like a camera, from the light received. Sky included.
 * - `aether`: compresses the contrast between the rings of the disk. An interpretation.
 */
export const BRIGHTNESS = ['fixed', 'camera', 'aether'] as const;
export type Brightness = (typeof BRIGHTNESS)[number];

/** What the diagnostic access asks for, besides the spin. */
export interface KerrLook {
  brightness: Brightness;
  /** Paints how far the picture can be trusted, instead of the hole. */
  doubt: boolean;
}

/** Mean luminance of the picture for which the camera changes nothing: rotation zero, front view, 23 r_s. */
export const USUAL_LIGHT = 0.13;
/** Share of the difference that is made up for: 1 would make every view equally bright. */
const FOLLOWS = 0.7;
/** In stops: a doubling of the light each. */
export const STOPS = [-2, 4] as const;

/** Stops of the camera for a mean luminance. */
export function stopsFor(mean: number): number {
  if (!Number.isFinite(mean)) return 0;
  const asked = FOLLOWS * Math.log2(USUAL_LIGHT / Math.max(mean, 1e-6));
  return Math.min(STOPS[1], Math.max(STOPS[0], asked));
}

/** Where rotations are compared, in GM/c^2: 10 r_s, in the middle of the disk on screen. */
export const COMPARED_AT = 20 as LengthM;
let rest: number | null = null;

/**
 * Exponent put on the flux of the disk, 1 for none. The full compression would give the ring at 10 r_s the same
 * brightness at every rotation, and every hole the same disk; its square root goes half of the way, in logarithm. Never
 * more contrast than computed: the exponent stops at 1, which it is at rest and for every rotation against the disk.
 */
export function compressionFor(table: DiskTable): number {
  rest ??= Math.log(readTable(diskTable(0 as DiskTable['spin']), COMPARED_AT));
  const here = Math.log(readTable(table, COMPARED_AT));
  // A disk pushed beyond that ring by its setting: nothing to compare.
  return Number.isFinite(here) && here < rest ? Math.sqrt(rest / here) : 1;
}
