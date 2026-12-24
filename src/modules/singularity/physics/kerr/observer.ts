/**
 * Who looks, and what light they receive. G = c = M = 1.
 *
 * Two observers are kept apart. `static`: at rest with respect to the distant stars, as the camera of
 * AETHER; it cannot exist inside the ergosphere, and asking for one there is an error, never a value.
 * `zamo`: zero angular momentum, carried around by the hole; it exists down to the horizon and is the
 * frame in which every formula is simplest (BPT 3.2). The static one is reached from it by a Lorentz
 * boost along phi. The static observer is the one of the image; the other stays as a reference.
 *
 * A third one, `principal`, turns at a / (r^2 + a^2). It is not offered to the camera: it is the frame in which
 * the shadow is simplest, and serves to find its edge.
 *
 * SIGNS. A photon is described by its own momentum p, which points to the future: it ARRIVES at the
 * camera. The line of sight points the other way. Rays are followed backwards in time, so the
 * derivatives kept in `Photon` already are those of the backward motion.
 */
import { lengthRs, rsToM, type LengthM, type Spin } from '@/core/physics/units';
import { horizon, metricFunctions, staticLimit, type Matrix4 } from './metric';

export type Vec3 = readonly [number, number, number];
export type Frame = 'static' | 'zamo' | 'principal';

/** Below this height over the plane of the disk, cos(theta) is taken for zero: cos(pi/2) is not, in floating point. */
const IN_PLANE = 1e-12;
/** Room kept above the static limit: the boost grows without bound there. */
const STATIC_MARGIN = 1.05;

export interface Place {
  r: LengthM;
  cosTheta: number;
  sinTheta: number;
  phi: number;
}

export function place(r: LengthM, theta: number, phi = 0): Place {
  if (!Number.isFinite(theta) || !Number.isFinite(phi) || theta < 0 || theta > Math.PI) throw new RangeError('needs 0 <= theta <= pi');
  const cos = Math.cos(theta);
  return { r, cosTheta: Math.abs(cos) < IN_PLANE ? 0 : cos, sinTheta: Math.sin(theta), phi };
}

/**
 * Axes of the scene (y is the axis of the disk) to axes of the hole (z is). A cyclic permutation: the
 * orientation is kept, and phi is the azimuth of the camera.
 */
export const toHoleAxes = ([x, y, z]: Vec3): Vec3 => [z, x, y];
export const toSceneAxes = ([x, y, z]: Vec3): Vec3 => [y, z, x];

/** Where the camera of the scene is; its coordinates are in Schwarzschild radii. */
export function placeInScene(position: Vec3): Place {
  const [x, y, z] = toHoleAxes(position);
  const distance = Math.hypot(x, y, z);
  return place(rsToM(lengthRs(distance)), Math.acos(Math.max(-1, Math.min(1, z / distance))), Math.atan2(y, x));
}

export class ImpossibleObserver extends RangeError {}

export interface Observer extends Place {
  frame: Frame;
  spin: Spin;
  /** Velocity along phi with respect to the zero-angular-momentum observer, in units of c. */
  beta: number;
}

export const canStandStill = (at: Place, a: Spin): boolean => at.r >= STATIC_MARGIN * staticLimit(a, at.cosTheta);

export function observe(frame: Frame, at: Place, a: Spin): Observer {
  if (frame === 'principal') return principalObserver(at, a);
  if (!(at.r > horizon(a))) throw new ImpossibleObserver(`no observer at r = ${at.r} M: the horizon is at ${horizon(a)} M`);
  if (frame === 'zamo') return { ...at, frame, spin: a, beta: 0 };
  if (!canStandStill(at, a)) throw new ImpossibleObserver(`nothing stands still at r = ${at.r} M: the static limit is at ${staticLimit(a, at.cosTheta)} M`);
  const { sigma, delta, bigA, omega } = metricFunctions(at.r, at.cosTheta, a);
  return { ...at, frame, spin: a, beta: (-1 * omega * at.sinTheta * bigA) / (sigma * Math.sqrt(delta)) };
}

/**
 * Orthonormal frame of the observer: rows are e_t, e_r, e_theta, e_phi, columns their components on
 * (t, r, theta, phi).
 *
 * This TABLE is singular on the axis, because the coordinate phi is: its last column divides by sin(theta).
 * Nothing physical happens there. Observers stand on the axis and light crosses it like any other place;
 * `photonFrom` and `rays.ts` use forms that never divide by sin(theta), so neither needs this table.
 */
export function tetrad(o: Observer): Matrix4 {
  const { sigma, delta, bigA, omega } = metricFunctions(o.r, o.cosTheta, o.spin);
  const clock = Math.sqrt(bigA / (sigma * delta));
  const round = Math.sqrt(sigma / bigA) / o.sinTheta;
  const g = 1 / Math.sqrt(1 - o.beta * o.beta);
  // Zero-angular-momentum frame, BPT 3.2, then boost.
  const mix = (t: number, p: number): readonly [number, number, number, number] => [t * clock, 0, 0, t * omega * clock + p * round];
  return [mix(g, g * o.beta), [0, Math.sqrt(delta / sigma), 0, 0], [0, 0, 1 / Math.sqrt(sigma), 0], mix(g * o.beta, g)];
}

/**
 * The principal observer (Carter's frame) at the same place: angular velocity a / (r^2 + a^2). The two
 * principal rays, which neither turn back nor spiral, are straight ahead and straight behind it.
 */
export function principalObserver(at: Place, a: Spin): Observer {
  const { delta } = metricFunctions(at.r, at.cosTheta, a);
  if (!(at.r > horizon(a))) throw new ImpossibleObserver(`no observer at r = ${at.r} M: the horizon is at ${horizon(a)} M`);
  const { r, cosTheta, sinTheta, phi } = at;
  return { r, cosTheta, sinTheta, phi, frame: 'principal', spin: a, beta: (a * sinTheta * Math.sqrt(delta)) / (r * r + a * a) };
}

/** Line of sight in the frame of the observer. Need not be a unit vector. */
export interface Look {
  /** Towards increasing phi. */
  right: number;
  /** Towards decreasing theta: the upper pole. */
  up: number;
  /** Towards the hole. */
  forward: number;
}

/** A photon that reaches the observer, ready to be followed backwards. Energy at infinity is one. */
export interface Photon {
  /** Angular momentum along the axis, over energy. */
  lambda: number;
  /** Carter constant over energy squared. */
  eta: number;
  /** Energy measured by the observer. */
  localEnergy: number;
  /** 1 / r and its backward derivative in Mino time. */
  w: number;
  dw: number;
  /** Direction from the centre, on the unit sphere, and its backward derivative without dragging. */
  n: Vec3;
  dn: Vec3;
}

/** Momentum of a photon received with a local energy of one, along regular components. */
function received(o: Observer, look: Look): { pr: number; pTheta: number; along: number; atInfinity: number; sigma: number; delta: number } {
  const size = Math.hypot(look.right, look.up, look.forward);
  if (!Number.isFinite(size) || size === 0) throw new RangeError('the line of sight has no direction');
  const { sigma, delta, bigA, omega } = metricFunctions(o.r, o.cosTheta, o.spin);
  // Momentum in the frame of the observer, for a local energy of one: opposite to the line of sight.
  const pr = look.forward / size;
  const pTheta = look.up / size;
  const pPhi = -look.right / size;
  // To the zero-angular-momentum frame.
  const g = 1 / Math.sqrt(1 - o.beta * o.beta);
  const energy = g * (1 + o.beta * pPhi);
  const along = Math.sqrt(bigA / sigma) * g * (pPhi + o.beta); // p_phi / sin(theta), regular on the axis
  const atInfinity = Math.sqrt((sigma * delta) / bigA) * energy + omega * o.sinTheta * along;
  return { pr, pTheta, along, atInfinity, sigma, delta };
}

/**
 * Energy far away of a photon received with a local energy of one. Zero or negative only below the static
 * limit: such light cannot have come from the sky, nor `photonFrom` describe it.
 */
export const energyFarAway = (o: Observer, look: Look): number => received(o, look).atInfinity;

export function photonFrom(o: Observer, look: Look): Photon {
  const { pr, pTheta, along, atInfinity, sigma, delta } = received(o, look);
  if (!(atInfinity > 0)) throw new ImpossibleObserver('this photon has no positive energy far away: it cannot come from the sky or the disk');
  const vPhi = along / atInfinity;
  const vTheta = (Math.sqrt(sigma) * pTheta) / atInfinity;
  const { cosTheta: c, sinTheta: s } = o;
  const cp = Math.cos(o.phi);
  const sp = Math.sin(o.phi);
  return {
    lambda: s * vPhi,
    eta: vTheta * vTheta + c * c * (vPhi * vPhi - o.spin * o.spin),
    localEnergy: 1 / atInfinity,
    w: 1 / o.r,
    dw: (Math.sqrt(sigma * delta) * pr) / atInfinity / (o.r * o.r),
    n: [s * cp, s * sp, c],
    dn: [-(vTheta * c * cp - vPhi * sp), -(vTheta * c * sp + vPhi * cp), vTheta * s],
  };
}

/** The line of sight along which a photon is received: undoes `photonFrom`. */
export function lookOf(o: Observer, photon: Photon): Look {
  const { sigma, delta, bigA, omega } = metricFunctions(o.r, o.cosTheta, o.spin);
  const cp = Math.cos(o.phi);
  const sp = Math.sin(o.phi);
  const [x, y, z] = photon.dn;
  const vTheta = -(x * o.cosTheta * cp + y * o.cosTheta * sp - z * o.sinTheta);
  const vPhi = x * sp - y * cp;
  const energy = Math.sqrt(bigA / (sigma * delta)) * (1 - omega * photon.lambda);
  const pPhi = Math.sqrt(sigma / bigA) * vPhi;
  const g = 1 / Math.sqrt(1 - o.beta * o.beta);
  const local = g * (energy - o.beta * pPhi);
  return {
    right: (-g * (pPhi - o.beta * energy)) / local,
    up: vTheta / Math.sqrt(sigma) / local,
    forward: (photon.dw * o.r * o.r) / Math.sqrt(sigma * delta) / local,
  };
}

/** Line of sight given in the axes of the scene, for an observer placed with `placeInScene`. */
export function lookInScene(o: Observer, direction: Vec3): Look {
  const d = toHoleAxes(direction);
  const cp = Math.cos(o.phi);
  const sp = Math.sin(o.phi);
  const { cosTheta: c, sinTheta: s } = o;
  return {
    right: -d[0] * sp + d[1] * cp,
    up: -(d[0] * c * cp + d[1] * c * sp - d[2] * s),
    forward: -(d[0] * s * cp + d[1] * s * sp + d[2] * c),
  };
}
