import { G, GM_SUN } from '@/core/physics/constants';
import { PHENOMENA, type PhenomenonId } from './content/types';
import type { EntryId } from '@/knowledge/atlas/types';
import type { LiveValues } from '@/knowledge/formulas';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';
import { rig } from '@/core/camera/OrbitRig';
import { useStage } from '@/stores/stage';
import { schwarzschildRadius } from './physics/schwarzschild';
import { useSingularity } from './store';
import { VIEWPOINTS } from './viewpoints';

let last: LiveValues = { M: 0, r: 0, rin: 0, lambda: 0 };

/** Parameters of the scene in SI, for the formulas. The same object while nothing changes. */
function get(): LiveValues {
  const { mass, innerRadius, eddington } = useSingularity.getState();
  const rs = schwarzschildRadius(mass);
  const next: LiveValues = {
    M: (mass * GM_SUN) / G,
    r: useStage.getState().orbit.distance * rs,
    rin: innerRadius * rs,
    lambda: eddington,
  };
  if (next.M !== last.M || next.r !== last.r || next.rin !== last.rin || next.lambda !== last.lambda) last = next;
  return last;
}

function subscribe(notify: () => void): () => void {
  const stop = [useSingularity.subscribe(notify), useStage.subscribe(notify)];
  return () => stop.forEach((unsubscribe) => unsubscribe());
}

export const live = { get, subscribe };

/** Goes where a phenomenon shows best and marks it on the image. */
export function showPhenomenon(id: PhenomenonId): void {
  useSingularity.setState({ phenomenon: id });
  rig.flyTo(VIEWPOINTS[id], { duration: prefersReducedMotion() ? 0 : 3.4 });
}

const isPhenomenon = (id: EntryId): id is PhenomenonId => (PHENOMENA as readonly EntryId[]).includes(id);

export const locate = (entry: EntryId): (() => void) | null => (isPhenomenon(entry) ? () => showPhenomenon(entry) : null);
