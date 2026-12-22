import { MeasureRow } from '@/components/knowledge/Quantity';
import { useStage } from '@/stores/stage';
import { useSingularityCopy } from './content';
import { lapse, schwarzschildRadius, shadowAngularRadius } from './physics/schwarzschild';
import { useSingularity } from './store';

/** Values at the position of the observer, all computed from the model. */
export function Telemetry() {
  const copy = useSingularityCopy().telemetry;
  const { distance, polar } = useStage((s) => s.orbit);
  const rs = schwarzschildRadius(useSingularity((s) => s.mass));
  return (
    <dl>
      <MeasureRow
        label={copy.distance}
        entry="schwarzschildRadius"
        measure={{ aspect: 'distance', si: distance * rs, unit: 'schwarzschildRadius', unitSize: rs, decimals: 1 }}
      />
      <MeasureRow label="" measure={{ aspect: 'distance', si: distance * rs }} />
      <MeasureRow label={copy.inclination} measure={{ aspect: 'angle', si: Math.PI / 2 - polar, decimals: 1 }} />
      <MeasureRow label={copy.shadow} entry="shadow" measure={{ aspect: 'angle', si: 2 * shadowAngularRadius(distance), decimals: 1 }} />
      <MeasureRow label={copy.clock} entry="timeDilation" measure={{ aspect: 'clockRate', si: lapse(distance), decimals: 4 }} />
    </dl>
  );
}
