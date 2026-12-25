/**
 * Puts the shader of the rotating hole together. The texture of the disk is that of the hole on screen, read in its
 * shader rather than copied: one truth, and a shader in production that nothing touches. Anything missing is an
 * error when the module is loaded, never a picture that is quietly wrong.
 */
import type { QualityLevel } from '@/core/quality';
import still from '@/shaders/blackhole.frag.glsl?raw';
import gas from '@/shaders/kerr-gas.glsl?raw';
import rays from '@/shaders/kerr-rays.glsl?raw';
import frame from '@/shaders/kerr.frag.glsl?raw';

/** A whole function of the shader in production. */
function shared(name: string): string {
  const found = new RegExp(`(?:^|\\n)(\\w+ ${name}\\([\\s\\S]*?\\n\\})`).exec(still)?.[1];
  if (!found) throw new Error(`blackhole.frag.glsl no longer has ${name}()`);
  return found;
}

/** Lines of the shader in production, from the one that starts with `first` to the one that starts with `last`. */
function lines(first: string, last: string): string {
  const all = still.split('\n');
  const from = all.findIndex((l) => l.trimStart().startsWith(first));
  const to = all.findIndex((l, i) => i >= from && l.trimStart().startsWith(last));
  if (from < 0 || to < 0) throw new Error(`blackhole.frag.glsl no longer has the lines from "${first}" to "${last}"`);
  return all.slice(from, to + 1).join('\n');
}

export const kerrShader = frame
  .replace(/^\/\/@rays$/m, () => rays)
  .replace(/^\/\/@gas$/m, () => gas)
  .replace(/^\/\/@shared (.+)$/m, (_, names: string) => names.split(' ').map(shared).join('\n\n'))
  .replace(/^ *\/\/@lines (.+) \.\. (.+)$/gm, (_, first: string, last: string) => lines(first, last));

/**
 * Step, close to an angle, and most steps a ray may take. No ray of the 55 296 of research/kerr/d/checks.mjs, seen
 * from 2 to 60 r_s, needs more than half of it: the budget is there for light that circles, and such light is then said
 * to be unknown. Nobody else pays for it. Twice that of phase D.2, which left two pixels without an answer at Low quality
 * and 0.998 (research/kerr/d3/lost.mjs).
 * Samples: rays across the edge of the shadow, for the pixels it crosses. Beyond eight little is left to gain
 * (research/kerr/d2/edge.mjs).
 */
export const KERR_STEPS: Record<QualityLevel, { step: number; budget: number; samples: number }> = {
  low: { step: 0.2, budget: 300, samples: 4 },
  medium: { step: 0.15, budget: 400, samples: 6 },
  high: { step: 0.1, budget: 600, samples: 8 },
  ultra: { step: 0.07, budget: 800, samples: 12 },
};
