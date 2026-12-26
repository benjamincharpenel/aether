import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, ChevronDown, FlaskConical, Focus, Undo2 } from 'lucide-react';
import { RadiiFigure } from '@/components/knowledge/Figures';
import { Formulas } from '@/components/knowledge/Formula';
import { Passages } from '@/components/knowledge/Passages';
import { MeasureRow } from '@/components/knowledge/Quantity';
import { Button } from '@/components/ui/Button';
import { C, WIEN_B, YEAR } from '@/core/physics/constants';
import { lengthM, lengthRs, rsToM } from '@/core/physics/units';
import { formatNumber } from '@/i18n/format';
import { ATLAS } from '@/knowledge/atlas';
import type { EntryId } from '@/knowledge/atlas/types';
import type { Measure } from '@/knowledge/measure';
import type { Aspect } from '@/knowledge/types';
import { openAtlas } from '@/stores/atlas';
import { useLevel, useSettings } from '@/stores/settings';
import { useSingularityCopy } from '../content';
import { isRotationQuestion, PHENOMENA, ROTATION_QUESTIONS, type PhenomenonId, type RotationQuestion } from '../content/types';
import { derive } from '../derived';
import { showPhenomenon } from '../live';
import { useActiveSpin, useEngineName } from '../engine';
import { CLOCK_AT } from '../labels';
import { staticClock } from '../physics/kerr/measures';
import { draggingRate, horizonRate } from '../physics/kerr/dragging';
import { B_CRITICAL } from '../physics/schwarzschild';
import { EXPERIENCE_SPINS, leaveExperience, startExperience, useExperience } from '../experience';
import { useSingularity } from '../store';
import { useSeen } from '../useSeen';
import { Compare } from './Compare';
import { Dragging } from './Dragging';
import css from './panel.module.css';

interface Row {
  label: string;
  entry?: EntryId;
  measure?: Measure;
  text?: string;
}

/** Values that illustrate a phenomenon, for the current mass and position. */
function LiveValues({ id }: { id: PhenomenonId }) {
  const { live, bands } = useSingularityCopy();
  const level = useLevel();
  const lang = useSettings((s) => s.language);
  const params = useSingularity();
  const seen = useSeen();
  const { spin: a } = seen;
  const d = derive(params, a);
  const still = a === 0;
  const m = (aspect: Aspect, si: number, decimals?: number): Measure => ({ aspect, si, ...(decimals !== undefined && { decimals }) });
  const inRs = (v: number): Measure => ({ aspect: 'radius', si: v * d.rs, unit: 'schwarzschildRadius', unitSize: d.rs, decimals: 2 });
  /** One size at rest; two with rotation, across the axis and along it. */
  const sized = (one: string, two: readonly [string, string], entry: EntryId, aspect: Aspect, width: number, height: number, decimals?: number): Row[] =>
    still ? [{ label: one, entry, measure: m(aspect, width, decimals) }] : [{ label: two[0], entry, measure: m(aspect, width, decimals) }, { label: two[1], entry, measure: m(aspect, height, decimals) }];
  const now = sized(live.shadowNow, live.shadowNowSides, 'apparentSize', 'angle', seen.width, seen.height, 1);
  const horizonRows: Row[] = [
    { label: still ? live.horizon : live.horizonGirth, entry: 'eventHorizon', measure: m('diameter', 2 * d.rs) },
    ...(still ? [] : [{ label: live.horizonRadius, entry: 'eventHorizon' as const, measure: inRs(d.horizon) }]),
  ];
  const circles: Row[] = [
    { label: live.lightWith, entry: 'photonSphere', measure: inRs(d.circlingLight[0]) },
    { label: live.lightAgainst, entry: 'photonSphere', measure: inRs(d.circlingLight[1]) },
  ];
  /** One turn at this rate, in units of GM/c^3, seen from afar. */
  const turn = (label: string, rate: number): Row => (rate === 0 ? { label, entry: 'frameDragging', text: live.never } : { label, entry: 'frameDragging', measure: m('period', ((2 * Math.PI) / Math.abs(rate)) * (d.timeUnit / 2)) });
  const orbitRows: Row[] = [
    { label: live.iscoRadius, entry: 'isco', measure: inRs(d.limit) },
    { label: live.iscoPeriod, measure: m('period', d.iscoPeriod) },
    { label: live.efficiency, entry: 'isco', measure: m('share', d.efficiency) },
  ];
  const rows: Record<PhenomenonId, Row[]> = {
    eventHorizon: horizonRows,
    shadow: [...sized(live.shadowFar, live.shadowFarSides, 'shadow', 'diameter', seen.farWidth * d.rs, seen.farHeight * d.rs), ...horizonRows.slice(0, 1), ...now],
    photonSphere: still ? [{ label: live.photonDiameter, entry: 'photonSphere', measure: m('diameter', 2 * d.circlingLight[0] * d.rs) }] : circles,
    photonRing: now,
    gravitationalLensing: [{ label: live.deflection, entry: 'gravitationalLensing', measure: m('angle', 2 / 10, 1) }],
    accretionDisk: [
      { label: live.peakTemperature, entry: 'accretionDisk', measure: m('temperature', d.temperature) },
      { label: live.peakBand, entry: 'electromagneticSpectrum', text: bands[d.band] },
      ...(level === 'discovery' ? [] : [{ label: live.peakWavelength, entry: 'electromagneticSpectrum' as const, measure: m('wavelength', WIEN_B / d.temperature) }]),
    ],
    relativisticDoppler: [{ label: live.innerSpeed, measure: m('speed', d.innerSpeed * C) }],
    isco: [
      { label: live.iscoDiameter, entry: 'isco', measure: m('diameter', 2 * d.limit * d.rs) },
      { label: live.iscoPeriod, measure: m('period', d.iscoPeriod) },
    ],
    gravitationalRedshift: [{ label: live.shift, entry: 'gravitationalRedshift', measure: m('clockRate', d.innerShift, 3) }],
    timeDilation: [
      { label: live.clock, entry: 'timeDilation', measure: m('clockRate', seen.clock, 4) },
      { label: live.lag, entry: 'timeDilation', measure: m('duration', (1 - seen.clock) * YEAR) },
      { label: live.clockIsco, entry: 'timeDilation', measure: m('clockRate', staticClock(CLOCK_AT, 0, a), 4) },
    ],
    rotatingBlackHole: [
      { label: live.rotation, entry: 'rotatingBlackHole', text: still ? live.none : formatNumber(a, lang, 3) },
      { label: live.horizonRadius, entry: 'eventHorizon', measure: inRs(d.horizon) },
      { label: live.staticLimit, entry: 'ergosphere', measure: inRs(1) },
      { label: live.iscoRadius, entry: 'isco', measure: inRs(d.limit) },
      { label: live.efficiency, entry: 'isco', measure: m('share', d.efficiency) },
    ],
    frameDragging: [turn(live.dragInner, draggingRate(rsToM(lengthRs(d.edge)), a)), turn(live.dragFar, draggingRate(lengthM(20), a)), turn(live.dragHorizon, horizonRate(a))],
    progradeDisk: orbitRows,
    ergosphere: [
      { label: live.staticLimit, entry: 'ergosphere', measure: inRs(1) },
      { label: live.horizonRadius, entry: 'eventHorizon', measure: inRs(d.horizon) },
      { label: live.iscoRadius, entry: 'isco', measure: inRs(d.limit) },
    ],
    shiftedShadow: still ? now : [...now, { label: live.shadowShift, entry: 'apparentSize', measure: m('angle', seen.shift, 1) }],
    retrogradeDisk: orbitRows,
  };
  return (
    <dl className={css.values}>
      {rows[id].map(({ label, entry, measure, text }) => (
        <MeasureRow key={label} label={label} entry={entry} measure={measure} compared>
          {text}
        </MeasureRow>
      ))}
    </dl>
  );
}

/** Radii that are easily confused, drawn to scale. */
function Radii({ id }: { id: PhenomenonId }) {
  const { radii } = useSingularityCopy();
  const lang = useSettings((s) => s.language);
  const a = useActiveSpin();
  const { horizon, circlingLight: [near, far], limit } = derive(useSingularity(), a);
  const still = a === 0;
  // The shadow is a size on the screen: drawn beside places only at rest, where it is a circle too.
  const rings = [
    ['eventHorizon', radii.horizon, horizon],
    ...(still ? [['photonSphere', radii.photonSphere, near], ['shadow', radii.shadow, B_CRITICAL]] : [['photonSphere', radii.lightWith, near], ['photonSphere', radii.lightAgainst, far]]),
    ['isco', radii.isco, limit],
  ] as [PhenomenonId, string, number][];
  if (id !== 'rotatingBlackHole' && !rings.some(([p]) => p === id)) return null;
  return (
    <RadiiFigure
      rings={rings.map(([p, label, radius]) => ({ radius, label: label.replace('{v}', formatNumber(radius, lang, 2)).replace('r_s', 'rₛ'), unseen: p === 'eventHorizon' || p === 'photonSphere', active: p === id }))}
      caption={still ? radii.caption : radii.captionRotating}
    />
  );
}

/** A line never ends inside a word with a hyphen, as in « peut-il » or « passe-t-il ». */
const Unbroken = ({ text }: { text: string }) => text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className={css.unbroken}>{part}</span> : part));

/** The experiment of a question: one gesture there, one gesture back. */
function Experience({ id }: { id: RotationQuestion }) {
  const { experience: copy } = useSingularityCopy();
  const lang = useSettings((s) => s.language);
  const engine = useEngineName();
  const running = useExperience((s) => s.running);
  // An engine without rotation has nothing to show here: the Experiment tab says why.
  if (engine !== 'kerr') return null;
  const spin = EXPERIENCE_SPINS[id];
  const here = running === id;
  return (
    <>
      <div className={css.actions}>
        <Button tone={here ? 'plain' : 'main'} onClick={() => (here ? leaveExperience() : startExperience(id))}>
          {here ? <Undo2 aria-hidden /> : <FlaskConical aria-hidden />}
          {here ? copy.leave : copy.start}
        </Button>
      </div>
      {!here && <p className={css.note}>{copy.does.replace('{v}', `${spin > 0 ? '+' : ''}${formatNumber(spin, lang, 3)}`)}</p>}
      {here && <Compare />}
    </>
  );
}

export function ObserveTab() {
  const copy = useSingularityCopy();
  const lang = useSettings((s) => s.language);
  const level = useLevel();
  const open = useSingularity((s) => s.phenomenon);
  const set = useSingularity((s) => s.set);
  const rotating = useActiveSpin() !== 0;
  const complete = useSingularity((s) => s.lensing && s.doppler && s.redshift);
  const topic = (id: PhenomenonId) => {
    const entry = ATLAS[id];
    const expanded = open === id;
    return (
      <section key={id} className={css.phenomenon} data-open={expanded}>
        <h3>
          <button
            type="button"
            className={css.disclosure}
            aria-expanded={expanded}
            onClick={() => set({ phenomenon: expanded ? null : id })}
          >
            {/* The space separates the two in the name read aloud. */}
            {level === 'discovery' && <span className={css.question}><Unbroken text={copy.questions[id]} /> </span>}
            <span className={css.term} data-alone={level !== 'discovery'}>
              {(rotating ? copy.titleRotating[id] : undefined) ?? entry.title[lang]}
            </span>
            <ChevronDown aria-hidden />
          </button>
        </h3>
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              className={css.content}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.3, 0.7, 0.2, 1] }}
            >
              <div className={css.contentInner}>
                <p className={css.lead}>{entry.short[lang]}</p>
                {/* Before the experiment of a question about rotation, there is nothing to look at yet. */}
                {(rotating || !isRotationQuestion(id)) && (
                  <p className={css.where}>
                    <span>{copy.whereLabel}</span>
                    {(rotating ? copy.whereRotating[id] : undefined) ?? copy.where[id]}
                  </p>
                )}
                {isRotationQuestion(id) ? (
                  <Experience id={id} />
                ) : (
                  <div className={css.actions}>
                    <Button onClick={() => showPhenomenon(id)}>
                      <Focus aria-hidden />
                      {copy.frame}
                    </Button>
                  </div>
                )}
                {id === 'frameDragging' && <Dragging />}
                <Passages items={entry.levels[level]} />
                <Radii id={id} />
                <LiveValues id={id} />
                {id === 'eventHorizon' && rotating && <p className={css.note}>{copy.experiment.horizonNote}</p>}
                <Formulas key={level} {...entry.formulas} />
                <div className={css.actions}>
                  <Button onClick={() => openAtlas(id)}>
                    <BookOpen aria-hidden />
                    {copy.article}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    );
  };
  return (
    <>
      <div role="status">{!complete && <p className={`${css.note} ${css.caution}`}>{copy.effectOff}</p>}</div>
      {PHENOMENA.filter((id) => !isRotationQuestion(id)).map(topic)}
      <div className={css.chapter}>
        <h3>{copy.experience.title}</h3>
        <p>{copy.experience.lead}</p>
      </div>
      {ROTATION_QUESTIONS.map(topic)}
    </>
  );
}
