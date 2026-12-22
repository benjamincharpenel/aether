import { useEffect } from 'react';
import { useSession } from '@/stores/session';
import { useStage } from '@/stores/stage';

/** Same breakpoint as the bottom-sheet layout of the panel. */
export const SHEET_WIDTH = 860;
const SHEET_QUERY = `(max-width: ${SHEET_WIDTH}px)`;
export const PANEL_WIDTH = 400;
/** Share of the height covered by the panel on small screens. */
export const SHEET_HEIGHT = 0.54;

/** Moves the subject out of the way of the title and of the panel. */
export function useSubjectShift(): void {
  const phase = useSession((s) => s.phase);
  const covered = useSession((s) => s.panelOpen && s.interfaceVisible);
  useEffect(() => {
    const update = (): void => {
      let shift: readonly [number, number] = [0, 0];
      if (phase === 'intro') shift = [0, 0.13];
      else if (phase === 'explore' && covered) {
        shift = window.matchMedia(SHEET_QUERY).matches
          ? [0, -0.24]
          : [-PANEL_WIDTH / 2 / window.innerWidth, 0];
      }
      useStage.getState().set({ subjectShift: shift });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [phase, covered]);
}
