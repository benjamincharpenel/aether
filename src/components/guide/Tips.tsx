import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { useCopy } from '@/i18n';
import { useGuide } from '@/stores/guide';
import { useModules } from '@/stores/modules';
import { useSettings } from '@/stores/settings';
import css from './guide.module.css';

const READING_MS = 11_000;

/** One line of advice, once in a lifetime, that leaves by itself. */
export function Tips() {
  const copy = useCopy().tips;
  const lang = useSettings((s) => s.language);
  const { tip, dismiss } = useGuide();
  const bundle = useModules((s) => s.load.bundle);
  const box = useRef<HTMLDivElement>(null);

  // The first time names are shown on the scene, wherever that came from.
  useEffect(() => {
    const labels = bundle?.labels;
    return labels?.subscribe(() => {
      if (labels.get()) useGuide.getState().give('labels');
    });
  }, [bundle]);

  useEffect(() => {
    if (!tip) return;
    let timer: ReturnType<typeof setTimeout>;
    const wait = (): void => {
      timer = setTimeout(() => (box.current?.matches(':hover, :focus-within') ? wait() : dismiss()), READING_MS);
    };
    wait();
    return () => clearTimeout(timer);
  }, [tip, dismiss]);

  const text = tip === 'experiment' ? bundle?.experimentTip?.[lang] : tip && tip !== 'contemplation' ? copy[tip] : null;
  return (
    <AnimatePresence>
      {text && (
        <motion.div key={tip} ref={box} role="status" className={css.tip} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          <p>{text}</p>
          <button type="button" onClick={dismiss}>
            {copy.close}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
