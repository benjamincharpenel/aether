import { describe, expect, it } from 'vitest';
import { directImpactParameter, impactParameterFrom } from '@/modules/singularity/physics/schwarzschild';

/** Angle swept by a ray of impact parameter b leaving radius r outwards, by quadrature. */
function sweptAngle(b: number, r: number, distance = Infinity): number {
  const n = 20000;
  let sum = 0;
  const span = 1 / r - 1 / distance;
  for (let i = 0; i < n; i++) {
    const u = 1 / distance + ((i + 0.5) / n) * span;
    sum += 1 / Math.sqrt(1 / (b * b) - u * u + u * u * u);
  }
  return (sum * span) / n;
}

describe('label placement', () => {
  it.each([
    [3, 60],
    [3, 85],
    [5.4, 60],
    [5.4, 80],
  ])('follows the exact ray from r = %d at %d degrees within 1.5 %%', (r, degrees) => {
    const psi = (degrees * Math.PI) / 180;
    // Exact impact parameter, by bisection on the swept angle.
    let lo = 0;
    let hi = r / Math.sqrt(1 - 1 / r) - 1e-9;
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2;
      if (sweptAngle(mid, r) < psi) lo = mid;
      else hi = mid;
    }
    expect(Math.abs(directImpactParameter(r, Math.cos(psi)) / lo - 1)).toBeLessThan(0.015);
  });

  it.each([20, 60])('accounts for an observer at %d r_s', (distance) => {
    for (const b of [2.4, 3, 3.5]) {
      const psi = sweptAngle(b, 3, distance);
      expect(Math.abs(impactParameterFrom(3, Math.cos(psi), distance) / b - 1)).toBeLessThan(0.02);
    }
  });
});
