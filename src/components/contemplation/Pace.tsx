import { Slider } from '@/components/ui/Controls';
import { useCopy } from '@/i18n';
import { formatFixed } from '@/i18n/format';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { PACES, useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import css from './contemplation.module.css';

/** Steps of a twentieth, and a small catch at the nominal pace. */
const settle = (pace: number): number => {
  const v = Math.round(pace * 20) / 20;
  return Math.abs(v - 1) < 0.075 ? 1 : v;
};

/** Pace of the contemplative camera, in the settings and in contemplation itself. */
export function Pace({ note = false }: { note?: boolean }) {
  const copy = useCopy().contemplation.pace;
  const { pace, language, set } = useSettings();
  const held = useStage((s) => s.paceHeld);
  const reduced = useReducedMotion();
  const written = `${formatFixed(pace, language, pace * 10 === Math.round(pace * 10) ? (pace === Math.round(pace) ? 0 : 1) : 2)}×`;
  const hint = held ? copy.held : note ? (reduced ? copy.still : copy.note) : undefined;
  return (
    <div className={css.pace}>
      <Slider
        label={copy.label}
        value={pace}
        range={PACES}
        log
        display={written}
        valueNode={
          <button type="button" className={css.nominal} disabled={pace === 1} aria-label={pace === 1 ? written : `${written}, ${copy.reset}`} title={pace === 1 ? undefined : copy.reset} onClick={() => set({ pace: 1 })}>
            {written}
          </button>
        }
        onChange={(value) => set({ pace: settle(value) })}
      />
      <p role="status" className={css.paceNote}>
        {hint}
      </p>
    </div>
  );
}
