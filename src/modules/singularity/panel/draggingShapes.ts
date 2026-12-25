/** Where the diagram of dragged space puts its marks, seen from above the disk, whose gas turns anticlockwise. */
import { lengthM, type Spin } from '@/core/physics/units';
import { draggingRate, REACH } from '../physics/kerr/dragging';

export const HALF = 172;
/** Pixels of the drawing for one GM/c^2: radii are the coordinate r, to scale. */
export const SCALE = (HALF - 8) / REACH;

/** What starts at the top and turns at this rate for a time t. The axes of a drawing turn clockwise. */
export const turned = (rate: number, t: number): string => `rotate(${((-rate * t * 180) / Math.PI).toFixed(2)})`;

/** The marks that were in a straight line at first: where dragging has taken each of them. */
export function lineAt(t: number, a: Spin, from: number): string {
  const points = Array.from({ length: 120 }, (_, i) => {
    const r = from * (REACH / from) ** (i / 119);
    const angle = draggingRate(lengthM(r), a) * t;
    return `${(-r * SCALE * Math.sin(angle)).toFixed(1)} ${(-r * SCALE * Math.cos(angle)).toFixed(1)}`;
  });
  return `M${points.join('L')}`;
}
