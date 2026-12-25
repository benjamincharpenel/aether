import { useEffect, useRef } from 'react';
import { Explain } from '@/components/knowledge/Explain';
import { Rich } from '@/components/ui/Rich';
import { view } from '@/core/camera/view';
import type { EntryId } from '@/knowledge/atlas/types';
import { formatNumber } from '@/i18n/format';
import { isSheet, SHEET_HEIGHT, sideWidth } from '@/hooks/useSubjectShift';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { useSingularityCopy } from './content';
import type { SingularityCopy } from './content/fr';
import type { PhenomenonId } from './content/types';
import css from './Annotations.module.css';
import { apparentAngle, impactParameterFrom, lapse, R_ISCO, R_PHOTON_SPHERE, shadowAngularRadius } from './physics/schwarzschild';
import { useDiagnostic } from './diagnostic';
import { useSingularity } from './store';

type LabelId = keyof SingularityCopy['annotations'];
type Point = readonly [number, number];

interface Placement {
  /** Point of the scene the label refers to. */
  anchor: Point;
  /** Offset of the text from the anchor; none puts the text on the anchor. */
  leader?: Point;
  /** Radius of a circle to draw around the centre, in pixels. */
  circle?: number;
  /** Dashed when it marks a place that cannot be seen. */
  dashed?: boolean;
}

const FOR_PHENOMENON: Readonly<Record<PhenomenonId, readonly LabelId[]>> = {
  eventHorizon: ['horizon'],
  shadow: ['shadow'],
  photonSphere: ['photonSphere'],
  photonRing: ['ring'],
  gravitationalLensing: ['lensing'],
  accretionDisk: ['disk'],
  relativisticDoppler: ['approaching', 'receding'],
  isco: ['isco'],
  gravitationalRedshift: ['redshift'],
  timeDilation: ['clock'],
};
/** Entry of the Atlas that explains each label. */
const ENTRY: Record<LabelId, EntryId> = {
  horizon: 'eventHorizon',
  shadow: 'shadow',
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

/** Screen position of a point of the disk, given in scene axes, with or without the lens. */
function project(p: readonly [number, number, number], lensing: boolean): Point {
  const dot = (a: readonly [number, number, number]): number => a[0] * p[0] + a[1] * p[1] + a[2] * p[2];
  const x = dot(view.right);
  const y = dot(view.up);
  const z = dot(view.toCamera);
  const flat = Math.hypot(x, y) || 1;
  const r = Math.hypot(x, y, z);
  const tangent = lensing
    ? Math.tan(apparentAngle(impactParameterFrom(r, z / r, view.distance), view.distance))
    : flat / Math.max(0.1, view.distance - z);
  return [view.cx + (x / flat) * tangent * view.focal, view.cy - (y / flat) * tangent * view.focal];
}

/**
 * Screen position of each label, or null when it makes no sense from the current viewpoint.
 * `outlined` circles the shadow, when it is the one being explained.
 */
function place(id: LabelId, lensing: boolean, outlined: boolean, innerRadius: number): Placement | null {
  const { cx, cy, focal, distance, right, toCamera, height } = view;
  const elevation = Math.asin(toCamera[1]); // above the plane of the disk
  const angular = shadowAngularRadius(distance);
  const radius = Math.min(4000, focal * Math.tan(Math.min(angular, 1.45)));
  const reach = Math.min(90, height * 0.11);
  const above = elevation >= 0 ? 1 : -1;
  const edgeOn = Math.abs(elevation) < 0.75;

  switch (id) {
    case 'horizon':
    case 'photonSphere': {
      // Neither can be seen: drawn at the size they would have without any bending of light.
      const size = focal * Math.tan(Math.asin(Math.min(0.99, (id === 'horizon' ? 1 : R_PHOTON_SPHERE) / distance)));
      return {
        anchor: [cx + size * Math.cos(0.6), cy - size * Math.sin(0.6)],
        leader: [reach * 1.7, -reach * 1.9],
        circle: size,
        dashed: true,
      };
    }
    case 'shadow':
      return radius > 54 && lensing
        ? { anchor: [cx, cy - radius * 0.36 * above], ...(outlined && { circle: radius }) }
        : { anchor: [cx, cy], leader: [-reach, reach * 1.2] };
    case 'ring':
      if (!lensing || radius < 14) return null;
      return {
        anchor: [cx + radius * Math.cos(0.75), cy - radius * Math.sin(0.75) * above],
        leader: [reach * 1.5, -reach * 1.5 * above],
      };
    case 'lensing':
      if (!lensing || !edgeOn || radius < 14) return null;
      return {
        anchor: [cx - radius * 0.45, cy - radius * 1.38 * above],
        leader: [-reach * 1.3, -reach * 0.9 * above],
      };
    case 'approaching':
    case 'receding': {
      if (Math.abs(elevation) > 1.2) return null;
      const side = id === 'approaching' ? -5.4 : 5.4;
      const [x, y] = project([right[0] * side, right[1] * side, right[2] * side], lensing);
      return { anchor: [x, y], leader: [Math.sign(side) * reach * 0.7, reach * 1.5] };
    }
    case 'disk':
    case 'redshift':
    case 'clock':
    case 'isco': {
      // On the near side, away from the shadow.
      const flat = Math.hypot(toCamera[0], toCamera[2]) || 1;
      // Spread along the edge, so that they can all be read together.
      const a = id === 'redshift' ? -0.65 : id === 'clock' ? -0.1 : 0.65;
      const r = id === 'disk' ? 8 : id === 'redshift' ? innerRadius : R_ISCO;
      const nx = toCamera[0] / flat;
      const nz = toCamera[2] / flat;
      const point = [
        r * (nx * Math.cos(a) + right[0] * Math.sin(a)),
        0,
        r * (nz * Math.cos(a) + right[2] * Math.sin(a)),
      ] as const;
      const [x, y] = project(point, lensing);
      return { anchor: [x, y], leader: [Math.sign(a) * reach * 0.9, reach * 1.9 * above] };
    }
  }
}

/** Part of the window that nothing covers: bar on top, dock and values below, panel aside. */
function freeArea(): { right: number; top: number; bottom: number } {
  const { interfaceVisible, panelOpen } = useSession.getState();
  if (!interfaceVisible) return { right: view.width, top: 12, bottom: view.height - 12 };
  const sheet = isSheet(view.width, view.height);
  return {
    right: panelOpen && !sheet ? view.width - sideWidth(view.width) : view.width,
    top: 72,
    bottom: panelOpen && sheet ? view.height * (1 - SHEET_HEIGHT) : view.height - 96,
  };
}
/** Corner of the values, bottom left. */
const VALUES = { width: 270, height: 160 };

function Label({ id, text, outlined }: { id: LabelId; text: string; outlined: boolean }) {
  const circle = useRef<SVGCircleElement>(null);
  const interactive = useSession((s) => s.interfaceVisible);
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<SVGLineElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const label = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const tick = (): void => {
      frame = requestAnimationFrame(tick);
      if (!root.current || !label.current || !line.current || !dot.current || !circle.current) return;
      const { lensing, innerRadius } = useSingularity.getState();
      const placement = place(id, lensing, outlined, innerRadius);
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
      circle.current.style.display = placement.circle ? '' : 'none';
      circle.current.setAttribute('cx', String(view.cx));
      circle.current.setAttribute('cy', String(view.cy));
      circle.current.setAttribute('r', String(placement.circle ?? 0));
      circle.current.setAttribute('stroke-dasharray', placement.dashed ? '4 5' : '');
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
        <circle ref={circle} className={css.outline} />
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

/**
 * Names the features of the image: all of them, or those of the open explanation. Each label opens
 * the explanation of what it names. With the interface hidden, only labels asked for remain.
 */
/** Said for as long as the engine in preparation draws: nothing else on the page speaks of what it shows. */
function DiagnosticNote({ spin }: { spin: number }) {
  const { diagnostic, diagnosticLook, diagnosticState } = useSingularityCopy();
  const lang = useSettings((s) => s.language);
  const { engine, brightness, doubt } = useDiagnostic();
  if (engine === 'off') return null;
  const said = engine === 'drawing' ? `${diagnostic.replace('{v}', formatNumber(spin, lang, 3))} ${diagnosticLook[doubt ? 'doubt' : brightness]}` : diagnosticState[engine];
  return <p role="status" className={css.diagnostic}>{said}</p>;
}

export function Annotations() {
  const spin = useDiagnostic((s) => s.spin);
  // The labels follow light around a hole that does not rotate: they would point beside what they name.
  return spin === null ? <Labels /> : <DiagnosticNote spin={spin} />;
}

function Labels() {
  const copy = useSingularityCopy().annotations;
  const lang = useSettings((s) => s.language);
  const labels = useSingularity((s) => s.labels);
  const innerRadius = useSingularity((s) => s.innerRadius);
  const visible = useSession((s) => s.interfaceVisible);
  const phenomenon = useSingularity((s) => (visible ? s.phenomenon : null));
  const chosen = (phenomenon && FOR_PHENOMENON[phenomenon]) ?? [];
  const ids = labels ? [...new Set([...ALL, ...chosen])] : chosen;
  const values: Partial<Record<LabelId, number>> = {
    redshift: (1 - lapse(innerRadius)) * 100,
    clock: lapse(R_ISCO) * 60,
  };
  return ids.map((id) => (
    <Label key={id} id={id} outlined={phenomenon === 'shadow'} text={copy[id].replace('{v}', formatNumber(values[id] ?? 0, lang, 2))} />
  ));
}
