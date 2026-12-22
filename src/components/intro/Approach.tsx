import { motion } from 'framer-motion';
import { Rich } from '@/components/ui/Rich';
import { skipToExploration } from '@/stores/journey';
import { useCopy } from '@/i18n';
import { formatFixed } from '@/i18n/format';
import { useModules } from '@/stores/modules';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import css from './Intro.module.css';

/** Shown during the approach: the real distance of the camera, and a way to cut it short. */
export function Approach() {
  const copy = useCopy();
  const lang = useSettings((s) => s.language);
  const distance = useStage((s) => s.orbit.distance);
  const unit = useModules((s) => s.load.bundle?.unit ?? '');
  return (
    <motion.div className={css.approach} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
      <p className={css.distance}>
        <span>{copy.intro.distance}</span> <Rich text={`${formatFixed(distance, lang, 1)} ${unit}`} />
      </p>
      <button type="button" className={css.skip} onClick={skipToExploration}>
        {copy.intro.skipApproach}
      </button>
    </motion.div>
  );
}
