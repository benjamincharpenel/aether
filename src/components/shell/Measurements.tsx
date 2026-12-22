import { AnimatePresence, motion } from 'framer-motion';
import { Gauge } from 'lucide-react';
import { useCopy } from '@/i18n';
import { useModules } from '@/stores/modules';
import { useSettings } from '@/stores/settings';
import css from './shell.module.css';

/**
 * Live values of the scene. Beginners meet the scene before its figures: the values wait behind one
 * word. The choice of the visitor is kept, whatever the level.
 */
export function Measurements() {
  const copy = useCopy().values;
  const { values, level, set } = useSettings();
  const bundle = useModules((s) => s.load.bundle);
  const shown = values ?? level !== 'discovery';
  return (
    <div className={css.telemetry}>
      <AnimatePresence initial={false}>
        {shown && bundle && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <bundle.Telemetry />
          </motion.div>
        )}
      </AnimatePresence>
      <button type="button" className={css.valuesButton} aria-expanded={shown} aria-label={shown ? copy.hide : copy.show} onClick={() => set({ values: !shown })}>
        <Gauge aria-hidden />
        {copy.title}
      </button>
    </div>
  );
}
