import { useEffect } from 'react';
import { rig } from '@/core/camera/OrbitRig';
import { skipToExploration } from '@/stores/journey';
import { toggleFullscreen } from '@/hooks/useFullscreen';
import { toggleAtlas, useAtlas } from '@/stores/atlas';
import { useExplain } from '@/stores/explain';
import { useModules } from '@/stores/modules';
import { useSession } from '@/stores/session';

const TURN = 0.09;
const ZOOM = 1.12;

const CAMERA_KEYS: Readonly<Record<string, () => void>> = {
  arrowleft: () => rig.rotate(-TURN, 0),
  arrowright: () => rig.rotate(TURN, 0),
  arrowup: () => rig.rotate(0, -TURN * 0.7),
  arrowdown: () => rig.rotate(0, TURN * 0.7),
  '+': () => rig.zoom(1 / ZOOM),
  '=': () => rig.zoom(1 / ZOOM),
  '-': () => rig.zoom(ZOOM),
  r: () => rig.reset(),
  o: () => rig.setObserving(rig.mode !== 'observe'),
};

const SHELL_KEYS: Readonly<Record<string, () => void>> = {
  i: () =>
    useSession.setState((s) => ({
      panelOpen: !(s.panelOpen && s.panelView === 'science'),
      panelView: 'science',
      interfaceVisible: true,
    })),
  a: toggleAtlas,
  h: () => {
    useExplain.getState().close();
    useSession.setState((s) => ({ interfaceVisible: !s.interfaceVisible, overlay: null }));
  },
  s: () => useSession.setState((s) => ({ soundOn: !s.soundOn })),
};

function escape(): void {
  const { phase, overlay, interfaceVisible, panelOpen, set } = useSession.getState();
  if (phase !== 'explore') skipToExploration();
  else if (useExplain.getState().openId) useExplain.getState().close();
  else if (overlay) set({ overlay: null });
  else if (!interfaceVisible) set({ interfaceVisible: true });
  else if (panelOpen && useAtlas.getState().query) useAtlas.getState().setQuery('');
  else if (panelOpen) set({ panelOpen: false });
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
      if (key === 'f' && !e.repeat) { toggleFullscreen(); return; }
      const { phase, overlay } = useSession.getState();
      if (phase !== 'explore' || overlay) return;
      const action =
        CAMERA_KEYS[key] ??
        (e.repeat ? undefined : (SHELL_KEYS[key] ?? useModules.getState().load.bundle?.hotkeys[key]));
      if (!action) return;
      e.preventDefault();
      action();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
