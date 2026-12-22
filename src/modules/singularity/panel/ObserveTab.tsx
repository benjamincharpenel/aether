import { AnimatePresence, motion } from 'framer-motion';
import { Focus, Plus } from 'lucide-react';
import { DataRow } from '@/components/ui/Controls';
import { rig } from '@/core/camera/OrbitRig';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { formatAngle, formatDuration, formatFixed, formatLength, formatPercent, formatTemperature } from '@/i18n/format';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import { useSingularityCopy } from '../content';
import { PHENOMENA, type PhenomenonId } from '../content/types';
import { derive } from '../derived';
import {
  lapse,
  orbitalPeriod,
  orbitalSpeed,
  R_ISCO,
  R_PHOTON_SPHERE,
  shadowAngularRadius,
} from '../physics/schwarzschild';
import { useSingularity } from '../store';
import { VIEWPOINTS } from '../viewpoints';
import css from './panel.module.css';
import { StatementList } from './StatementList';

/** Values that illustrate a phenomenon, for the current mass and position. */
function LiveValues({ id }: { id: PhenomenonId }) {
  const lang = useSettings((s) => s.language);
  const copy = useSingularityCopy();
  const { live } = copy;
  const distance = useStage((s) => s.orbit.distance);
  const params = useSingularity();
  const d = derive(params);

  const rows: Record<PhenomenonId, [string, string][]> = {
    shadow: [
      [live.horizon, formatLength(2 * d.rs, lang)],
      [live.shadowNow, formatAngle(2 * shadowAngularRadius(distance), lang)],
    ],
    ring: [[live.photonRadius, formatLength(R_PHOTON_SPHERE * d.rs, lang)]],
    lensing: [[live.deflection, live.deflectionNote.replace('{v}', formatAngle(2 / 10, lang))]],
    disk: [
      [live.peakTemperature, formatTemperature(d.temperature, lang)],
      [live.peakBand, copy.bands[d.band]],
    ],
    doppler: [[live.innerSpeed, `${formatPercent(orbitalSpeed(params.innerRadius), lang)} c`]],
    isco: [
      [live.iscoRadius, formatLength(R_ISCO * d.rs, lang)],
      [live.iscoPeriod, formatDuration(orbitalPeriod(params.mass, R_ISCO), lang)],
    ],
    time: [
      [live.clock, `× ${formatFixed(lapse(distance), lang, 4)}`],
      [live.clockIsco, `× ${formatFixed(lapse(R_ISCO), lang, 4)}`],
    ],
  };
  return (
    <dl className={css.values}>
      {rows[id].map(([label, value]) => (
        <DataRow key={label} label={label} value={value} />
      ))}
    </dl>
  );
}

export function ObserveTab() {
  const copy = useSingularityCopy();
  const open = useSingularity((s) => s.phenomenon);
  const set = useSingularity((s) => s.set);
  const reduced = useReducedMotion();
  return PHENOMENA.map((id) => {
    const p = copy.phenomena[id];
    const expanded = open === id;
    return (
      <section key={id} className={css.phenomenon}>
        <h3>
          <button
            type="button"
            className={css.disclosure}
            aria-expanded={expanded}
            onClick={() => set({ phenomenon: expanded ? null : id })}
          >
            {p.title}
            <Plus aria-hidden />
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
                <p className={css.lead}>{p.lead}</p>
                <button
                  type="button"
                  className={css.action}
                  onClick={() => rig.flyTo(VIEWPOINTS[id], { duration: reduced ? 0 : 3.4 })}
                >
                  <Focus aria-hidden />
                  {copy.frame}
                </button>
                <StatementList items={p.statements} />
                <LiveValues id={id} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    );
  });
}
