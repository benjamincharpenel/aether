import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, ChevronDown, Focus } from 'lucide-react';
import { RadiiFigure } from '@/components/knowledge/Figures';
import { Formulas } from '@/components/knowledge/Formula';
import { Passages } from '@/components/knowledge/Passages';
import { MeasureRow } from '@/components/knowledge/Quantity';
import { Button } from '@/components/ui/Button';
import { C, WIEN_B, YEAR } from '@/core/physics/constants';
import { ATLAS } from '@/knowledge/atlas';
import type { EntryId } from '@/knowledge/atlas/types';
import type { Measure } from '@/knowledge/measure';
import type { Aspect } from '@/knowledge/types';
import { openAtlas } from '@/stores/atlas';
import { useLevel, useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import { useSingularityCopy } from '../content';
import { PHENOMENA, type PhenomenonId } from '../content/types';
import { derive } from '../derived';
import { showPhenomenon } from '../live';
import {
  B_CRITICAL,
  lapse,
  orbitalPeriod,
  orbitalSpeed,
  R_ISCO,
  R_PHOTON_SPHERE,
  shadowAngularRadius,
} from '../physics/schwarzschild';
import { useSingularity } from '../store';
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
  const distance = useStage((s) => s.orbit.distance);
  const params = useSingularity();
  const d = derive(params);
  const m = (aspect: Aspect, si: number, decimals?: number): Measure => ({ aspect, si, ...(decimals !== undefined && { decimals }) });

  const horizon: Row = { label: live.horizon, entry: 'eventHorizon', measure: m('diameter', 2 * d.rs) };
  const rows: Record<PhenomenonId, Row[]> = {
    eventHorizon: [horizon],
    shadow: [
      { label: live.shadowFar, entry: 'shadow', measure: m('diameter', 2 * B_CRITICAL * d.rs) },
      horizon,
      { label: live.shadowNow, entry: 'apparentSize', measure: m('angle', 2 * shadowAngularRadius(distance), 1) },
    ],
    photonSphere: [{ label: live.photonDiameter, entry: 'photonSphere', measure: m('diameter', 2 * R_PHOTON_SPHERE * d.rs) }],
    photonRing: [{ label: live.shadowNow, entry: 'apparentSize', measure: m('angle', 2 * shadowAngularRadius(distance), 1) }],
    gravitationalLensing: [{ label: live.deflection, entry: 'gravitationalLensing', measure: m('angle', 2 / 10, 1) }],
    accretionDisk: [
      { label: live.peakTemperature, entry: 'accretionDisk', measure: m('temperature', d.temperature) },
      { label: live.peakBand, entry: 'electromagneticSpectrum', text: bands[d.band] },
      ...(level === 'discovery' ? [] : [{ label: live.peakWavelength, entry: 'electromagneticSpectrum' as const, measure: m('wavelength', WIEN_B / d.temperature) }]),
    ],
    relativisticDoppler: [{ label: live.innerSpeed, measure: m('speed', orbitalSpeed(params.innerRadius) * C) }],
    isco: [
      { label: live.iscoDiameter, entry: 'isco', measure: m('diameter', 2 * R_ISCO * d.rs) },
      { label: live.iscoPeriod, measure: m('period', orbitalPeriod(params.mass, R_ISCO)) },
    ],
    gravitationalRedshift: [{ label: live.shift, entry: 'gravitationalRedshift', measure: m('clockRate', lapse(params.innerRadius), 3) }],
    timeDilation: [
      { label: live.clock, entry: 'timeDilation', measure: m('clockRate', lapse(distance), 4) },
      { label: live.lag, entry: 'timeDilation', measure: m('duration', (1 - lapse(distance)) * YEAR) },
      { label: live.clockIsco, entry: 'timeDilation', measure: m('clockRate', lapse(R_ISCO), 4) },
    ],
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

/** Three radii that are easily confused, drawn to scale with the last stable orbit. */
const RADII = [
  ['eventHorizon', 'horizon', 1],
  ['photonSphere', 'photonSphere', R_PHOTON_SPHERE],
  ['shadow', 'shadow', B_CRITICAL],
  ['isco', 'isco', R_ISCO],
] as const;

function Radii({ id }: { id: PhenomenonId }) {
  const { radii } = useSingularityCopy();
  if (!RADII.some(([p]) => p === id)) return null;
  const clean = (text: string): string => text.replace('r_s', 'rₛ');
  return (
    <RadiiFigure
      rings={RADII.map(([p, label, radius]) => ({ radius, label: clean(radii[label]), unseen: p === 'eventHorizon' || p === 'photonSphere', active: p === id }))}
      caption={radii.caption}
    />
  );
}

export function ObserveTab() {
  const copy = useSingularityCopy();
  const lang = useSettings((s) => s.language);
  const level = useLevel();
  const open = useSingularity((s) => s.phenomenon);
  const set = useSingularity((s) => s.set);
  return PHENOMENA.map((id) => {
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
            {level === 'discovery' && <span className={css.question}>{copy.questions[id]} </span>}
            <span className={css.term} data-alone={level !== 'discovery'}>
              {entry.title[lang]}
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
                <p className={css.where}>
                  <span>{copy.whereLabel}</span>
                  {copy.where[id]}
                </p>
                <div className={css.actions}>
                  <Button onClick={() => showPhenomenon(id)}>
                    <Focus aria-hidden />
                    {copy.frame}
                  </Button>
                </div>
                <Passages items={entry.levels[level]} />
                <Radii id={id} />
                <LiveValues id={id} />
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
  });
}
