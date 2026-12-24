/** The TypeScript against inner.py, under 4 M. Writes results/inner-summary.json. */
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const load = (name) => server.ssrLoadModule(`/src/modules/singularity/physics/kerr/${name}.ts`);
const [{ observe, place, photonFrom }, { trace }, { verdict }] = await Promise.all(['observer', 'rays', 'shadow'].map(load));
await server.close();
const { until, rays } = JSON.parse(readFileSync(new URL('results/inner.json', import.meta.url), 'utf8'));
const out = { rays: rays.length, tangential: 0, verdict_wrong: 0, verdict_undecided: 0, trace_wrong: 0, trace_unresolved: 0, sky: [], first: [] };
for (const q of rays) {
  const photon = photonFrom(observe(q.frame, place(q.r, q.theta), q.spin), { right: q.look[0], up: q.look[1], forward: q.look[2] });
  if (q.look[2] === 0) out.tangential++;
  const { fate } = verdict(photon, q.spin);
  if (fate === 'undecided') out.verdict_undecided++;
  else if (fate !== q.fate) out.verdict_wrong++;
  const t = trace(photon, q.spin, { step: 0.02, maxSteps: 8000, until });
  if (t.fate === 'unresolved') out.trace_unresolved++;
  else if (t.fate !== q.fate) out.trace_wrong++;
  if (q.sky && t.sky) out.sky.push(Math.hypot(...t.sky.map((x, i) => x - q.sky[i])));
  if (q.first && t.crossings[0]) out.first.push(Math.abs(t.crossings[0].r / q.first[0] - 1));
}
for (const k of ['sky', 'first']) {
  const v = out[k].sort((a, b) => a - b);
  out[k] = { count: v.length, median: v[v.length >> 1], p99: v[Math.floor(0.99 * v.length)], worst: v.at(-1) };
}
writeFileSync(new URL('results/inner-summary.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
