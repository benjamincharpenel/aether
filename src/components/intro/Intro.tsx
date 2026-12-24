import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useId } from 'react';
import { VersionMark } from '@/components/shell/VersionMark';
import { Wordmark } from '@/components/ui/Wordmark';
import { beginJourney, skipToExploration } from '@/stores/journey';
import { setSound } from '@/stores/navigation';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { HAS_MUSIC } from '@/data/recordings';
import { useCopy } from '@/i18n';
import { useModules } from '@/stores/modules';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import css from './Intro.module.css';

const EASE = [0.2, 0.7, 0.2, 1] as const;

export function Intro() {
  const copy = useCopy();
  const reduced = useReducedMotion();
  const ready = useStage((s) => s.sky !== null);
  const quiet = useSettings((s) => s.quiet);
  const about = useId();
  const status = useModules((s) => s.load.status);
  const available = ready && status === 'ready';
  const appear = (delay: number) =>
    reduced
      ? { initial: false as const }
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 1.4, ease: EASE },
        };

  return (
    <motion.main className={css.intro} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
      <div className={css.scrim} aria-hidden />
      <div className={css.title}>
        <h1>
          <Wordmark className={css.wordmark} animate={!reduced} weight={1.6} />
        </h1>
        <motion.p className={css.slogan} {...appear(2.5)}>
          {copy.slogan}
        </motion.p>
      </div>
      <motion.div className={css.actions} {...appear(3.2)}>
        {status === 'error' ? (
          <p role="alert" className={css.status}>
            {copy.errors.module}. {copy.errors.moduleText}
          </p>
        ) : available ? (
          <>
            <button type="button" className={css.begin} aria-describedby={about} onClick={() => beginJourney(!quiet)}>
              {copy.intro.begin}
            </button>
            {/* Said before, not discovered after: what entering does to the ears, and the other way in. */}
            <p className={css.sound}>
              <span id={about}>
                {quiet ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
                {quiet ? copy.intro.silent : HAS_MUSIC ? copy.intro.sound : copy.intro.soundWithoutMusic}
              </span>{' '}
              <button type="button" onClick={() => beginJourney(quiet)}>
                {quiet ? copy.intro.withSound : copy.intro.withoutSound}
              </button>
            </p>
          </>
        ) : (
          <p role="status" className={css.status}>
            {copy.intro.loading}
          </p>
        )}
      </motion.div>
      <VersionMark />
      {available && (
        <button type="button" className={css.skip} onClick={() => { setSound(!quiet); skipToExploration(); }}>
          {copy.intro.skip}
        </button>
      )}
    </motion.main>
  );
}
