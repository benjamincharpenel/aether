/** Where each label goes, frame after frame. Outside React: only numbers go in and out. */
import { view } from '@/core/camera/view';
import { lastStableOrbit } from '@/core/physics/kerrOrbits';
import { lengthM, mToRs, type Spin } from '@/core/physics/units';
import type { SingularityCopy } from './content/fr';
import { appliedEdge } from './diskEdge';
import { drawn } from './engine';
import { circleSeen, shadowOutline, type OnScreen } from './physics/kerr/measures';
import { observe, placeInScene, type Observer } from './physics/kerr/observer';
import { apparentAngle, impactParameterFrom, R_PHOTON_SPHERE, shadowAngularRadius } from './physics/schwarzschild';
import type { SingularityState } from './store';

export type LabelId = keyof SingularityCopy['annotations'];
type Point = readonly [number, number];
type Vec3 = readonly [number, number, number];

export interface Placement {
  /** Point of the scene the label refers to. */
  anchor: Point;
  /** Offset of the text from the anchor; none puts the text on the anchor. */
  leader?: Point;
  /** Closed line to draw, in pixels. */
  outline?: string;
  /** Dashed when it marks a place that cannot be seen. */
  dashed?: boolean;
}

/** The shadow on the screen: a circle at rest, any closed curve otherwise. */
interface Shape {
  cx: number;
  cy: number;
  /** Half of its height: what the labels around it are spaced with. */
  radius: number;
  edge: readonly Point[];
}

const circle = (cx: number, cy: number, r: number): Point[] => Array.from({ length: 72 }, (_, i) => [cx + r * Math.cos((i * Math.PI) / 36), cy - r * Math.sin((i * Math.PI) / 36)]);
const path = (points: readonly Point[]): string => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
/** Beyond this angle from the axis of the camera, the screen shows nothing. */
const WIDEST = 1.45;

/** What does not change within a frame, nor from one frame to the next when nothing moves. */
let seen: { key: string; observer: Observer; shape: Shape; circles: Map<string, OnScreen | null> } | null = null;
function sight(a: Spin): NonNullable<typeof seen> {
  const { distance, toCamera, cx, cy, focal } = view;
  const key = [a, distance, ...toCamera, cx, cy, focal].join();
  if (seen?.key === key) return seen;
  const observer = observe('static', placeInScene([toCamera[0] * distance, toCamera[1] * distance, toCamera[2] * distance]), a);
  let shape: Shape;
  if (a === 0) {
    const radius = Math.min(4000, focal * Math.tan(Math.min(shadowAngularRadius(distance), WIDEST)));
    shape = { cx, cy, radius, edge: circle(cx, cy, radius) };
  } else {
    const flat = (across: number, ahead: number): number => Math.max(-4000, Math.min(4000, focal * Math.tan(Math.max(-WIDEST, Math.min(WIDEST, Math.atan2(across, ahead))))));
    const edge = shadowOutline(observer).map((l): Point => [cx + flat(l.right, l.forward), cy - flat(l.up, l.forward)]);
    const [xs, ys] = [edge.map((p) => p[0]), edge.map((p) => p[1])];
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    shape = { cx: (left + right) / 2, cy: (top + bottom) / 2, radius: (bottom - top) / 2, edge };
  }
  seen = { key, observer, shape, circles: new Map() };
  return seen;
}

/** Screen position of a point of the disk, given in scene axes, around a hole at rest or without the lens. */
function atRest(p: Vec3, lensing: boolean): Point {
  const dot = (a: Vec3): number => a[0] * p[0] + a[1] * p[1] + a[2] * p[2];
  const [x, y, z] = [dot(view.right), dot(view.up), dot(view.toCamera)];
  const flat = Math.hypot(x, y) || 1;
  const r = Math.hypot(x, y, z);
  const tangent = lensing
    ? Math.tan(apparentAngle(impactParameterFrom(r, z / r, view.distance), view.distance))
    : flat / Math.max(0.1, view.distance - z);
  return [view.cx + (x / flat) * tangent * view.focal, view.cy - (y / flat) * tangent * view.focal];
}

/** Point of a circle of the disk with rotation, along a direction of the screen: light is followed. */
function rotating(r: number, along: OnScreen, a: Spin): Point | null {
  const { observer, circles } = sight(a);
  const key = [r, ...along].join();
  let found = circles.get(key);
  if (found === undefined) circles.set(key, (found = circleSeen(observer, 2 * r, along)));
  return found && [view.cx + found[0] * view.focal, view.cy - found[1] * view.focal];
}

/**
 * Screen position of each label, or null when it makes no sense from the current viewpoint or with this rotation.
 * `outlined` draws the edge of the shadow, when it is the one being explained.
 */
export function placeLabel(id: LabelId, params: SingularityState, outlined: boolean): Placement | null {
  const { cx, cy, focal, distance, right, toCamera, height } = view;
  const { lensing } = params;
  const a = drawn.spin;
  const elevation = Math.asin(toCamera[1]); // above the plane of the disk
  const { shape } = sight(a);
  const { radius } = shape;
  const reach = Math.min(90, height * 0.11);
  const above = elevation >= 0 ? 1 : -1;
  const edgeOn = Math.abs(elevation) < 0.75;
  /** Point of the edge of the shadow, in the direction of an angle. */
  const onEdge = (angle: number): Point => {
    const [x, y] = [Math.cos(angle), -Math.sin(angle)];
    return shape.edge.reduce((best, p) => ((p[0] - shape.cx) * x + (p[1] - shape.cy) * y > (best[0] - shape.cx) * x + (best[1] - shape.cy) * y ? p : best));
  };
  /** Point of the plane of the disk, on the near side, `turn` radians to the right; `r` in r_s. */
  const near = (r: number, turn: number): Point | null => {
    const flat = Math.hypot(toCamera[0], toCamera[2]) || 1;
    const [nx, nz] = [toCamera[0] / flat, toCamera[2] / flat];
    if (a !== 0 && lensing) {
      const [x, y] = [Math.sin(turn), -toCamera[1] * Math.cos(turn)];
      const size = Math.hypot(x, y);
      return rotating(r, [x / size, y / size], a);
    }
    return atRest([r * (nx * Math.cos(turn) + right[0] * Math.sin(turn)), 0, r * (nz * Math.cos(turn) + right[2] * Math.sin(turn))], lensing);
  };

  switch (id) {
    case 'horizon':
    case 'photonSphere': {
      // Neither can be seen: drawn at the size they would have without any bending of light. Spheres at rest only.
      if (a !== 0) return null;
      const size = focal * Math.tan(Math.asin(Math.min(0.99, (id === 'horizon' ? 1 : R_PHOTON_SPHERE) / distance)));
      return {
        anchor: [cx + size * Math.cos(0.6), cy - size * Math.sin(0.6)],
        leader: [reach * 1.7, -reach * 1.9],
        outline: path(circle(cx, cy, size)),
        dashed: true,
      };
    }
    case 'horizonRotating':
      return a === 0 ? null : { anchor: [shape.cx, shape.cy], leader: [reach * 1.7, -reach * 1.9] };
    case 'photonRegion':
      return a === 0 || !lensing ? null : { anchor: onEdge(0.6), leader: [reach * 1.7, -reach * 1.5], outline: path(shape.edge), dashed: true };
    case 'shadow':
      // Without bending, the dark patch is the horizon itself, not a shadow.
      if (!lensing) return null;
      return radius > 54
        ? { anchor: [shape.cx, shape.cy - radius * 0.36 * above], ...(outlined && { outline: path(shape.edge) }) }
        : { anchor: [shape.cx, shape.cy], leader: [-reach, reach * 1.2] };
    case 'shadowAtRest': {
      // For the same mass, seen from the same coordinate distance: what the comparison shows. Nothing to add at rest.
      if (a === 0 || !lensing) return null;
      const size = Math.min(4000, focal * Math.tan(Math.min(shadowAngularRadius(distance), WIDEST)));
      return { anchor: [cx - size * Math.cos(0.7), cy + size * Math.sin(0.7)], leader: [-reach * 1.3, reach * 1.3], outline: path(circle(cx, cy, size)), dashed: true };
    }
    case 'ring':
      if (!lensing || radius < 14) return null;
      return { anchor: onEdge(0.75 * above), leader: [reach * 1.5, -reach * 1.5 * above] };
    case 'lensing':
      if (!lensing || !edgeOn || radius < 14) return null;
      return { anchor: [shape.cx - radius * 0.45, shape.cy - radius * 1.38 * above], leader: [-reach * 1.3, -reach * 0.9 * above] };
    case 'approaching':
    case 'receding': {
      if (Math.abs(elevation) > 1.2) return null;
      const side = id === 'approaching' ? -5.4 : 5.4;
      const anchor = a !== 0 && lensing ? rotating(Math.abs(side), [Math.sign(side), 0], a) : atRest([right[0] * side, right[1] * side, right[2] * side], lensing);
      return anchor && { anchor, leader: [Math.sign(side) * reach * 0.7, reach * 1.5] };
    }
    case 'staticLimit': {
      // At rest it is the horizon itself, and nothing is drawn there.
      const anchor = a === 0 ? null : near(1, -0.5);
      return anchor && { anchor, leader: [-reach * 1.5, reach * 1.7 * above] };
    }
    case 'disk':
    case 'redshift':
    case 'clock':
    case 'isco': {
      // Spread along the edge, so that they can all be read together.
      const turn = id === 'redshift' ? -0.65 : id === 'clock' ? -0.1 : 0.65;
      const r = id === 'disk' ? 8 : id === 'clock' ? 3 : id === 'isco' ? mToRs(lastStableOrbit(a)) : mToRs(appliedEdge(params, a));
      const anchor = near(r, turn);
      return anchor && { anchor, leader: [Math.sign(turn) * reach * 0.9, reach * 1.9 * above] };
    }
  }
}
/** Radius of the clock at rest that is named on the picture, in GM/c^2: 3 r_s, above the static limit for every rotation. */
export const CLOCK_AT = lengthM(6);
