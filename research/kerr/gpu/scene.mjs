/** Shared by the pictures and the benchmark: real shaders and tables of AETHER, for a page without a bundler. */
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import { newtonian } from '../../accretion/newtonian.mjs';
import { kerrMino, kerrSchild, production } from './shaders.mjs';

const root = new URL('../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

export async function ingredients() {
  const server = await createServer({ root: root.pathname, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  const { blackbodyRgb } = await server.ssrLoadModule('/src/core/physics/blackbody.ts');
  const [{ diskTable }, { spin, lengthM }] = await Promise.all(['modules/singularity/rendering/diskTable', 'core/physics/units'].map((p) => server.ssrLoadModule(`/src/${p}.ts`)));
  await server.close();
  // Profiles of the disk since phase C.2, by inner edge in r_s.
  const tables = Object.fromEntries([3, 6, 9].map((r) => { const t = diskTable(spin(0), lengthM(2 * r)); return [r, { values: Array.from(t.values), scale: t.scale, slack: t.slack }]; }));
  const blackbody = Array.from({ length: 256 }, (_, i) => blackbodyRgb(800 * 50 ** (i / 255))).flat().map((v) => +v.toFixed(5));
  const today = read('src/shaders/blackhole.frag.glsl');
  // The prototypes and the measures of phase A are made of the shader of that time.
  const source = newtonian(today);
  const es = (text) => '#version 300 es\n' + text;
  return {
    blackbody,
    tables,
    luts: JSON.parse(readFileSync(new URL('../results/disk-luts.json', import.meta.url), 'utf8')),
    shaders: {
      noise: es(read('src/shaders/noise-bake.frag.glsl')),
      production: es(production(source)),
      relativistic: es(today),
      productionNoRing: es(production(source, false)),
      mino: es(kerrMino(source)),
      schild: es(kerrSchild(source)),
    },
  };
}

/** Runs in the page, after runner.js: textures, and the settings of AETHER at its opening view. */
export const PAGE = `
window.kerrScene = (data) => {
  const k = window.kerr, gl = k.gl;
  const noise = k.target(512, 512, gl.RGBA8);
  k.draw(k.program('noise', data.shaders.noise), {}, noise);
  gl.bindTexture(gl.TEXTURE_2D, noise.t);
  const big = gl.createTexture();
  gl.bindFramebuffer(gl.FRAMEBUFFER, noise.f);
  gl.bindTexture(gl.TEXTURE_2D, big);
  gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 0, 0, 512, 512, 0);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const base = {
    uSky: k.emptySky(), uNoise: { t: big, kind: gl.TEXTURE_2D }, uBlackbody: k.row(data.blackbody, 3),
    uSkyRotation: [1, 0, 0, 0, 1, 0, 0, 0, 1], uBound: 20, uLensing: 1, uDoppler: 1, uRedshift: 1, uTime: 900, uDisk: 1,
    uRin: 3, uRout: 15, uThickness: 0.014, uOpticalDepth: 6 * 0.75 ** 2.2, uTemperature: 4700, uContrast: 0.85, uDiskGain: 1.35,
    uSkyGain: 1, uGrid: 0, uGuides: [0, 0],
  };
  const flux = {};
  const kerrValues = (a, step, steps) => ({ ...k.spin(a), uFlux: (flux[a] ??= k.row(data.luts[String(a)] ?? data.luts['0.0'], 1)), uStep: step, uMaxSteps: steps, uRin: k.isco(a) / 2 });
  return { base, kerrValues };
};`;
