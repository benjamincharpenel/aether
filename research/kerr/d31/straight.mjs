/**
 * "Light bends: off" follows light around a hole of a hundred thousandth of the mass. How straight is it? Every ray is
 * compared with a straight line, twice: in double precision with a very fine step, which leaves the approximation alone;
 * and in the shader, as the application runs it. At the worst places of the application: against the hole, from 2 r_s,
 * in the plane, at the poles, at both extreme rotations.
 *   node research/kerr/d31/straight.mjs      Results in units of a pixel of a screen 1080 pixels high, 40 degrees.
 */
import { createServer } from 'vite';
import { draw } from '../d/shade.mjs';
import { keep } from './open.mjs';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const [{ observe, place, photonFrom }, { trace }, { horizon }, { kerrView }, { KERR_STEPS }] = await Promise.all(['physics/kerr/observer', 'physics/kerr/rays', 'physics/kerr/metric', 'rendering/kerrView', 'rendering/kerrShader'].map((n) => server.ssrLoadModule(`/src/modules/singularity/${n}.ts`)));
await server.close();

const STRAIGHT = 1e-5; // KerrMaterial.ts
const PIXEL = (40 * Math.PI) / 180 / 1080;
const deg = Math.PI / 180;
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const angle = (a, b) => { const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return Math.atan2(Math.hypot(...c), dot(a, b)); };

/** Straight line from a place, along a line of sight, in the axes of the hole. Lengths in GM/c^2 of the real one. */
function line(r, theta, look) {
  const [s, c] = [Math.sin(theta), Math.cos(theta)];
  const size = Math.hypot(look.right, look.up, look.forward);
  // Azimuth zero: outwards is n, towards increasing theta e, towards increasing phi y.
  const [n, e] = [[s, 0, c], [c, 0, -s]];
  const d = [0, 1, 2].map((k) => (-look.forward * n[k] - look.up * e[k] + look.right * (k === 1 ? 1 : 0)) / size);
  const from = n.map((x) => x * r);
  const t = -from[2] / d[2];
  const along = -dot(from, d);
  return { d, from, impact: Math.sqrt(Math.max(0, r * r - along * along)), towards: along > 0, crossing: t > 0 && Number.isFinite(t) ? [0, 1, 2].map((k) => from[k] + t * d[k]) : null, t };
}

const summary = {}, rows = [];
const views = [], expected = [];
for (const spin of [-0.998, 0, 0.998]) for (const distance of [2, 3, 8, 23, 250]) for (const polar of [90, 87.5, 45, 0.5, 106]) {
  const [r, theta] = [2 * distance, polar * deg];
  const edge = horizon(spin) * 1.001;
  const o = observe('static', place(r / STRAIGHT, theta), spin);
  const looks = [];
  // Closest passages just outside the stop sphere, then farther out, all around; and the corners of a wide screen.
  for (const b of [1.0005, 1.01, 1.1, 1.5, 2.5, 5, 10]) for (let k = 0; k < 24; k++) {
    const sin = (edge * b) / r;
    if (sin >= 1) continue;
    const [across, turn] = [sin / Math.sqrt(1 - sin * sin), ((k + 0.37) * Math.PI) / 12];
    if (across < 1.2) looks.push({ right: across * Math.cos(turn), up: across * Math.sin(turn), forward: 1 });
  }
  for (const x of [-0.85, 0, 0.85]) for (const y of [-0.36, 0.11, 0.36]) if (Math.hypot(x, y) * r > edge * 1.05) looks.push({ right: x, up: y, forward: 1 });
  const view = kerrView(o, { stop: edge / STRAIGHT });
  views.push({ ...view, rays: looks.map((l) => { const s = Math.hypot(l.right, l.up, l.forward); return [l.right / s, l.up / s, l.forward / s, 0]; }) });
  expected.push(...looks.map((look) => ({ spin, distance, polar, r, look, edge, o, true: line(r, theta, look) })));
}

/** How far the crossing and the sky are from the straight ones, seen from the observer, in pixels. */
function compare(q, fate, sky, first) {
  const out = { impact: q.true.impact / q.edge };
  if (fate === 'escaped') out.sky = angle(sky, q.true.d) / PIXEL;
  const at = q.true.crossing;
  if (at && first) {
    const R = Math.hypot(...at);
    const seen = [first[0] * STRAIGHT * Math.cos(first[1]), first[0] * STRAIGHT * Math.sin(first[1]), 0];
    out.disk = Math.hypot(...seen.map((x, k) => x - at[k])) / R;
    out.moved = angle(seen.map((x, k) => x - q.true.from[k]), q.true.d) / PIXEL;
    out.radius = R / 2;
  }
  return out;
}
const precise = expected.map((q) => {
  const ray = trace(photonFrom(q.o, q.look), { step: 0.01, maxSteps: 4000, stop: q.edge / STRAIGHT });
  const c = ray.crossings[0];
  return { q, fate: ray.fate, ...compare(q, ray.fate, ray.sky, c && [c.r, c.phi]) };
});
const shaded = {};
for (const quality of ['low', 'high']) {
  const { step, budget } = KERR_STEPS[quality];
  const [[sky, first]] = await draw(views, { steps: [step], budget });
  // Lines of sight are padded to the longest list: rays of one observer follow each other without a gap in the output.
  shaded[quality] = expected.map((q, i) => { const j = 4 * i; const fate = ['escaped', 'captured', 'budget', 'not finite', 'bad start', 'hidden'][sky[j + 3]]; return { q, fate, ...compare(q, fate, [...sky.slice(j, j + 3)], first[j] > 0 ? [first[j], first[j + 1]] : null) }; });
}

for (const [name, list] of [['approximation, double precision', precise], ['shader, Low', shaded.low], ['shader, High', shaded.high]]) {
  const known = list.filter((x) => x.fate === 'escaped' || x.fate === 'captured');
  // Whether the ray meets the black disk at the centre must be what a straight line says.
  const wrong = known.filter((x) => (x.impact > 1 || !x.q.true.towards) !== (x.fate === 'escaped'));
  const take = (k, some = known) => { const v = some.filter((x) => x[k] !== undefined).sort((a, b) => a[k] - b[k]); const at = (p) => v[Math.min(v.length - 1, Math.floor(p * v.length))]?.[k]; const worst = v.at(-1); return { n: v.length, median: at(0.5), p99: at(0.99), max: worst?.[k], where: worst && { spin: worst.q.spin, distance: worst.q.distance, polar: worst.q.polar, impact: worst.impact, radius: worst.radius } }; };
  summary[name] = { rays: list.length, withoutAnswer: list.length - known.length, wrongSide: wrong.length, sky: take('sky'), crossingSeen: take('moved'), crossingRelative: take('disk'), crossingInTheDisk: take('moved', known.filter((x) => x.radius < 60)) };
}
for (const distance of [2, 3, 8, 23, 250]) for (const spin of [-0.998, 0, 0.998]) { const l = precise.filter((x) => x.q.distance === distance && x.q.spin === spin); rows.push({ distance, spin, sky: Math.max(...l.map((x) => x.sky ?? 0)), crossing: Math.max(...l.map((x) => x.moved ?? 0)), law: (4 * STRAIGHT) / (l[0].q.edge * PIXEL) }); }
keep('straight', { mass: STRAIGHT, pixel: PIXEL, summary, rows });
console.log(JSON.stringify(summary, (k, v) => (typeof v === 'number' ? Number(v.toPrecision(3)) : v), 1));
for (const r of rows) console.log(Object.entries(r).map(([k, v]) => `${k} ${Number(v.toPrecision(3))}`).join('  '));
