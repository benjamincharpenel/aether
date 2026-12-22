import { LocateFixed, Minus, Orbit, Plus } from 'lucide-react';
import { IconButton } from '@/components/ui/Controls';
import { Rich } from '@/components/ui/Rich';
import { rig } from '@/core/camera/OrbitRig';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useCopy } from '@/i18n';
import { formatFixed } from '@/i18n/format';
import { useModules } from '@/stores/modules';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import css from './shell.module.css';

const STEPS = 1000;

/** Logarithmic ruler: the position of the camera, to scale, between the centre and the far view. */
function DistanceRuler() {
  const copy = useCopy();
  const lang = useSettings((s) => s.language);
  const bundle = useModules((s) => s.load.bundle);
  const distance = useStage((s) => s.orbit.distance);
  if (!bundle) return null;
  const { minDistance: min, maxDistance: max } = bundle.camera;
  const span = Math.log(max / min);
  const at = (d: number): number => Math.min(1, Math.max(0, Math.log(d / min) / span));
  return (
    <div className={css.ruler}>
      <input
        type="range"
        min={0}
        max={STEPS}
        value={Math.round(at(distance) * STEPS)}
        aria-label={copy.camera.distance}
        aria-valuetext={`${formatFixed(distance, lang, 1)} ${bundle.unit.replace('_', '')}`}
        onChange={(e) => rig.setDistance(min * Math.exp((Number(e.target.value) / STEPS) * span))}
      />
      <div className={css.scale} aria-hidden>
        <span className={css.cursor} style={{ left: `${at(distance) * 100}%` }} />
        {bundle.marks.map((d) => (
          <span key={d} className={css.mark} style={{ left: `${at(d) * 100}%` }}>
            {d === bundle.marks[0] ? <Rich text={`${d} ${bundle.unit}`} /> : d}
          </span>
        ))}
      </div>
    </div>
  );
}

export function CameraDock() {
  const copy = useCopy().camera;
  const observing = useStage((s) => s.cameraMode === 'observe');
  const bundle = useModules((s) => s.load.bundle);
  const reduced = useReducedMotion();
  return (
    <div className={css.dock} role="group" aria-label={copy.group}>
      <IconButton
        label={observing ? copy.stopObserve : copy.observe}
        pressed={observing}
        onClick={() => rig.setObserving(!observing)}
      >
        <Orbit />
      </IconButton>
      {bundle && <bundle.DockControls />}
      <IconButton label={copy.closer} onClick={() => rig.zoom(1 / 1.35)}>
        <Plus />
      </IconButton>
      <DistanceRuler />
      <IconButton label={copy.farther} onClick={() => rig.zoom(1.35)}>
        <Minus />
      </IconButton>
      <IconButton label={copy.reset} onClick={() => rig.reset(reduced ? 0 : undefined)}>
        <LocateFixed />
      </IconButton>
    </div>
  );
}
