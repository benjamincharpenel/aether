/**
 * rays.ts against diagnostic.glsl where a ray starts on, or on either side of, the spheres where it stops;
 * and how many crossings lie beyond the three whose coordinates the shader keeps. Writes results/boundaries.json.
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { CODES, DIAGNOSTIC, shade } from './shade.mjs';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const load = (name) => server.ssrLoadModule(`/src/modules/singularity/physics/kerr/${name}.ts`);
const [{ observe, place, photonFrom }, { trace }] = await Promise.all(['observer', 'rays'].map(load));
await server.close();

const STEP = 0.1;
const LOOKS = [[0, 0, -1], [0, 0, 1], [0.6, 0.2, -1], [0.6, 0.2, 1], [1, 0, 0], [0, 1, 0], [-0.7, 0.4, 0], [1, 0.1, 1e-3], [1, 0.1, -1e-3]];
const both = async (rays, options) => {
  const [[sky, first, third]] = await shade(DIAGNOSTIC, rays, { steps: [STEP], ...options });
  return rays.map((q, i) => {
    let cpu;
    try {
      const photon = photonFrom(observe(q.frame, place(q.r, q.theta), q.spin), { right: q.look[0], up: q.look[1], forward: q.look[2] });
      const t = trace(photon, q.spin, { step: STEP, maxSteps: options.maxSteps ?? 4000, ...(options.until && { until: options.until }), ...(options.stop && { stop: options.stop }) });
      cpu = { fate: t.fate, steps: t.steps, sky: t.sky, crossings: t.crossings };
    } catch (e) {
      if (!/outside the space/.test(e.message)) throw e;
      cpu = { fate: 'invalid', steps: 0, sky: null, crossings: [] };
    }
    const j = i * 4;
    const positions = [[first[j], first[j + 1]], [first[j + 2], first[j + 3]], [third[j], third[j + 1]]];
    return { q, cpu, gpu: { fate: CODES[sky[j + 3]], steps: third[j + 3], sky: sky.slice(j, j + 3), count: third[j + 2], positions } };
  });
};

// 1. Boundaries. On the sphere, one part in 160 inside, and outside.
const groups = [];
for (const r of [2.5, 16]) for (const kind of ['until', 'stop']) for (const at of [1 - 1 / 160, 1, 1 + 1 / 160]) groups.push({ r, kind, at });
const rows = (await Promise.all([0, 1, 2].map(async (k) => {
  const out = [];
  for (const { r, kind, at } of groups.filter((_, i) => i % 3 === k)) {
    const rays = [0, 0.5, -0.998].flatMap((spin) => LOOKS.map((look) => ({ spin, r, theta: Math.PI / 2, frame: 'static', look })));
    for (const x of await both(rays, { [kind]: Math.fround(r * at), maxSteps: 1000 })) out.push({ kind, r, at, spin: x.q.spin, look: x.q.look, cpu: x.cpu.fate, gpu: x.gpu.fate, cpuSteps: x.cpu.steps, gpuSteps: x.gpu.steps });
  }
  return out;
}))).flat();
const different = rows.filter((x) => x.cpu !== x.gpu || Math.abs(x.cpuSteps - x.gpuSteps) > 1);
const tally = {};
for (const x of rows) { const key = `${x.kind} ${x.at < 1 ? 'inside' : x.at > 1 ? 'outside' : 'on'}`; (tally[key] ??= {})[x.cpu] = (tally[key][x.cpu] ?? 0) + 1; }

// 2. Crossings beyond the third: rays wound close to the edge, seen from above the plane.
const wound = [];
for (const spin of [0, 0.5, 0.9, 0.998]) for (const angle of [0.4, 1.4, 2.6, 4.2]) for (let e = 1; e <= 6; e++) for (const side of [-1, 1]) {
  const o = observe('static', place(46, 1.3), spin);
  const look = (x) => [Math.sin(x) * Math.cos(angle), Math.sin(x) * Math.sin(angle), Math.cos(x)];
  let [lo, hi] = [0, 0.4];
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const l = look(mid);
    if (trace(photonFrom(o, { right: l[0], up: l[1], forward: l[2] }), spin, { step: 0.05, maxSteps: 4000 }).fate === 'captured') lo = mid; else hi = mid;
  }
  wound.push({ spin, r: 46, theta: 1.3, frame: 'static', look: look(lo * (1 + side * 10 ** -e)) });
}
const found = await both(wound, {});
const many = found.filter((x) => x.cpu.crossings.length > 3);
const turn = (x) => Math.abs(Math.atan2(Math.sin(x), Math.cos(x)));
const kept = found.flatMap((x) => x.cpu.crossings.slice(0, 3).map((c, k) => ({ r: Math.abs(x.gpu.positions[k][0] / c.r - 1), phi: turn(x.gpu.positions[k][1] - c.phi) })));
const beyond = many.reduce((n, x) => n + x.cpu.crossings.length - 3, 0);
const out = {
  step: STEP, boundary_rays: rows.length, different, by_place: tally,
  wound_rays: found.length, more_than_three: many.length, crossings_beyond: beyond, most: Math.max(...found.map((x) => x.cpu.crossings.length)),
  other_count: found.filter((x) => x.cpu.crossings.length !== x.gpu.count).length,
  other_count_at: found.flatMap((x, i) => (x.cpu.crossings.length !== x.gpu.count ? [{ cpu: x.cpu.crossings.length, gpu: x.gpu.count, spin: x.q.spin, fate: x.cpu.fate, lastRadii: x.cpu.crossings.slice(-2).map((c) => c.r), shaderThird: x.gpu.positions[2][0], relativeDistanceToEdge: 10 ** -(1 + Math.floor((i % 12) / 2)) }] : [])),
  kept: kept.length, worst_kept_radius: Math.max(...kept.map((x) => x.r)), worst_kept_azimuth: Math.max(...kept.map((x) => x.phi)),
};
writeFileSync(new URL('results/boundaries.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
