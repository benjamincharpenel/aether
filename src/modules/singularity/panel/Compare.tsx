import { SquareSplitHorizontal } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Rich } from '@/components/ui/Rich';
import { mToRs, spin, type Spin } from '@/core/physics/units';
import { formatNumber } from '@/i18n/format';
import { useSettings } from '@/stores/settings';
import ui from '@/components/ui/ui.module.css';
import { letGo, press, release, toggleComparison } from '../compare';
import { useSingularityCopy } from '../content';
import { appliedEdge, edgeIsHeld } from '../diskEdge';
import { useEngineName } from '../engine';
import { useComparison, useSingularity } from '../store';
import css from './panel.module.css';

const REST = spin(0);

/** What differs between the two pictures, besides the light paths, and what must not be read into them. */
function Differences({ chosen }: { chosen: Spin }) {
  const copy = useSingularityCopy().compare;
  const lang = useSettings((s) => s.language);
  const light = useSettings((s) => s.light);
  const params = useSingularity();
  const [with_, without] = [appliedEdge(params, chosen), appliedEdge(params, REST)];
  const n = (r: typeof REST | number): string => `${formatNumber(r, lang, 3)}\u00a0r_s`;
  const edge = with_ === without ? copy.edgeSame : edgeIsHeld(params, REST) || edgeIsHeld(params, chosen) ? copy.edgeHeld : copy.edgeMoves;
  return (
    <div className={css.differences}>
      <p className={css.note}><Rich text={edge.replace('{asked}', n(params.innerRadius)).replace('{with}', n(mToRs(with_))).replace('{without}', n(mToRs(without)))} /></p>
      <p className={css.note}>{copy.light[light]}</p>
    </div>
  );
}

/** Shows the same hole without rotation: while pressed, or until pressed again. Nothing of the settings is touched. */
export function Compare() {
  const copy = useSingularityCopy().compare;
  const engine = useEngineName();
  const chosen = useSingularity((s) => s.spin);
  const how = useComparison((s) => s.how);
  /** The click that follows a press says nothing new; one that comes alone is that of a keyboard or of an assistive tool. */
  const pointed = useRef(false);

  useEffect(() => {
    window.addEventListener('blur', letGo);
    document.addEventListener('visibilitychange', letGo);
    return () => {
      window.removeEventListener('blur', letGo);
      document.removeEventListener('visibilitychange', letGo);
      letGo();
    };
  }, []);

  if (engine !== 'kerr') return null;
  const nothing = chosen === 0;
  return (
    <div className={css.compare}>
      <button
        type="button"
        className={`${ui.button} ${css.compareButton}`}
        aria-pressed={how !== null}
        disabled={nothing}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          pointed.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          press(e.timeStamp);
        }}
        onPointerUp={(e) => {
          release(e.timeStamp);
          window.setTimeout(() => (pointed.current = false), 60);
        }}
        onPointerCancel={() => { pointed.current = false; letGo(); }}
        onContextMenu={(e) => e.preventDefault()}
        onClick={() => { if (!pointed.current) toggleComparison(); }}
      >
        <SquareSplitHorizontal aria-hidden />
        {copy.button}
      </button>
      <p className={css.note}>{nothing ? copy.nothing : <>{copy.hint} <span className={css.keys}>{copy.keys}</span></>}</p>
      {how && <Differences chosen={spin(chosen)} />}
    </div>
  );
}
