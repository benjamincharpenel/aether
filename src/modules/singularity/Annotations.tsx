import { useEffect, useRef, useState } from 'react';
import { Explain } from '@/components/knowledge/Explain';
import { Rich } from '@/components/ui/Rich';
import { view } from '@/core/camera/view';
import type { EntryId } from '@/knowledge/atlas/types';
import { formatNumber } from '@/i18n/format';
import { isSheet, SHEET_HEIGHT, sideWidth } from '@/hooks/useSubjectShift';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { useSingularityCopy } from './content';
import type { PhenomenonId } from './content/types';
import css from './Annotations.module.css';
import { derive } from './derived';
import { useActiveSpin, useEngine } from './engine';
import { Notice } from './Notice';
import { CLOCK_AT, placeLabel, type LabelId } from './labels';
import { staticClock } from './physics/kerr/measures';
import { useSingularity } from './store';

const FOR_PHENOMENON: Readonly<Record<PhenomenonId, readonly LabelId[]>> = {
  // Those that make no sense with, or without, rotation place themselves nowhere.
  eventHorizon: ['horizon', 'horizonRotating'],
  shadow: ['shadow'],
  photonSphere: ['photonSphere', 'photonRegion'],
  photonRing: ['ring'],
  gravitationalLensing: ['lensing'],
  accretionDisk: ['disk'],
  relativisticDoppler: ['approaching', 'receding'],
  isco: ['isco'],
  gravitationalRedshift: ['redshift'],
  timeDilation: ['clock'],
  rotatingBlackHole: ['staticLimit', 'isco'],
  // Dragging has no place on the picture: its diagram is in the panel.
  frameDragging: [],
  progradeDisk: ['isco'],
  ergosphere: ['staticLimit'],
  shiftedShadow: ['shadow', 'shadowAtRest'],
  retrogradeDisk: ['isco'],
};
/** Entry of the Atlas that explains each label. */
const ENTRY: Record<LabelId, EntryId> = {
  horizon: 'eventHorizon',
  horizonRotating: 'eventHorizon',
  photonRegion: 'photonSphere',
  staticLimit: 'ergosphere',
  shadow: 'shadow',
  shadowAtRest: 'shiftedShadow',
  photonSphere: 'photonSphere',
  ring: 'photonRing',
  lensing: 'gravitationalLensing',
  disk: 'accretionDisk',
  approaching: 'relativisticDoppler',
  receding: 'relativisticDoppler',
  isco: 'isco',
  redshift: 'gravitationalRedshift',
  clock: 'timeDilation',
};
const ALL: readonly LabelId[] = ['shadow', 'ring', 'lensing', 'approaching', 'receding', 'isco'];

/** Part of the window that nothing covers: bar on top, dock and values below, panel aside. */
function freeArea(): { right: number; top: number; bottom: number } {
  const { interfaceVisible, panelOpen } = useSession.getState();
  if (!interfaceVisible) return { right: view.width, top: 12, bottom: view.height - 12 };
  const sheet = isSheet(view.width, view.height);
  // On small screens the dock stands above the navigation, instead of beside nothing.
  const stacked = view.width <= 860;
  return {
    right: panelOpen && !sheet ? view.width - sideWidth(view.width) : view.width,
    top: 72,
    bottom: panelOpen && sheet ? view.height * (1 - SHEET_HEIGHT) : view.height - (stacked && !panelOpen ? 150 : 96),
  };
}
/** Corner of the values, bottom left. */
const VALUES = { width: 270, height: 160 };

function Label({ id, text, outlined }: { id: LabelId; text: string; outlined: boolean }) {
  const outline = useRef<SVGPathElement>(null);
  const interactive = useSession((s) => s.interfaceVisible);
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<SVGLineElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const label = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const tick = (): void => {
      frame = requestAnimationFrame(tick);
      if (!root.current || !label.current || !line.current || !dot.current || !outline.current) return;
      const placement = placeLabel(id, useSingularity.getState(), outlined);
      const area = freeArea();
      const [ax, ay] = placement?.anchor ?? [-1, -1];
      const shown = placement !== null && ax > 0 && ay > 0 && ax < area.right && ay < area.bottom;
      root.current.style.opacity = shown ? '1' : '0';
      root.current.style.visibility = shown ? '' : 'hidden';
      if (!shown) return;
      const { anchor, leader } = placement;
      const half = label.current.offsetWidth / 2 + 12;
      const wanted = anchor[0] + (leader?.[0] ?? 0);
      const x = Math.max(half, Math.min(area.right - half, wanted));
      const below = leader ? Math.sign(leader[1]) : 0;
      // The text hangs above or below this point, depending on the side of the leader.
      const tall = label.current.offsetHeight;
      const overValues = view.width > 1000 && x - half < VALUES.width;
      const floor = Math.min(area.bottom, overValues ? view.height - VALUES.height : Infinity);
      const y = Math.max(area.top + (below < 0 ? tall : 0), Math.min(floor - (below > 0 ? tall : 0), anchor[1] + (leader?.[1] ?? 0)));
      label.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, ${below < 0 ? '-100%' : below > 0 ? '0' : '-50%'})`;
      outline.current.style.display = placement.outline ? '' : 'none';
      outline.current.setAttribute('d', placement.outline ?? '');
      outline.current.setAttribute('stroke-dasharray', placement.dashed ? '4 5' : '');
      const visible = leader ? '' : 'none';
      line.current.style.display = visible;
      dot.current.style.display = visible;
      line.current.setAttribute('x1', String(anchor[0]));
      line.current.setAttribute('y1', String(anchor[1]));
      line.current.setAttribute('x2', String(x));
      line.current.setAttribute('y2', String(y));
      dot.current.setAttribute('cx', String(anchor[0]));
      dot.current.setAttribute('cy', String(anchor[1]));
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [id, outlined]);

  return (
    <div ref={root} className={css.item}>
      <svg className={css.lines} aria-hidden>
        <line ref={line} />
        <path ref={outline} className={css.outline} />
        <circle ref={dot} r="2" />
      </svg>
      <div ref={label} className={css.label}>
        {interactive ? (
          <Explain entry={ENTRY[id]} className={css.button}>
            <Rich text={text} />
          </Explain>
        ) : (
          <Rich text={text} />
        )}
      </div>
    </div>
  );
}

/** How long the notice of a missing engine stays over the scene. The Experiment tab goes on saying it. */
const NOTICE_MS = 12_000;

/** What the picture cannot say of itself: that one engine is missing, or that it is painted with its own doubts. */
function EngineNote() {
  const { diagnostic, engineMissing } = useSingularityCopy();
  const { status, doubt } = useEngine();
  const visible = useSession((s) => s.interfaceVisible);
  const missing = status === 'refused' || status === 'failed';
  const [read, setRead] = useState(false);
  useEffect(() => {
    if (!missing) return;
    const timer = window.setTimeout(() => setRead(true), NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [missing]);
  const said = doubt && status === 'ready' ? diagnostic : missing && !read && visible ? engineMissing : null;
  return said && <p role="status" className={css.diagnostic}>{said}</p>;
}

export function Annotations() {
  return (
    <>
      <Labels />
      <EngineNote />
      <Notice />
    </>
  );
}

/**
 * Names the features of the image: all of them, or those of the open explanation. Each label opens
 * the explanation of what it names. With the interface hidden, only labels asked for remain.
 */
function Labels() {
  const copy = useSingularityCopy().annotations;
  const lang = useSettings((s) => s.language);
  const params = useSingularity();
  const a = useActiveSpin();
  const visible = useSession((s) => s.interfaceVisible);
  const phenomenon = visible ? params.phenomenon : null;
  const chosen = (phenomenon && FOR_PHENOMENON[phenomenon]) ?? [];
  const ids = params.labels ? [...new Set([...ALL, ...chosen])] : chosen;
  const d = derive(params, a);
  const values: Partial<Record<LabelId, number>> = {
    isco: d.limit,
    redshift: (1 - d.innerShift) * 100,
    clock: staticClock(CLOCK_AT, 0, a) * 60,
  };
  return ids.map((id) => (
    <Label key={id} id={id} outlined={phenomenon === 'shadow' || phenomenon === 'shiftedShadow'} text={copy[id].replace('{v}', formatNumber(values[id] ?? 0, lang, id === 'isco' ? 3 : 2))} />
  ));
}
