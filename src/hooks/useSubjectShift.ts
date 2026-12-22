import { useEffect } from 'react';
import { useSession } from '@/stores/session';
import { useStage } from '@/stores/stage';

/** Same breakpoints as the sheet layout of the panel. */
const SHEET_WIDTH = 860;
/** Below this height a phone is held sideways: the panel goes back to the side. */
const SHEET_MIN_HEIGHT = 521;
export const isSheet = (width: number, height: number): boolean => width <= SHEET_WIDTH && height >= SHEET_MIN_HEIGHT;
/** Width taken by the panel when it is on the side, margin included. */
export const sideWidth = (width: number): number => (width <= SHEET_WIDTH ? width / 2 : PANEL_WIDTH);
/** Panel and its margin. */
const PANEL_WIDTH = 446;
/** Share of the height covered by the panel on small screens. */
export const SHEET_HEIGHT = 0.6;

/** Moves the subject out of the way of the title and of the panel. */
export function useSubjectShift(): void {
  const phase = useSession((s) => s.phase);
  const covered = useSession((s) => s.panelOpen && s.interfaceVisible);
  useEffect(() => {
    const update = (): void => {
      let shift: readonly [number, number] = [0, 0];
      if (phase === 'intro') shift = [0, 0.13];
      else if (phase === 'explore' && covered) {
        const { innerWidth: w, innerHeight: h } = window;
        shift = isSheet(w, h) ? [0, -0.27] : [-sideWidth(w) / 2 / w, 0];
      }
      useStage.getState().set({ subjectShift: shift });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [phase, covered]);
}
