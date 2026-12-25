import { useEffect } from 'react';
import { APP_SHORTCUTS } from '@/hooks/shortcuts';
import { skipToExploration } from '@/stores/journey';
import { useAtlas } from '@/stores/atlas';
import { useExplain } from '@/stores/explain';
import { useGuide } from '@/stores/guide';
import { useLibrary } from '@/stores/library';
import { useModules } from '@/stores/modules';
import { closeOverlay, closePanel, leaveContemplation } from '@/stores/navigation';
import { useSession } from '@/stores/session';

/** Escape undoes the last thing opened, one at a time, and ends on the scene. */
export function escape(): void {
  const { phase, overlay, interfaceVisible, contemplating, panelOpen, section, set } = useSession.getState();
  const guide = useGuide.getState();
  if (phase !== 'explore') skipToExploration();
  else if (useExplain.getState().openId) useExplain.getState().close();
  else if (overlay === 'knowledge' && useLibrary.getState().query) useLibrary.getState().setQuery('');
  else if (overlay) closeOverlay();
  else if (contemplating) leaveContemplation();
  else if (!interfaceVisible) set({ interfaceVisible: true });
  else if (useModules.getState().load.bundle?.undo?.()) return;
  else if (panelOpen && section === 'atlas' && useAtlas.getState().query) useAtlas.getState().setQuery('');
  else if (panelOpen) closePanel();
  else if (guide.step) guide.skip();
  else guide.dismiss();
}

/** Keys a focused control needs for itself. */
function reserved(target: EventTarget | null, key: string): boolean {
  if (!(target instanceof HTMLElement)) return false;
  // Typing a word must not fly the camera around.
  if (target.closest('input[type=search]')) return true;
  if (key === ' ' || key === 'enter') return target.closest('button, a, input') !== null;
  if (key.startsWith('arrow')) return target.closest('input, [role=radiogroup], [data-scroll]') !== null;
  return false;
}

export function useHotkeys(): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 'escape') { escape(); return; }
      if (reserved(e.target, key)) return;
      const { phase, overlay } = useSession.getState();
      const shortcut = APP_SHORTCUTS.find((s) => s.key === key);
      if (phase !== 'explore' || overlay) {
        // Full screen makes sense everywhere.
        if (key === 'f' && !e.repeat) shortcut?.run();
        return;
      }
      const run = shortcut
        ? (!e.repeat || shortcut.repeat) && shortcut.run
        : !e.repeat && useModules.getState().load.bundle?.shortcuts.find((s) => s.key === key)?.run;
      if (!run) return;
      e.preventDefault();
      run();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
