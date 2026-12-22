import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { Atlas } from '@/components/knowledge/Atlas';
import { LevelPicker } from '@/components/knowledge/LevelPicker';
import { IconButton } from '@/components/ui/Controls';
import { useCopy } from '@/i18n';
import { toggleAtlas } from '@/stores/atlas';
import { useModules } from '@/stores/modules';
import { useSession } from '@/stores/session';
import css from './shell.module.css';

/** Side panel: the notes of the module or the Atlas, at the level chosen by the user. */
export function SciencePanel() {
  const { panel: copy, atlas } = useCopy();
  const open = useSession((s) => s.panelOpen);
  const inAtlas = useSession((s) => s.panelView === 'atlas');
  const set = useSession((s) => s.set);
  const bundle = useModules((s) => s.load.bundle);
  return (
    <>
      {!open && (
        <button
          type="button"
          className={css.panelTab}
          aria-expanded={false}
          onClick={() => set({ panelOpen: true, panelView: 'science' })}
        >
          <PanelRightOpen aria-hidden />
          <span>{copy.open}</span>
        </button>
      )}
      <AnimatePresence>
        {open && bundle && (
          <motion.aside
            className={css.panel}
            aria-label={inAtlas ? atlas.title : copy.open}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className={css.panelBar}>
              <LevelPicker compact />
              <span>
                <IconButton label={inAtlas ? atlas.leave : atlas.open} pressed={inAtlas} onClick={toggleAtlas}>
                  <BookOpen />
                </IconButton>
                <IconButton label={copy.close} onClick={() => set({ panelOpen: false })}>
                  <PanelRightClose />
                </IconButton>
              </span>
            </div>
            {/* Hidden rather than removed: its tab and its scroll position are found again. */}
            <div className={css.panelView} hidden={inAtlas}>
              <bundle.Panel />
            </div>
            {inAtlas && (
              <div className={css.panelView}>
                <Atlas />
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
