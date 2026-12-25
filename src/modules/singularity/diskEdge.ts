import { lastStableOrbit } from '@/core/physics/kerrOrbits';
import { lengthRs, rsToM, type LengthM, type Spin } from '@/core/physics/units';

/** Where the visitor wants the disk to start. */
export interface DiskEdge {
  /** The edge follows the last stable orbit, wherever the rotation puts it. */
  edgeFollows: boolean;
  /** Radius chosen by hand, in r_s. Kept as it was asked for, even while the rotation makes it impossible. */
  innerRadius: number;
}

/**
 * Where it does start: never below the last stable orbit, under which no gas circles in this model. The choice comes
 * back by itself as soon as the rotation allows it again.
 */
export function appliedEdge({ edgeFollows, innerRadius }: DiskEdge, a: Spin): LengthM {
  const limit = lastStableOrbit(a);
  return edgeFollows ? limit : (Math.max(rsToM(lengthRs(innerRadius)), limit) as LengthM);
}

/** The visitor asked for a radius that this rotation does not allow. */
export const edgeIsHeld = (edge: DiskEdge, a: Spin): boolean => !edge.edgeFollows && rsToM(lengthRs(edge.innerRadius)) < lastStableOrbit(a) - 1e-9;
