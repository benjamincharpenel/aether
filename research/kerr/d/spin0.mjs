/**
 * Without rotation: the shader of the application today, the Kerr shader at spin zero, and the exact path, for the same
 * pixels. The exact path is rays.ts in double precision with a step ten times shorter, itself tested against the
 * quadrature of Schwarzschild. Writes results/spin0.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { firstCrossing } from '../../accretion/newtonian.mjs';
import { ingredients, PAGE } from '../gpu/scene.mjs';
import { shadeRays } from './shade.mjs';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (f) => server.ssrLoadModule(`/src/modules/singularity/${f}.ts`);
const [{ observe, place, photonFrom, toSceneAxes }, { trace }, { kerrView }, { shadowEdge }] = await Promise.all(['physics/kerr/observer', 'physics/kerr/rays', 'rendering/kerrView', 'physics/kerr/shadow'].map(load));
await server.close();
const [W, H] = [80, 50];
const VIEWS = { face: [82, 23], arch: [78, 12], vertical: [24, 30], far: [72, 62], edge: [87.5, 34], close: [82, 8], nearest: [70, 2] };
const spread = (values) => { const v = values.filter(Number.isFinite).sort((a, b) => a - b); const q = (p) => (v.length ? v[Math.min(v.length - 1, Math.floor(p * v.length))] : null); return { n: v.length, median: q(0.5), p95: q(0.95), p99: q(0.99), max: v.at(-1) ?? null }; };

const today = readFileSync(new URL('src/shaders/blackhole.frag.glsl', root), 'utf8');
// Where the disk of today takes its colour: a ray meets the layer over several steps, each with its own place in the
// plane. The mean of these places, weighted by what each step absorbs, over the first passage only.
const seen = firstCrossing(today).replace('outColor = vec4(firstRadius, 0.0, 0.0, 1.0);', 'outColor = uGrid > 0.5 ? vec4(dir, 1.0) : light.trans > 0.0 ? vec4(light.outDir, taken.x / max(taken.y, 1e-9)) : vec4(0.0, 0.0, 0.0, taken.x / max(taken.y, 1e-9));')
  .replace('float firstRadius = 0.0;', 'float firstRadius = 0.0; vec2 taken = vec2(0.0); int passage = 0;')
  .replace('  float tau = uOpticalDepth', '  if (column > 1e-3 && passage < 2) { passage = 1; taken += column * vec2(r, 1.0); } else if (passage == 1) passage = 2;\n  float tau = uOpticalDepth');
if (!seen.includes('taken += column')) throw new Error('the shader of today has changed')
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.addScriptTag({ content: readFileSync(new URL('../gpu/runner.js', import.meta.url), 'utf8') + PAGE });
const data = await ingredients();
const drawn = await page.evaluate(([d, source, views, W, H]) => {
  const k = window.kerr;
  k.start();
  const { base } = window.kerrScene(d);
  const { values, scale, slack } = d.tables[3];
  const gl = k.gl, t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, values.length, 1, 0, gl.RED, gl.FLOAT, new Float32Array(values));
  for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, side, gl.NEAREST);
  const to = k.target(W, H);
  const run = (name, more) => { k.draw(k.program('seen', '#version 300 es\n' + source), { ...base, uDiskTable: { t, kind: gl.TEXTURE_2D }, uDiskScale: scale, uDiskSlack: slack, uOpticalDepth: 0, ...k.view((name[0] * Math.PI) / 180, name[1], W, H), ...more }, to); return Array.from(k.read(to)); };
  return Object.fromEntries(Object.entries(views).map(([id, v]) => [id, { dir: run(v, { uRayStep: 0.11, uMaxSteps: 150, uGrid: 1 }), low: run(v, { uRayStep: 0.2, uMaxSteps: 72 }), high: run(v, { uRayStep: 0.11, uMaxSteps: 150 }), ultra: run(v, { uRayStep: 0.08, uMaxSteps: 220 }) }]));
}, [data, seen, VIEWS, W, H]);
await browser.close();

const out = {};
for (const [id, [polar, distance]] of Object.entries(VIEWS)) {
  const theta = (polar * Math.PI) / 180;
  const o = observe('static', place(2 * distance, theta, 0.55), 0);
  // Directions as the shader made them, in the axes of the scene, then in those of the observer.
  const c = Math.cos(0.55), s = Math.sin(0.55), ct = o.cosTheta, st = o.sinTheta;
  const looks = Array.from({ length: W * H }, (_, i) => { const [x, y, z] = drawn[id].dir.slice(4 * i, 4 * i + 3); const d = [z, x, y]; return [-d[0] * s + d[1] * c, -(d[0] * ct * c + d[1] * ct * s - d[2] * st), -(d[0] * st * c + d[1] * st * s + d[2] * ct)]; });
  const exact = looks.map(([right, up, forward]) => { const t = trace(photonFrom(o, { right, up, forward }), { step: 0.01, maxSteps: 20000 }); return { fate: t.fate, sky: t.sky && toSceneAxes(t.sky), r: t.crossings[0]?.r / 2 }; });
  const edge = shadowEdge(o, 0).opening;
  const near = looks.map(([r, u, f]) => Math.abs(Math.atan2(Math.hypot(r, u), f) / edge - 1));
  const list = looks.map((look) => ({ spin: 0, r: 2 * distance, theta, frame: 'static', look }));
  const kerr = await shadeRays(list, { observe, place, kerrView }, { steps: [0.2, 0.1, 0.07] });
  const judge = (at) => {
    const rows = exact.map((e, i) => ({ e, g: at(i), near: near[i] }));
    const both = rows.filter((r) => r.e.fate === 'escaped' && r.g.fate === 'escaped');
    const sky = (some) => spread(some.map((r) => Math.hypot(...r.g.sky.map((x, k) => x - r.e.sky[k]))));
    return { rays: rows.length, wrong: rows.filter((r) => r.g.fate !== r.e.fate).length, wrongFar: rows.filter((r) => r.g.fate !== r.e.fate && r.near > 1e-3).length, sky: sky(both), skyFar: sky(both.filter((r) => r.near > 0.02)),
      disk: spread(rows.filter((r) => r.e.r > 3.3 && r.e.r < 14.5 && r.g.r > 0).map((r) => Math.abs(r.g.r / r.e.r - 1))), diskMissed: rows.filter((r) => r.e.r > 3.3 && r.e.r < 14.5 && !(r.g.r > 0)).length };
  };
  const old = (q) => (i) => { const v = drawn[id][q].slice(4 * i, 4 * i + 4); const far = Math.hypot(v[0], v[1], v[2]) > 0.5; return { fate: far ? 'escaped' : 'captured', sky: v.slice(0, 3), r: v[3] }; };
  // The azimuth of the camera, 0.55, was left out of the list above: it only turns the result.
  const turn = ([x, y, z]) => toSceneAxes([x * c - y * s, x * s + y * c, z]);
  const now = (n) => (i) => { const [sky, first, third] = kerr[n]; const f = sky[4 * i + 3]; return { fate: f === 0 ? 'escaped' : f === 1 ? 'captured' : 'unresolved', sky: turn(sky.slice(4 * i, 4 * i + 3)), r: third[4 * i + 2] > 0 ? first[4 * i] / 2 : 0 }; };
  out[id] = { polar, distance, today: { low: judge(old('low')), high: judge(old('high')), ultra: judge(old('ultra')) }, kerr: { low: judge(now(0)), high: judge(now(1)), ultra: judge(now(2)) } };
  for (const who of ['today', 'kerr']) for (const q of ['low', 'high']) { const r = out[id][who][q]; const f = (x) => (x === null ? '-' : x.toExponential(1)); console.log(id.padEnd(9), who.padEnd(6), q.padEnd(5), 'mal classés', r.wrong, `(${r.wrongFar} loin)`, 'ciel', f(r.sky.median), f(r.sky.p99), f(r.sky.max), '| loin du bord', f(r.skyFar.median), f(r.skyFar.max), '| disque', r.disk.n, f(r.disk.median), f(r.disk.p99), f(r.disk.max), 'manqués', r.diskMissed); }
}
writeFileSync(new URL('results/spin0.json', import.meta.url), JSON.stringify(out, null, 1));
