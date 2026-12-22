import { useEffect, useRef } from 'react';
import { Rich } from '@/components/ui/Rich';
import { view } from '@/core/camera/view';
import { useSingularityCopy } from './content';
import type { SingularityCopy } from './content/fr';
import type { PhenomenonId } from './content/types';
import css from './Annotations.module.css';
import { apparentAngle, impactParameterFrom, R_ISCO, shadowAngularRadius } from './physics/schwarzschild';
import { useSingularity } from './store';

type LabelId = keyof SingularityCopy['annotations'];
type Point = readonly [number, number];

interface Placement {
  /** Point of the scene the label refers to. */
  anchor: Point;
  /** Offset of the text from the anchor; none puts the text on the anchor. */
  leader?: Point;
}

const FOR_PHENOMENON: Partial<Record<PhenomenonId, readonly LabelId[]>> = {
  shadow: ['shadow'],
  ring: ['ring'],
  lensing: ['lensing'],
  doppler: ['approaching', 'receding'],
  isco: ['isco'],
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

/** Screen position of each label, or null when it makes no sense from the current viewpoint. */
function place(id: LabelId, lensing: boolean): Placement | null {
  const { cx, cy, focal, distance, right, toCamera, height } = view;
  const elevation = Math.asin(toCamera[1]); // above the plane of the disk
  const angular = shadowAngularRadius(distance);
  const radius = Math.min(4000, focal * Math.tan(Math.min(angular, 1.45)));
  const reach = Math.min(90, height * 0.11);
  const above = elevation >= 0 ? 1 : -1;
  const edgeOn = Math.abs(elevation) < 0.75;

  switch (id) {
    case 'shadow':
      return radius > 54 && lensing
        ? { anchor: [cx, cy - radius * 0.36 * above] }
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
    case 'isco': {
      // On the near side, away from the shadow.
      const flat = Math.hypot(toCamera[0], toCamera[2]) || 1;
      const a = 0.65;
      const nx = toCamera[0] / flat;
      const nz = toCamera[2] / flat;
      const point = [
        R_ISCO * (nx * Math.cos(a) + right[0] * Math.sin(a)),
        0,
        R_ISCO * (nz * Math.cos(a) + right[2] * Math.sin(a)),
      ] as const;
      const [x, y] = project(point, lensing);
      return { anchor: [x, y], leader: [reach * 0.9, reach * 1.9 * above] };
    }
  }
}

function Label({ id, text }: { id: LabelId; text: string }) {
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<SVGLineElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const tick = (): void => {
      frame = requestAnimationFrame(tick);
      if (!root.current || !label.current || !line.current || !dot.current) return;
      const placement = place(id, useSingularity.getState().lensing);
      root.current.style.opacity = placement ? '1' : '0';
      if (!placement) return;
      const { anchor, leader } = placement;
      const half = label.current.offsetWidth / 2 + 12;
      const wanted = anchor[0] + (leader?.[0] ?? 0);
      const x = Math.max(half, Math.min(view.width - half, wanted));
      const y = Math.max(76, Math.min(view.height - 110, anchor[1] + (leader?.[1] ?? 0)));
      const below = leader ? Math.sign(leader[1]) : 0;
      label.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, ${below < 0 ? '-100%' : below > 0 ? '0' : '-50%'})`;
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
  }, [id]);

  return (
    <div ref={root} className={css.item}>
      <svg className={css.lines} aria-hidden>
        <line ref={line} />
        <circle ref={dot} r="2" />
      </svg>
      <span ref={label} className={css.label}>
        <Rich text={text} />
      </span>
    </div>
  );
}

/** Names the features of the image: all of them, or those of the open explanation. */
export function Annotations() {
  const copy = useSingularityCopy().annotations;
  const labels = useSingularity((s) => s.labels);
  const phenomenon = useSingularity((s) => s.phenomenon);
  const ids = labels ? ALL : ((phenomenon && FOR_PHENOMENON[phenomenon]) ?? []);
  return ids.map((id) => <Label key={id} id={id} text={copy[id]} />);
}
