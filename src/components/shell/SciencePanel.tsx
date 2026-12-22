import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Atlas } from '@/components/knowledge/Atlas';
import { LevelPicker } from '@/components/knowledge/LevelPicker';
import { IconButton, Segmented } from '@/components/ui/Controls';
import { useCopy } from '@/i18n';
import { useGuide } from '@/stores/guide';
import { useModules } from '@/stores/modules';
import { closePanel, openSection } from '@/stores/navigation';
import { SECTIONS, useSession } from '@/stores/session';
import css from './shell.module.css';

/**
 * Side panel. Four sections on one row, always the same and always in sight: nothing is hidden
 * inside something else. The level of explanation applies to all of them.
 */
export function SciencePanel() {
  const { panel: copy, sections } = useCopy();
  const { panelOpen: open, section, moduleSection } = useSession();
  const bundle = useModules((s) => s.load.bundle);
  const root = useRef<HTMLElement>(null);
  const inAtlas = section === 'atlas';

  useEffect(() => {
    if (!open) return;
    const { give } = useGuide.getState();
    give(section === 'experiment' ? 'experiment' : section === 'atlas' ? 'atlas' : 'explain');
  }, [open, section]);

  // Keyboard users follow the panel in, and go back to the button that opened it.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    if (opener instanceof HTMLElement && opener.matches('[data-guide]:focus-visible')) root.current?.focus({ preventScroll: true });
    const panel = root.current;
    return () => {
      const lost = document.activeElement === document.body || panel?.contains(document.activeElement);
      if (lost && opener instanceof HTMLElement && opener !== document.body) opener.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && bundle && (
        <motion.aside
          ref={root}
          tabIndex={-1}
          className={css.panel}
          aria-label={sections[section]}
          initial={{ opacity: 0, x: 18, scale: 0.985 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 12, transition: { duration: 0.18 } }}
          transition={{ duration: 0.34, ease: [0.22, 0.8, 0.24, 1] }}
        >
          <div className={css.panelHead}>
            <Segmented
              label={copy.sections}
              value={section}
              options={SECTIONS.map((value) => ({ value, label: sections[value] }))}
              onChange={openSection}
            />
            <IconButton label={copy.close} tip="below-end" onClick={closePanel}>
              <X />
            </IconButton>
          </div>
          {/* Hidden rather than removed: its scroll position is found again. */}
          <div className={css.panelView} hidden={inAtlas}>
            <bundle.Panel section={moduleSection} />
          </div>
          {inAtlas && (
            <div className={css.panelView}>
              <Atlas />
            </div>
          )}
          <div className={css.panelFoot}>
            <LevelPicker compact />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
