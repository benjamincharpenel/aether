/** Phase D: what the processor prepares for the Kerr shader, and how that shader is put together. */
import { describe, expect, it } from 'vitest';
import { lastStableOrbit } from '@/core/physics/kerrOrbits';
import { lengthM, spin } from '@/core/physics/units';
import { QUALITY_PRESETS, type QualityLevel } from '@/core/quality';
import { horizon } from '@/modules/singularity/physics/kerr/metric';
import { lookInScene, observe, photonFrom, place, placeInScene, type Look } from '@/modules/singularity/physics/kerr/observer';
import { trace } from '@/modules/singularity/physics/kerr/rays';
import { KERR_STEPS, kerrShader } from '@/modules/singularity/rendering/kerrShader';
import { kerrView, lookMatrix, type KerrView } from '@/modules/singularity/rendering/kerrView';
import still from '@/shaders/blackhole.frag.glsl?raw';
import rays from '@/shaders/kerr-rays.glsl?raw';
import { showKerr, useDiagnostic } from '@/modules/singularity/diagnostic';

const SPINS = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998].map(spin);
const unit = ({ right, up, forward }: Look): Look => { const s = Math.hypot(right, up, forward); return { right: right / s, up: up / s, forward: forward / s }; };
/** receive() of kerr-rays.glsl, in double precision. */
const received = (v: KerrView, look: Look): { lambda: number; eta: number; energy: number; dw: number } => {
  const d = unit(look);
  const far = v.uFar[0] - v.uFar[1] * d.right;
  const vPhi = (v.uAlong[0] - v.uAlong[1] * d.right) / far;
  const vTheta = (v.uScales[0] * d.up) / far;
  const [, c, s] = v.uPlace;
  return { lambda: s * vPhi, eta: vTheta ** 2 + c * c * (vPhi ** 2 - v.uSpin ** 2), energy: 1 / far, dw: (v.uScales[1] * d.forward) / far };
};

describe('what the processor prepares', () => {
  it('gives the shader the photon of the observer, for every spin, place and frame', () => {
    for (const a of SPINS) for (const r of [4, 16, 46, 400]) for (const theta of [0, 0.4, 1.2, Math.PI / 2, 2.5]) for (const frame of ['static', 'zamo'] as const) {
      const o = observe(frame, place(lengthM(r), theta, 0.7), a);
      const v = kerrView(o);
      for (const look of [{ right: 0.3, up: -0.2, forward: 1 }, { right: -1, up: 0, forward: 0 }, { right: 0.1, up: 0.7, forward: -0.4 }]) {
        const [got, photon] = [received(v, look), photonFrom(o, look)];
        const size = 1 + photon.lambda ** 2 + Math.abs(photon.eta);
        expect(Math.abs(got.lambda - photon.lambda) / Math.sqrt(size)).toBeLessThan(1e-13);
        expect(Math.abs(got.eta - photon.eta) / size).toBeLessThan(1e-13);
        expect(Math.abs(got.energy / photon.localEnergy - 1)).toBeLessThan(1e-13);
        expect(Math.abs(got.dw - photon.dw)).toBeLessThan(1e-13);
      }
    }
  });

  it('gives an observer at rest one energy for all directions, without a rounding to spoil it', () => {
    for (const a of SPINS) {
      const v = kerrView(observe('static', place(lengthM(16), 1), a));
      expect(v.uFar[1]).toBe(0);
      expect(v.uFar[0]).toBeCloseTo(Math.sqrt(1 - 32 / (256 + (a * Math.cos(1)) ** 2)), 14);
      // Both horizons, whose product is a^2.
      expect(v.uHorizons[0]).toBe(horizon(a));
      expect(v.uHorizons[0] + v.uHorizons[1]).toBeCloseTo(2, 14);
    }
  });

  it('turns the axes of the scene into those of the observer', () => {
    const o = observe('static', placeInScene([3, 5, -8]), spin(0.9));
    const m = lookMatrix(o);
    const d = [0.2, -0.5, 0.8] as const;
    const row = (k: number): number => d.reduce((s, x, i) => s + x * (m[3 * i + k] ?? NaN), 0);
    const { right, up, forward } = lookInScene(o, d);
    [right, up, forward].forEach((x, k) => expect(row(k)).toBeCloseTo(x, 14));
    // The hole is straight ahead when one looks at it.
    const s = Math.hypot(3, 5, 8);
    const ahead = lookInScene(o, [-3 / s, -5 / s, 8 / s]);
    expect([ahead.right, ahead.up, ahead.forward].map((x) => Math.round(x * 1e12) / 1e12 + 0)).toEqual([0, 0, 1]);
  });
});

describe('the pole of the dragging, at the horizon', () => {
  it('no longer spoils the azimuth next to a nearly extreme hole: the defect of phase B', () => {
    // Seen from 2 r_s, light that crosses the disk at 1.24 to 1.6 M, just above a horizon at 1.06 M.
    const a = spin(0.998);
    const o = observe('static', place(lengthM(4), 1.05), a);
    const inner = lastStableOrbit(a);
    let seen = 0;
    let worst = 0;
    for (let i = 0; i < 30; i++) for (let j = 0; j < 30; j++) {
      const photon = photonFrom(o, { right: (i - 14.3) / 16, up: (j - 14.6) / 16, forward: 1 });
      const at = (step: number) => trace(photon, { step, maxSteps: 20000 }).crossings[0];
      const [rough, fine] = [at(0.1), at(0.005)];
      if (!rough || !fine || fine.r < inner || fine.r > 1.6) continue;
      seen++;
      worst = Math.max(worst, Math.abs(Math.atan2(Math.sin(rough.phi - fine.phi), Math.cos(rough.phi - fine.phi))));
    }
    expect(seen).toBeGreaterThan(15);
    // 4.7e-3 before, 1.3e-4 now. The bound is the criterion of docs/singularity-ii/VALIDATION.md, half a pixel.
    expect(worst).toBeLessThan(3.3e-4);
  });
});

describe('the Kerr shader, put together', () => {
  it('holds the light paths as they are checked, and the texture of the disk on screen, line for line', () => {
    expect(kerrShader).toContain(rays);
    expect(kerrShader).not.toMatch(/^\s*\/\/@/m);
    for (const name of ['blackbody', 'diskPattern', 'gridLine', 'cameraRay']) {
      const body = new RegExp(`\\n(\\w+ ${name}\\([\\s\\S]*?\\n\\})`).exec(still)?.[1];
      expect(kerrShader, name).toContain(body);
    }
    for (const line of ['float clumps = ', 'float filaments = ', 'float bands = ', 'float inner = ', 'float outer = ', 'float density = ', 'vec3 source = ']) {
      const [ours, theirs] = [kerrShader, still].map((s) => s.split('\n').filter((l) => l.trimStart().startsWith(line)));
      expect(ours, line).toHaveLength(1);
      expect(ours).toEqual(theirs);
    }
  });

  it('knows no setting of its own: nothing is tuned to look like rotation', () => {
    const artistic = (s: string): string[] => [...s.matchAll(/^uniform \S+ (u\w+);/gm)].map((m) => m[1] ?? '');
    const own = artistic(kerrShader).filter((u) => !artistic(still).includes(u));
    expect(own.toSorted()).toEqual(['uAlong', 'uBudget', 'uDragScale', 'uEnds', 'uFar', 'uHorizons', 'uInnerEdge', 'uKerrDisk', 'uLookAxes', 'uPlace', 'uScales', 'uShowUnknown', 'uSpin', 'uStep']);
  });

  it('never calls a ray captured because it ran out of steps', () => {
    expect(rays).toContain('Ray ray = Ray(OUT_OF_BUDGET, vec3(0.0), 0, 0);');
    expect(kerrShader).toMatch(/bool known = ray\.fate == ESCAPED \|\| ray\.fate == CAPTURED \|\| ray\.fate == HIDDEN;/);
    expect(kerrShader).toContain('if (!known && uShowUnknown > 0.5) color = vec3(4.0, 0.0, 4.0);');
  });

  it('has a step and a budget for each quality, finer as it rises', () => {
    const levels = Object.keys(QUALITY_PRESETS) as QualityLevel[];
    expect(Object.keys(KERR_STEPS)).toEqual(levels);
    const steps = levels.map((l) => KERR_STEPS[l]);
    for (const [i, { step, budget }] of steps.entries()) {
      expect(step).toBeLessThanOrEqual(0.2);
      const before = steps[i - 1];
      if (before) expect(step < before.step && budget > before.budget).toBe(true);
    }
  });
});

describe('the diagnostic access', () => {
  it('is closed by default, and takes only a spin of the model', () => {
    expect(useDiagnostic.getState().spin).toBeNull();
    showKerr(-0.998);
    expect(useDiagnostic.getState().spin).toBe(-0.998);
    expect(() => showKerr(1)).toThrow(RangeError);
    expect(() => showKerr(NaN)).toThrow(RangeError);
    showKerr(null);
    expect(useDiagnostic.getState().spin).toBeNull();
  });
});
