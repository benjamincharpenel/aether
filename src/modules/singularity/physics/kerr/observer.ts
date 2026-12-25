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
import { heightAbove, heightBlur, horizon, metricFunctions, staticLimit, type Matrix4, type MetricFunctions } from './metric';

export type Vec3 = readonly [number, number, number];
export type Frame = 'static' | 'zamo' | 'principal';

/** Below this height over the plane of the disk, cos(theta) is taken for zero: cos(pi/2) is not, in floating point. */
const IN_PLANE = 1e-12;
/**
 * Lowest height above the horizon a place may be given, in GM/c^2: the depth to which the edge of the shadow has
 * been checked against another method. For Sagittarius A* it is 1e-70 m, far below the Planck length, where
 * general relativity itself has nothing left to say.
 */
export const LOWEST_HEIGHT = 1e-80;
/** Room kept above the static limit: the boost grows without bound there. */
const STATIC_MARGIN = 1.05;

/** Asked for where it cannot be, or cannot be known. */
export class ImpossibleObserver extends RangeError {}
/** Two halves of one situation that belong to two different holes. */
export class MismatchedSpin extends RangeError {}
/** Numbers that each make sense, and do not describe one place together. */
export class IncoherentPlace extends RangeError {}

/**
 * Height above a horizon. It means nothing without the hole it was measured from, nor without how well it is
 * known: the three travel together, and none can be replaced alone.
 */
export interface Height {
  readonly spin: Spin;
  readonly above: LengthM;
  /** Relative error of `above` that comes from the way the place was given, in units of 2^-53. */
  readonly blur: number;
}

export interface Place {
  readonly r: LengthM;
  readonly cosTheta: number;
  readonly sinTheta: number;
  readonly phi: number;
  /** Height above the horizon, when it is what was given; null when only r is known. */
  readonly height: Height | null;
}

export function place(r: LengthM, theta: number, phi = 0): Place {
  if (!Number.isFinite(r)) throw new ImpossibleObserver(`needs a finite radius: ${r}`);
  if (!Number.isFinite(theta) || !Number.isFinite(phi) || theta < 0 || theta > Math.PI) throw new RangeError('needs 0 <= theta <= pi');
  const cos = Math.cos(theta);
  return { r, cosTheta: Math.abs(cos) < IN_PLANE ? 0 : cos, sinTheta: Math.sin(theta), phi, height: null };
}

/**
 * A place given by its height above the horizon. Next to it, r and the radius of the horizon share all
 * their digits, and their difference has none left: the height must then be given, not deduced.
 */
export function placeAbove(above: LengthM, a: Spin, theta: number, phi = 0): Place {
  if (!numbers(above) || above < LOWEST_HEIGHT) throw new ImpossibleObserver(`needs a height of at least ${LOWEST_HEIGHT} M above the horizon: ${above}`);
  return { ...place((horizon(a) + above) as LengthM, theta, phi), height: { spin: a, above, blur: 0 } };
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

export interface Observer extends Place {
  readonly frame: Frame;
  readonly spin: Spin;
  /** Velocity along phi with respect to the zero-angular-momentum observer, in units of c. */
  readonly beta: number;
  /** Always known, and always that of `spin`. */
  readonly height: Height;
}

/** The radius and the height name one place twice: they agree to the rounding of one sum, or one was changed alone. */
const SAME = 4 * Number.EPSILON;

/**
 * Every one of these is a number, and finite. The types promise it, and a cast, a JSON file or a plain script can break
 * the promise: comparisons and sums would then quietly read null as 0 and "0" as 0. Number.isFinite converts nothing.
 */
const numbers = (...values: readonly unknown[]): boolean => values.every(Number.isFinite);

/** A radius and a direction, as every place has: theta goes from one pole to the other, so that its sine is never negative. */
function coherentDirection(at: Place): void {
  const { r, cosTheta, sinTheta, phi } = at;
  if (!numbers(r, cosTheta, sinTheta, phi)) throw new IncoherentPlace('the radius, the sine, the cosine and the azimuth of a place are finite numbers');
  if (!(Math.abs(cosTheta ** 2 + sinTheta ** 2 - 1) <= SAME)) throw new IncoherentPlace('these are not the sine and the cosine of one direction');
  if (sinTheta < 0) throw new IncoherentPlace('the sine of theta is negative: between the poles it never is, and the other side of the axis is an azimuth away');
}

/**
 * Lets through what describes one place around one hole. A copy with one field changed is a valid object of the
 * right type: only its numbers can tell. It costs a few sums per observer or photon, and nothing per step of a ray.
 * The height itself is never compared with r - r+, which has no digits left next to the horizon: the sum r+ + above
 * is, and any height too small to change it agrees with it.
 */
function coherent(at: Place, height: Height | undefined, a: Spin): void {
  coherentDirection(at);
  // Not null is not enough: a field may be missing altogether.
  if (!height || !numbers(height.spin, height.above, height.blur)) throw new IncoherentPlace('a height is three finite numbers: its spin, its value and its uncertainty');
  const { spin, above, blur } = height;
  if (spin !== a) throw new MismatchedSpin(`this place was measured from a hole of spin ${spin}, not ${a}: give its radius again, with place()`);
  // A place may round to the horizon itself, never to less: the rounding of a sum of positive numbers does not go below
  // the first of them.
  const edge = horizon(a);
  if (above < LOWEST_HEIGHT || blur < 0 || at.r < edge || Math.abs(edge + above - at.r) > SAME * at.r) throw new IncoherentPlace(`r = ${at.r} M is not ${above} M above a horizon at ${edge} M, known to ${blur}: make the place again, with place() or placeAbove()`);
}

/**
 * Height of a place above the horizon of a hole: the only way in for every observer. A height already there is
 * kept whole, with its error: a second conversion does not make it better known. One measured from another
 * hole is refused, not converted: next to a horizon the conversion would have no digits.
 */
function heightOf(at: Place, a: Spin): Height {
  if (at.height !== null) {
    coherent(at, at.height, a);
    return at.height;
  }
  coherentDirection(at);
  if (!numbers(a)) throw new IncoherentPlace(`not a spin: ${a}`);
  const above = heightAbove(at.r, a);
  if (!(above > 0)) throw new ImpossibleObserver(`no observer at r = ${at.r} M: the horizon is at ${horizon(a)} M`);
  return { spin: a, above, blur: heightBlur(above, a) };
}

/** Velocity of an observer of each kind at a place, with respect to the one without angular momentum (BPT 3.2 and Carter's frame). */
function velocity(frame: Frame, { r, sinTheta }: Place, a: Spin, { sigma, delta, bigA, omega }: MetricFunctions): number {
  switch (frame) {
    case 'zamo': return 0;
    case 'static': return (-1 * omega * sinTheta * bigA) / (sigma * Math.sqrt(delta));
    case 'principal': return (a * sinTheta * Math.sqrt(delta)) / (r * r + a * a);
    default: throw new IncoherentPlace(`no such observer: ${String(frame)}`);
  }
}

/** The hole as this observer finds it: the only way from an observer to the metric, for the shader too. */
export function metricAt(o: Observer): MetricFunctions {
  coherent(o, o.height, o.spin);
  if (!numbers(o.beta) || Math.abs(o.beta) >= 1) throw new IncoherentPlace(`an observer does not move at ${o.beta} times the speed of light`);
  const found = metricFunctions(o.r, o.cosTheta, o.spin, o.height.above);
  if (!Number.isFinite(found.bigA)) throw new ImpossibleObserver(`r = ${o.r} M is too far for these numbers: its fourth power overflows`);
  // The same formula from the same numbers: anything else was put there by hand.
  if (Math.abs(velocity(o.frame, o, o.spin, found) - o.beta) > SAME) throw new IncoherentPlace(`${o.beta} times the speed of light is not the velocity of the ${o.frame} observer here`);
  return found;
}

export const canStandStill = (at: Place, a: Spin): boolean => at.r >= STATIC_MARGIN * staticLimit(a, at.cosTheta);

export function observe(frame: Frame, at: Place, a: Spin): Observer {
  const height = heightOf(at, a);
  if (frame === 'static' && !canStandStill(at, a)) throw new ImpossibleObserver(`nothing stands still at r = ${at.r} M: the static limit is at ${staticLimit(a, at.cosTheta)} M`);
  const { r, cosTheta, sinTheta, phi } = at;
  return { r, cosTheta, sinTheta, phi, height, frame, spin: a, beta: velocity(frame, at, a, metricFunctions(r, cosTheta, a, height.above)) };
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
  const { sigma, delta, bigA, omega } = metricAt(o);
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
export const principalObserver = (at: Place, a: Spin): Observer => observe('principal', at, a);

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
  /** Of the hole it was received near. Its constants mean nothing around another: whoever follows it reads the spin here. */
  readonly spin: Spin;
  /** Angular momentum along the axis, over energy. */
  readonly lambda: number;
  /** Carter constant over energy squared. */
  readonly eta: number;
  /** Energy measured by the observer. */
  readonly localEnergy: number;
  /** Relative rounding error of the numbers below, in units of 2^-53: digits lost next to the horizon and to a vanishing energy. */
  readonly loss: number;
  /** 1 / r and its backward derivative in Mino time. */
  readonly w: number;
  readonly dw: number;
  /** Direction from the centre, on the unit sphere, and its backward derivative without dragging. */
  readonly n: Vec3;
  readonly dn: Vec3;
}

/** Momentum of a photon received with a local energy of one, along regular components. */
function received(o: Observer, look: Look): { pr: number; pTheta: number; along: number; atInfinity: number; loss: number; sigma: number; delta: number } {
  const size = numbers(look.right, look.up, look.forward) ? Math.hypot(look.right, look.up, look.forward) : NaN;
  if (!Number.isFinite(size) || size === 0) throw new RangeError('the line of sight has no direction');
  const { sigma, delta, bigA, omega } = metricAt(o);
  // Momentum in the frame of the observer, for a local energy of one: opposite to the line of sight.
  const pr = look.forward / size;
  const pTheta = look.up / size;
  const pPhi = -look.right / size;
  // To the zero-angular-momentum frame.
  const g = 1 / Math.sqrt(1 - o.beta * o.beta);
  const energy = g * (1 + o.beta * pPhi);
  const along = Math.sqrt(bigA / sigma) * g * (pPhi + o.beta); // p_phi / sin(theta), regular on the axis
  const lapse = Math.sqrt((sigma * delta) / bigA);
  const atInfinity = lapse * energy + omega * o.sinTheta * along;
  // What the two terms would add up to if nothing cancelled, over what they do add up to.
  const terms = g * (lapse * (1 + Math.abs(o.beta * pPhi)) + Math.abs(omega) * o.sinTheta * Math.sqrt(bigA / sigma) * (Math.abs(pPhi) + Math.abs(o.beta)));
  return { pr, pTheta, along, atInfinity, loss: o.height.blur + terms / Math.abs(atInfinity), sigma, delta };
}

/**
 * Energy far away of a photon received with a local energy of one. Zero or negative only below the static
 * limit: such light cannot have come from the sky, nor `photonFrom` describe it.
 */
export const energyFarAway = (o: Observer, look: Look): number => received(o, look).atInfinity;

export function photonFrom(o: Observer, look: Look): Photon {
  const { pr, pTheta, along, atInfinity, loss, sigma, delta } = received(o, look);
  if (!(atInfinity > 0)) throw new ImpossibleObserver('this photon has no positive energy far away: it cannot come from the sky or the disk');
  const vPhi = along / atInfinity;
  const vTheta = (Math.sqrt(sigma) * pTheta) / atInfinity;
  const { cosTheta: c, sinTheta: s } = o;
  const cp = Math.cos(o.phi);
  const sp = Math.sin(o.phi);
  return {
    spin: o.spin,
    lambda: s * vPhi,
    eta: vTheta * vTheta + c * c * (vPhi * vPhi - o.spin * o.spin),
    localEnergy: 1 / atInfinity,
    loss,
    w: 1 / o.r,
    dw: (Math.sqrt(sigma * delta) * pr) / atInfinity / (o.r * o.r),
    n: [s * cp, s * sp, c],
    dn: [-(vTheta * c * cp - vPhi * sp), -(vTheta * c * sp + vPhi * cp), vTheta * s],
  };
}

/** The line of sight along which a photon is received: undoes `photonFrom`. */
export function lookOf(o: Observer, photon: Photon): Look {
  if (photon.spin !== o.spin) throw new MismatchedSpin(`a photon received at spin ${photon.spin} is not seen by an observer at spin ${o.spin}`);
  const { sigma, delta, bigA, omega } = metricAt(o);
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
