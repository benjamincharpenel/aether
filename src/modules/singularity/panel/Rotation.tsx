import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { Explain } from '@/components/knowledge/Explain';
import { IconButton, Slider } from '@/components/ui/Controls';
import { MAX_SPIN } from '@/core/physics/units';
import { formatNumber } from '@/i18n/format';
import { useLevel, useSettings } from '@/stores/settings';
import { useSingularityCopy } from '../content';
import { NOTABLE_SPINS } from '../derived';
import { useEngine, useEngineName } from '../engine';
import { useSingularity } from '../store';
import { Compare } from './Compare';
import css from './panel.module.css';

/** So close to zero, the hand meant zero. */
const NEAR_REST = 0.012;
const keep = (value: number): number => (Math.abs(value) < NEAR_REST ? 0 : Math.max(-MAX_SPIN, Math.min(MAX_SPIN, Math.round(value * 1000) / 1000)));

/** Name of a rotation, whatever its exact value: what a beginner reads before the number. */
function nameOf(value: number): 'against' | 'againstFast' | 'rest' | 'slow' | 'fast' | 'extreme' {
  if (value === 0) return 'rest';
  if (value < 0) return value <= -0.7 ? 'againstFast' : 'against';
  return value >= 0.97 ? 'extreme' : value >= 0.7 ? 'fast' : 'slow';
}

/** Rotation of the black hole: a slider, the rotations worth a look one step away, and the way back to rest. */
export function Rotation() {
  const { experiment } = useSingularityCopy();
  const { rotation: copy } = experiment;
  const lang = useSettings((s) => s.language);
  const level = useLevel();
  const value = useSingularity((s) => s.spin);
  const set = useSingularity((s) => s.set);
  const engine = useEngineName();
  const status = useEngine((s) => s.status);
  const { label, hint } = experiment.controls.spin;

  if (engine === 'schwarzschild') {
    // No slider that would move nothing. What was chosen is kept for the day it can be drawn.
    return (
      <div className={css.rotation}>
        <p className={css.rotationName}>
          <Explain entry="rotatingBlackHole">{label}</Explain>
        </p>
        <p role="status" className={css.note}>{copy.unavailable[status === 'ready' ? 'chosen' : status]}</p>
      </div>
    );
  }
  const before = NOTABLE_SPINS.findLast((s) => s < value);
  const after = NOTABLE_SPINS.find((s) => s > value);
  const number = value > 0 ? `+${formatNumber(value, lang, 3)}` : formatNumber(value, lang, 3);
  return (
    <div className={css.rotation}>
      <Slider
        label={label}
        labelNode={<Explain entry="rotatingBlackHole">{label}</Explain>}
        hint={hint}
        value={value}
        range={[-MAX_SPIN, MAX_SPIN]}
        display={`${number}, ${copy.names[nameOf(value)]}`}
        valueNode={<span className={css.spin}>{number}</span>}
        onChange={(v) => set({ spin: keep(v) })}
      />
      <div className={css.notable} role="group" aria-label={copy.notable}>
        <IconButton label={copy.previous} disabled={before === undefined} onClick={() => before !== undefined && set({ spin: before })}>
          <ChevronLeft aria-hidden />
        </IconButton>
        <p role="status">{copy.names[nameOf(value)]}</p>
        <IconButton label={copy.next} tip="below-end" disabled={after === undefined} onClick={() => after !== undefined && set({ spin: after })}>
          <ChevronRight aria-hidden />
        </IconButton>
        <IconButton label={copy.rest} tip="below-end" disabled={value === 0} onClick={() => set({ spin: 0 })}>
          <RotateCcw aria-hidden />
        </IconButton>
      </div>
      <Compare />
      <p className={css.note}>{copy.notes[level]}</p>
    </div>
  );
}
