import { MeasureRow } from '@/components/knowledge/Quantity';
import { formatNumber } from '@/i18n/format';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import { useSingularityCopy } from './content';
import { schwarzschildRadius } from './physics/schwarzschild';
import { useSingularity } from './store';
import { useSeen } from './useSeen';

/** Values at the position of the observer, all computed from the model that is drawn. */
export function Telemetry() {
  const copy = useSingularityCopy().telemetry;
  const lang = useSettings((s) => s.language);
  const { distance, polar } = useStage((s) => s.orbit);
  const rs = schwarzschildRadius(useSingularity((s) => s.mass));
  const seen = useSeen();
  const angle = (si: number) => ({ aspect: 'angle', si, decimals: 1 }) as const;
  return (
    <dl>
      <MeasureRow
        label={copy.distance}
        entry="schwarzschildRadius"
        measure={{ aspect: 'distance', si: distance * rs, unit: 'schwarzschildRadius', unitSize: rs, decimals: 1 }}
      />
      <MeasureRow label="" measure={{ aspect: 'distance', si: distance * rs }} />
      <MeasureRow label={copy.inclination} measure={angle(Math.PI / 2 - polar)} />
      {seen.spin === 0 ? (
        <MeasureRow label={copy.shadow} entry="shadow" measure={angle(seen.width)} />
      ) : (
        // A shadow that is no circle has no diameter.
        <>
          <MeasureRow label={copy.rotation} entry="rotatingBlackHole">{formatNumber(seen.spin, lang, 3)}</MeasureRow>
          <MeasureRow label={copy.shadowWidth} entry="shadow" measure={angle(seen.width)} />
          <MeasureRow label={copy.shadowHeight} entry="shadow" measure={angle(seen.height)} />
        </>
      )}
      <MeasureRow label={copy.clock} entry="timeDilation" measure={{ aspect: 'clockRate', si: seen.clock, decimals: 4 }} />
    </dl>
  );
}
