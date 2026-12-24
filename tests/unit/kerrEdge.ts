import type { Observer } from '@/modules/singularity/physics/kerr/observer';
import { shadowEdge, type Located } from '@/modules/singularity/physics/kerr/shadow';

/** The edge of the shadow, where the test expects rounding to leave no doubt about it. */
export function located(o: Observer, angle: number): Located {
  const edge = shadowEdge(o, angle);
  if (edge.status !== 'located') throw new Error(`the edge is undetermined ${o.height.above} M above the horizon: ${edge.skyBetween.join(' to ')}`);
  return edge;
}
