/**
 * CPU port of the ray integrator in `src/shaders/blackhole.frag.glsl`.
 *
 * It exists so that the scheme used on the GPU can be tested against exact results. Any change to
 * the integration in the shader must be mirrored here, and conversely.
 *
 * Method: with affine parameter normalised to unit energy, a Schwarzschild null geodesic drawn in
 * pseudo-Cartesian coordinates obeys x'' = -(3/2) h^2 x / |x|^5 with h = |x cross x'| (r_s = 1).
 * This is exact for the shape of the path; only the numerical integration is approximate.
 */
import { R_PHOTON_SPHERE } from './schwarzschild';

type Vec2 = [number, number];

const accel = (x: Vec2, h2: number): Vec2 => {
  const r2 = x[0] ** 2 + x[1] ** 2;
  const k = (-1.5 * h2) / (r2 * r2 * Math.sqrt(r2));
  return [k * x[0], k * x[1]];
};

const add = (a: Vec2, b: Vec2, k: number): Vec2 => [a[0] + b[0] * k, a[1] + b[1] * k];

/**
 * Bending accumulated along a straight line of impact parameter b, from abscissa s to infinity
 * (first-order weak field). From -infinity this gives the classical 2 r_s / b.
 */
export function weakDeflection(b: number, s: number): number {
  const r = Math.hypot(b, s);
  const oneMinus = s > 0 ? b / (r * (r + s)) : (1 - s / r) / b;
  return oneMinus - (s * b) / (2 * r ** 3);
}

export interface TraceResult {
  captured: boolean;
  /** Total bending angle of an escaping ray, radians. */
  deflection: number;
  steps: number;
}

/**
 * Traces a ray that comes from infinity with impact parameter b.
 * @param step step length as a fraction of the current radius
 * @param bound radius of the sphere inside which the path is integrated
 */
export function traceFromInfinity(b: number, step: number, bound: number, maxSteps = 1000): TraceResult {
  // The periapsis of the ray lies outside the sphere: first-order bending is enough.
  if (b >= bound / Math.sqrt(1 - 1 / bound)) return { captured: false, deflection: 2 / b, steps: 0 };

  // Entry state. The angle between ray and radius follows exactly from the conserved h = b; only
  // the bending accumulated before the sphere uses the weak-field formula. The position is then
  // deduced from the direction, which accounts for the sideways shift of the ray.
  const speed = Math.sqrt(1 + (b * b) / bound ** 3);
  const sin = Math.min(1, b / (bound * speed));
  const cos = Math.sqrt(1 - sin * sin);
  const before = 2 / b - weakDeflection(b, -bound * cos);
  const dir: Vec2 = [Math.cos(before), -Math.sin(before)];
  const away: Vec2 = [-dir[1], dir[0]];
  let x: Vec2 = [bound * (-cos * dir[0] + sin * away[0]), bound * (-cos * dir[1] + sin * away[1])];
  let v: Vec2 = [speed * dir[0], speed * dir[1]];
  const h2 = b * b;

  for (let i = 1; i <= maxSteps; i++) {
    const r = Math.hypot(...x);
    const inward = x[0] * v[0] + x[1] * v[1] < 0;
    if (r < R_PHOTON_SPHERE && inward) return { captured: true, deflection: NaN, steps: i };
    if (r > bound && !inward) {
      const s = (x[0] * v[0] + x[1] * v[1]) / Math.hypot(...v);
      const angle = -Math.atan2(v[1], v[0]);
      const turns = angle < -1e-3 ? angle + 2 * Math.PI : angle;
      return { captured: false, deflection: turns + weakDeflection(b, s), steps: i };
    }
    const dt = step * r;
    const k1 = accel(x, h2);
    const v2 = add(v, k1, dt / 2);
    const k2 = accel(add(x, v, dt / 2), h2);
    const v3 = add(v, k2, dt / 2);
    const k3 = accel(add(x, v2, dt / 2), h2);
    const v4 = add(v, k3, dt);
    const k4 = accel(add(x, v3, dt), h2);
    x = [
      x[0] + (dt / 6) * (v[0] + 2 * v2[0] + 2 * v3[0] + v4[0]),
      x[1] + (dt / 6) * (v[1] + 2 * v2[1] + 2 * v3[1] + v4[1]),
    ];
    v = [
      v[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      v[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    ];
  }
  // Rays still winding around the photon sphere are treated as captured, as in the shader.
  return { captured: true, deflection: NaN, steps: maxSteps };
}

/**
 * Exact bending angle by quadrature of the Schwarzschild orbit equation
 * (du/dphi)^2 = 1/b^2 - u^2 + u^3, for a ray with periapsis r0 > 1.5.
 */
export function exactDeflection(r0: number): { b: number; deflection: number } {
  const u0 = 1 / r0;
  const b = r0 / Math.sqrt(1 - u0);
  // u = u0 (1 - t^2) removes the inverse square root singularity at the periapsis.
  const n = 4000;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const w = 1 - t * t;
    // (1/b^2 - u^2 + u^3) / (u0^2 t^2), expanded analytically to stay finite at t = 0.
    const f = 1 + w - u0 * (1 + w + w * w);
    sum += 2 / Math.sqrt(f);
  }
  return { b, deflection: (2 * sum) / n - Math.PI };
}
