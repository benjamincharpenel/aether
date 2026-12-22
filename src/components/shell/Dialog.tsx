import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { IconButton } from '@/components/ui/Controls';
import { closeOverlay, overlayOpener } from '@/stores/navigation';
import css from './shell.module.css';

interface DialogProps {
  title: string;
  closeLabel: string;
  wide?: boolean;
  children: ReactNode;
}

const FOCUSABLE = 'button:not(:disabled), a[href], input, select, textarea, [tabindex="0"]';

/** Full-height layer over the scene. Keeps the focus inside while open and restores it after. */
export function Dialog({ title, closeLabel, wide = false, children }: DialogProps) {
  const root = useRef<HTMLDivElement>(null);
  const close = closeOverlay;

  useEffect(() => {
    root.current?.focus();
    return () => {
      // Unless a page opened from the dialog has already taken it.
      if (!document.activeElement || document.activeElement === document.body) overlayOpener()?.focus();
    };
  }, []);

  return (
    <motion.div className={css.layer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      <div className={css.backdrop} onClick={close} />
      <div
        ref={root}
        role="dialog"
        aria-modal
        aria-label={title}
        tabIndex={-1}
        className={wide ? css.dialogWide : css.dialog}
        onKeyDown={(e) => {
          if (e.key !== 'Tab' || !root.current) return;
          const items = [...root.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.tabIndex >= 0);
          const first = items[0];
          const last = items.at(-1);
          const active = document.activeElement;
          if (e.shiftKey && (active === first || active === root.current)) {
            e.preventDefault();
            last?.focus();
          } else if (!e.shiftKey && active === last) {
            e.preventDefault();
            first?.focus();
          }
        }}
      >
        <div className={css.dialogHead}>
          <h2>{title}</h2>
          <IconButton label={closeLabel} tip="below-end" onClick={close}>
            <X />
          </IconButton>
        </div>
        {children}
      </div>
    </motion.div>
  );
}
