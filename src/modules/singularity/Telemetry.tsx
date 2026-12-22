import { DataRow } from '@/components/ui/Controls';
import { formatAngle, formatFixed, formatLength } from '@/i18n/format';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import { useSingularityCopy } from './content';
import { lapse, schwarzschildRadius, shadowAngularRadius } from './physics/schwarzschild';
import { useSingularity } from './store';

/** Values at the position of the observer, all computed from the model. */
export function Telemetry() {
  const lang = useSettings((s) => s.language);
  const copy = useSingularityCopy().telemetry;
  const { distance, polar } = useStage((s) => s.orbit);
  const mass = useSingularity((s) => s.mass);
  return (
    <dl>
      <DataRow label={copy.distance} value={`${formatFixed(distance, lang, 1)} r_s`} />
      <DataRow label="" value={formatLength(distance * schwarzschildRadius(mass), lang)} />
      <DataRow label={copy.inclination} value={formatAngle(Math.PI / 2 - polar, lang)} />
      <DataRow label={copy.shadow} value={formatAngle(2 * shadowAngularRadius(distance), lang)} />
      <DataRow label={copy.clock} value={`× ${formatFixed(lapse(distance), lang, 4)}`} />
    </dl>
  );
}
