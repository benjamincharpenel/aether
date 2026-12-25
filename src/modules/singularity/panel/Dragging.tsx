import { useEffect, useRef, useState } from 'react';
import { MeasureRow } from '@/components/knowledge/Quantity';
import { EvidenceMark } from '@/components/ui/EvidenceMark';
import { Rich } from '@/components/ui/Rich';
import { Slider, Toggle } from '@/components/ui/Controls';
import { orbitalRate } from '@/core/physics/kerrOrbits';
import { lengthM, mToRs } from '@/core/physics/units';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { formatNumber } from '@/i18n/format';
import { formatMeasure, type Measure } from '@/knowledge/measure';
import { useLevel, useSettings } from '@/stores/settings';
import { useSingularityCopy } from '../content';
import { derive } from '../derived';
import { appliedEdge } from '../diskEdge';
import { useActiveSpin } from '../engine';
import { CIRCLES, draggingRate, GAS_CIRCLES, gasRate, innerCircle, REACH } from '../physics/kerr/dragging';
import { horizon } from '../physics/kerr/metric';
import { comparing, useSingularity } from '../store';
import { HALF, lineAt, SCALE, turned } from './draggingShapes';
import css from './dragging.module.css';

/** The line of marks starts straight again after this long, in GM/c^3: 12 seconds at the usual speed of the scene. */
const CYCLE = 120;
/** How long the marks have been carried when nothing may move. */
const STILL = 24;
/** Nearest and farthest circle one can ask about, in r_s. */
const ASKED = [1.1, 5.6] as const;

/** Appears and leaves softly, so that starting again is never a jump. */
const shown = (t: number): number => Math.min(1, t / (0.05 * CYCLE), (CYCLE - t) / (0.09 * CYCLE));

/**
 * Dragging of space, seen from the axis: a diagram, and said to be one. Its marks are observers without angular
 * momentum, not matter. Rates are those of the model, in the time of the scene, with nothing amplified. Moves outside React.
 */
export function Dragging() {
  const copy = useSingularityCopy().dragging;
  const lang = useSettings((s) => s.language);
  const level = useLevel();
  const params = useSingularity();
  const a = useActiveSpin();
  const reduced = useReducedMotion();
  const [gas, setGas] = useState(false);
  const [asked, setAsked] = useState(2.6);
  const root = useRef<SVGGElement>(null);
  /** How long the marks have been carried, and the gas has circled, in GM/c^3. Outlives a change of circle or of rotation. */
  const clock = useRef({ carried: 0, orbit: 0 });
  const edge = appliedEdge(params, a);
  const inner = innerCircle(a);
  const probe = lengthM(2 * asked);

  useEffect(() => {
    const group = root.current;
    if (!group) return;
    const line = group.querySelector<SVGPathElement>('[data-line]');
    const marks = [...group.querySelectorAll<SVGCircleElement>('[data-mark]')];
    const dots = [...group.querySelectorAll<SVGCircleElement>('[data-dots]')];
    const flow = [...group.querySelectorAll<SVGCircleElement>('[data-gas]')];
    const from = Number(marks[0]?.dataset.mark ?? CIRCLES[0]);
    const draw = (t: number, orbit: number, opacity: number): void => {
      line?.setAttribute('d', lineAt(t, a, from));
      for (const m of marks) m.setAttribute('transform', turned(draggingRate(lengthM(Number(m.dataset.mark)), a), t));
      for (const d of dots) d.setAttribute('transform', turned(draggingRate(lengthM(Number(d.dataset.dots)), a), t));
      for (const g of flow) g.setAttribute('transform', turned(orbitalRate(lengthM(Number(g.dataset.gas)), a), orbit));
      group.style.setProperty('--shown', opacity.toFixed(3));
    };
    if (reduced || a === 0) {
      // Without rotation nothing is carried, whatever the time. Gas still circles, unless motion is not wanted.
      draw(a === 0 ? 0 : STILL, STILL, 1);
      if (reduced || !gas) return;
    }
    let [frame, before] = [0, 0];
    const tick = (now: number): void => {
      frame = requestAnimationFrame(tick);
      const { paused, timeRate } = useSingularity.getState();
      const step = before && !paused && !comparing() ? Math.min(0.1, (now - before) / 1000) * timeRate * 2 : 0;
      before = now;
      const c = clock.current;
      c.carried = a === 0 ? 0 : (c.carried + step) % CYCLE;
      c.orbit += step;
      draw(c.carried, c.orbit, a === 0 ? 1 : Math.max(0, shown(c.carried)));
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [a, reduced, gas, inner, edge, asked]);

  const d = derive(params, a);
  const second = d.timeUnit / 2; // GM/c^3
  const rate = draggingRate(probe, a);
  const orbits = gasRate(probe, a, edge);
  const turn = (value: number): Measure => ({ aspect: 'period', si: ((2 * Math.PI) / Math.abs(value)) * second });
  const radius: Measure = { aspect: 'radius', si: asked * d.rs, unit: 'schwarzschildRadius', unitSize: d.rs, decimals: 2 };
  const sense = a === 0 ? copy.none : a > 0 ? copy.along : copy.against;
  const circles = inner ? [inner, ...CIRCLES] : CIRCLES;
  return (
    <div className={css.dragging}>
      <p className={css.kind}>
        <EvidenceMark kind="calculated" />
        {copy.kind}
      </p>
      <figure>
        <svg viewBox={`${-HALF} ${-HALF} ${2 * HALF} ${2 * HALF}`} role="img" aria-label={`${copy.kind}. ${sense} ${a === 0 ? '' : copy.closer}`}>
          <line className={css.start} x1="0" y1={-1 * horizon(a) * SCALE} x2="0" y2={-REACH * SCALE} />
          {circles.map((r) => <circle key={r} className={css.circle} r={r * SCALE} />)}
          {a !== 0 && <circle className={css.limit} r={2 * SCALE} />}
          <circle className={css.hole} r={horizon(a) * SCALE} />
          <g ref={root}>
            {gas && GAS_CIRCLES.filter((r) => r >= edge).map((r) => <circle key={r} data-gas={r} className={css.gas} r={r * SCALE} pathLength={12} />)}
            <g className={css.moving}>
              {circles.map((r) => <circle key={r} data-dots={r} className={css.dots} r={r * SCALE} pathLength={Math.round(6 * r) + 6} />)}
              <path data-line className={css.line} />
              {circles.map((r) => (
                <g key={r}><circle data-mark={r} className={css.mark} cy={-1 * r * SCALE} r="2.6" /></g>
              ))}
              <circle className={css.asked} r={probe * SCALE} />
              <circle data-mark={probe} className={css.askedMark} cy={-1 * probe * SCALE} r="4" />
            </g>
          </g>
        </svg>
        <figcaption>
          <strong>{sense}</strong> {a !== 0 && copy.closer}
        </figcaption>
      </figure>
      <ul className={css.legend}>
        <li data-of="space">{copy.legend.space}</li>
        {gas && <li data-of="gas">{copy.legend.gas}</li>}
        {a !== 0 && <li data-of="limit">{copy.legend.limit}</li>}
      </ul>
      <Slider
        label={copy.distance}
        value={asked}
        range={ASKED}
        log
        display={formatMeasure(radius, lang, level === 'discovery')}
        valueNode={<Rich text={`${formatNumber(asked, lang, 2)} r_s`} />}
        onChange={setAsked}
      />
      <dl>
        <MeasureRow label={copy.turn} entry="frameDragging" {...(a !== 0 && { measure: turn(rate) })} compared={level === 'discovery'}>
          {a === 0 ? copy.never : undefined}
        </MeasureRow>
        {gas && (
          <MeasureRow label={copy.gasTurn} entry="isco" {...(orbits !== null && { measure: turn(orbits) })}>
            {orbits === null ? copy.noGas : undefined}
          </MeasureRow>
        )}
      </dl>
      <Toggle label={copy.gas} hint={copy.gasHint} checked={gas} onChange={setGas} />
      <p className={css.note}><Rich text={copy.notes[level]} /></p>
      {reduced && a !== 0 && <p className={css.note}>{copy.still.replace('{t}', formatNumber(mToRs(lengthM(STILL)), lang, 2))}</p>}
    </div>
  );
}
