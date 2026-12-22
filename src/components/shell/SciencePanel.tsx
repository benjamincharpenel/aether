import { AnimatePresence, motion } from 'framer-motion';
import { PanelRightClose, PanelRightOpen } from 'lucide-react';
import { IconButton } from '@/components/ui/Controls';
import { useCopy } from '@/i18n';
import { useModules } from '@/stores/modules';
import { useSession } from '@/stores/session';
import css from './shell.module.css';

export function SciencePanel() {
  const copy = useCopy().panel;
  const open = useSession((s) => s.panelOpen);
  const set = useSession((s) => s.set);
  const bundle = useModules((s) => s.load.bundle);
  return (
    <>
      {!open && (
        <button type="button" className={css.panelTab} aria-expanded={false} onClick={() => set({ panelOpen: true })}>
          <PanelRightOpen aria-hidden />
          <span>{copy.open}</span>
        </button>
      )}
      <AnimatePresence>
        {open && bundle && (
          <motion.aside
            className={css.panel}
            aria-label={copy.open}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className={css.panelClose}>
              <IconButton label={copy.close} onClick={() => set({ panelOpen: false })}>
                <PanelRightClose />
              </IconButton>
            </div>
            <bundle.Panel />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
