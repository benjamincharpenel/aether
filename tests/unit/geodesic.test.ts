import { describe, expect, it } from 'vitest';
import {
  exactDeflection,
  traceFromInfinity,
  weakDeflection,
} from '@/modules/singularity/physics/geodesic';
import { B_CRITICAL } from '@/modules/singularity/physics/schwarzschild';
import { QUALITY_PRESETS } from '@/core/quality';

const BOUND = 24;

describe('exact reference', () => {
  it('tends to 2 r_s / b, with the known second-order term, in the weak field', () => {
    const { b, deflection } = exactDeflection(2000);
    expect(deflection).toBeCloseTo(2 / b + (15 * Math.PI) / (16 * b * b), 7);
  });
});

describe.each(Object.entries(QUALITY_PRESETS))('integrator at %s quality', (_name, preset) => {
  const { rayStep: step, maxSteps } = preset;

  it('separates captured from escaping rays at the critical impact parameter', () => {
    expect(traceFromInfinity(B_CRITICAL * 0.998, step, BOUND, maxSteps).captured).toBe(true);
    expect(traceFromInfinity(B_CRITICAL * 1.002, step, BOUND, maxSteps).captured).toBe(false);
  });

  it.each([1.6, 1.8, 2, 3, 5, 10])('bends light like general relativity, periapsis %d r_s', (r0) => {
    const { b, deflection } = exactDeflection(r0);
    const traced = traceFromInfinity(b, step, BOUND, maxSteps);
    expect(traced.captured).toBe(false);
    expect(Math.abs(traced.deflection - (deflection % (2 * Math.PI)))).toBeLessThan(0.005);
  });
});

describe('weak-field closure outside the bounding sphere', () => {
  it('recovers the full 2 r_s / b from far behind', () => {
    expect(weakDeflection(30, -1e6)).toBeCloseTo(2 / 30, 8);
  });

  it('is continuous across the bounding sphere to less than one 1080p pixel (45 degree field)', () => {
    const edge = BOUND / Math.sqrt(1 - 1 / BOUND);
    const inside = traceFromInfinity(edge * 0.9999, 0.1, BOUND);
    const outside = traceFromInfinity(edge * 1.0001, 0.1, BOUND);
    expect(inside.steps).toBeGreaterThan(0);
    expect(outside.steps).toBe(0);
    expect(Math.abs(inside.deflection - outside.deflection)).toBeLessThan(Math.PI / 4 / 1080);
  });
});
