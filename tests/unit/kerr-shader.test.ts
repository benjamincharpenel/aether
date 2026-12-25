/** Phase D: what the processor prepares for the Kerr shader, and how that shader is put together. */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lastStableOrbit } from '@/core/physics/kerrOrbits';
import { lengthM, spin } from '@/core/physics/units';
import { QUALITY_PRESETS, type QualityLevel } from '@/core/quality';
import { horizon } from '@/modules/singularity/physics/kerr/metric';
import { lookInScene, observe, photonFrom, place, placeInScene, type Look } from '@/modules/singularity/physics/kerr/observer';
import { trace } from '@/modules/singularity/physics/kerr/rays';
import { COMPARED_AT, compressionFor, STOPS, stopsFor, USUAL_LIGHT } from '@/modules/singularity/rendering/brightness';
import { diskTable, readTable } from '@/modules/singularity/rendering/diskTable';
import { KERR_STEPS, kerrShader } from '@/modules/singularity/rendering/kerrShader';
import { kerrView, lookMatrix, type KerrView } from '@/modules/singularity/rendering/kerrView';
import still from '@/shaders/blackhole.frag.glsl?raw';
import rays from '@/shaders/kerr-rays.glsl?raw';
import { activeSpin, chooseEngine, showKerr, useEngine } from '@/modules/singularity/engine';
import { useSingularity } from '@/modules/singularity/store';
import { useSettings } from '@/stores/settings';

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
    const computed = ['uAlong', 'uClock', 'uDragScale', 'uEnds', 'uFar', 'uHorizons', 'uInnerEdge', 'uKerrDisk', 'uLookAxes', 'uOrbits', 'uPlace', 'uScale', 'uScales', 'uSpin'];
    const [accuracy, diagnosis] = [['uBudget', 'uSamples', 'uStep'], ['uShow', 'uOpacity']];
    // The two treatments of phase D.2, each of them nothing at all by default, and nowhere near the light paths.
    const treatments = ['uCompression', 'uGain'];
    expect(own.toSorted()).toEqual([...computed, ...accuracy, ...diagnosis, ...treatments].toSorted());
    expect(rays).not.toMatch(/uGain|uCompression/);
    expect(kerrShader).toContain('if (uCompression != 1.0) flux = pow(flux, uCompression);');
    // Applied once, to the light of the picture, before any of the colours that say something about the computation.
    expect(kerrShader.match(/uGain/g)?.length).toBe(2);
    expect(kerrShader).toContain('color *= uGain;');
  });

  it('never calls a ray captured because it ran out of steps', () => {
    expect(rays).toContain('Ray ray = Ray(OUT_OF_BUDGET, vec3(0.0), 0, 0);');
    expect(kerrShader).toMatch(/bool known = ray\.fate == ESCAPED \|\| ray\.fate == CAPTURED \|\| ray\.fate == HIDDEN;/);
    expect(kerrShader).toContain('float lost = known ? 0.0 : 1.0;');
    // Painted last, over whatever the diagnostic says, and scaled by nothing.
    expect(kerrShader).toMatch(/\n {2}if \(unknown\) color = vec3\(4\.0, 0\.0, 4\.0\);\n {2}outColor = vec4\(color, uOpacity\);\n\}/);
  });

  it('writes its verdicts as numbers before any gain, exposure or colour: E-27', () => {
    const main = kerrShader.slice(kerrShader.indexOf('void main()'));
    const report = main.indexOf('if (uShow == REPORT) {');
    expect(report).toBeGreaterThan(0);
    expect(main.slice(report, main.indexOf('return;', report))).not.toMatch(/uGain|uCompression|color|light|uShow ==(?! REPORT)/);
    // Nothing that changes the look has been applied yet; and nothing after it can change a verdict.
    expect(main.slice(0, report)).not.toContain('uGain');
    expect(main.slice(report + 200)).not.toMatch(/\b(?:unknown|contradicted|undecided|smoothed|lost) [-+*]?= /);
  });

  it('tells a whole pixel from a partial one and from one without an answer, and watches from 3 % on', () => {
    const main = kerrShader.slice(kerrShader.indexOf('void main()'));
    expect(kerrShader).toMatch(/^#define LOST 0\.05 /m);
    expect(kerrShader).toMatch(/^#define WATCHED 0\.03 /m);
    expect(main).toContain('bool unknown = lost > LOST, partial = lost > 0.0 && !unknown, watched = lost >= WATCHED;');
    // The measuring output carries the light and the flags of the very same rays, before any gain; and no marks of colour.
    const measure = main.indexOf('if (uShow == MEASURE) {');
    expect(measure).toBeGreaterThan(main.indexOf('if (uShow == REPORT) {'));
    expect(measure).toBeLessThan(main.indexOf('color *= uGain;'));
    expect(main.slice(measure, main.indexOf('}', measure))).toContain('outColor = vec4(color, float(flags));');
  });

  it('has no measure left that reads a state from a colour: E-27, whole repository', () => {
    const scripts = readdirSync('research', { recursive: true, encoding: 'utf8' }).filter((f) => /\.m?js$/.test(f));
    expect(scripts.length).toBeGreaterThan(40);
    for (const f of scripts) {
      const code = readFileSync(`research/${f}`, 'utf8');
      // The one that shows the defect of phase D.2, and compares it with the report.
      if (f.endsWith('d3/counter.mjs')) { expect(code).toContain('stage.report'); continue; }
      // A component compared with one of those the diagnostic paints: 4, 0.45, or the ratio between them.
      expect(code, f).not.toMatch(/(?:===?|<|>) ?4\.?0?\b[^;\n]*(?:=== ?0|magenta)|0\.45\b[^;\n]*< ?0\.01|\b(?:magenta|amber)\b ?=/);
    }
    for (const f of ['d3/lost.mjs', 'd31/converge.mjs', 'd31/flicker.mjs', 'd2/pictures.mjs', 'd2/edge.mjs', 'd2/motion.mjs', 'd/pictures.mjs']) expect(readFileSync(`research/kerr/${f}`, 'utf8'), f).toMatch(/stage\.(?:report|measured)\(/);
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

describe('three ways of showing the brightness', () => {
  const compression = (a: number): number => compressionFor(diskTable(spin(a)));

  it('leaves the hole at rest, and every rotation against the disk, as they are computed', () => {
    for (const a of [0, -0.3, -0.9, -0.998]) expect(compression(a)).toBe(1);
  });

  it('softens the contrast more as the rotation grows, by half of what would erase it', () => {
    const steps = [0, 0.2, 0.5, 0.7, 0.9, 0.98, 0.998].map(compression);
    for (const [i, k] of steps.entries()) if (i > 0) expect(k).toBeLessThan(steps[i - 1] ?? 0);
    expect(steps.at(-1)).toBeCloseTo(0.41, 2);
    // At 10 r_s, in logarithm: exactly half-way between the computed brightness and that of the hole at rest.
    const at = (a: number): number => Math.log(readTable(diskTable(spin(a)), COMPARED_AT));
    for (const a of [0.5, 0.9, 0.998]) expect((compression(a) * at(a)) ** 2).toBeCloseTo(at(0) * at(a), 9);
    // The brightest ring stays the brightest, and as bright.
    expect(1 ** compression(0.998)).toBe(1);
    // A disk that starts beyond the ring of comparison has nothing to compare.
    expect(compressionFor(diskTable(spin(0.9), lengthM(22)))).toBe(1);
  });

  it('opens the camera by a written law, within bounds', () => {
    expect(stopsFor(USUAL_LIGHT)).toBe(0);
    expect(stopsFor(USUAL_LIGHT / 4)).toBeCloseTo(1.4, 12);
    expect(stopsFor(USUAL_LIGHT * 4)).toBeCloseTo(-1.4, 12);
    expect([stopsFor(0), stopsFor(1e-9), stopsFor(1e6)]).toEqual([STOPS[1], STOPS[1], STOPS[0]]);
    expect([stopsFor(NaN), stopsFor(Infinity)]).toEqual([0, 0]);
  });
});

describe('which engine draws, and what may be said of the rotation', () => {
  const ready = (): void => useEngine.setState({ status: 'ready', forced: null, doubt: false });

  it('has no rotation to measure while the engine without rotation draws, and keeps the one asked for', () => {
    for (const status of ['preparing', 'refused', 'failed'] as const) {
      useEngine.setState({ status, forced: null });
      useSingularity.getState().set({ spin: 0.9 });
      expect([activeSpin(), chooseEngine().drawing]).toEqual([0, 'schwarzschild']);
      // Asked for by name, an engine that is not there still does not draw.
      expect(chooseEngine('kerr').drawing).toBe('schwarzschild');
      expect(useSingularity.getState().spin).toBe(0.9);
    }
    ready();
    expect([activeSpin(), chooseEngine().drawing]).toEqual([0.9, 'kerr']);
    expect(chooseEngine('schwarzschild').drawing).toBe('schwarzschild');
    expect(activeSpin()).toBe(0);
    expect(chooseEngine(null).drawing).toBe('kerr');
  });

  it('takes from the console only a spin of the model and a treatment that exists', () => {
    ready();
    showKerr(-0.998);
    expect(activeSpin()).toBe(-0.998);
    expect(() => showKerr(1)).toThrow(RangeError);
    expect(() => showKerr(NaN)).toThrow(RangeError);
    expect(() => showKerr(0.9, { brightness: 'pretty' as 'fixed' })).toThrow(RangeError);
    expect(activeSpin()).toBe(-0.998);
    showKerr(0.9, { brightness: 'fixed', doubt: true });
    expect([activeSpin(), useSettings.getState().light, useEngine.getState().doubt]).toEqual([0.9, 'fixed', true]);
    showKerr(null);
    expect([activeSpin(), useEngine.getState().doubt]).toEqual([0, false]);
  });
});
