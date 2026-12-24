/**
 * The light paths of the application's Kerr shader, in single precision, where the matrix of phase B does not go:
 * a new draw, observers under 4 M, the very edge of the shadow, the real rounding, the budget of steps, the gas and
 * the invariants. Writes results/checks.json. Usage: node research/kerr/d/checks.mjs [name of a part]
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { draw, shadeRays, VALIDATE } from './shade.mjs';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (f) => server.ssrLoadModule(`/src/${f}.ts`);
const kerr = (f) => load(`modules/singularity/physics/kerr/${f}`);
const [{ observe, place, photonFrom, principalObserver, lookOf }, { shadowEdge, verdict, barrier, sphericalOrbit }, { horizon }, { kerrView }, { diskTable, readTable }, orbits] = await Promise.all([kerr('observer'), kerr('shadow'), kerr('metric'), load('modules/singularity/rendering/kerrView'), load('modules/singularity/rendering/diskTable'), load('core/physics/kerrOrbits')]);
await server.close();
const tools = { observe, place, kerrView };

export const spread = (values) => {
  const v = values.filter(Number.isFinite).sort((a, b) => a - b);
  const q = (p) => (v.length ? v[Math.min(v.length - 1, Math.max(0, Math.ceil(p * v.length) - 1))] : null);
  return { n: v.length, median: q(0.5), p95: q(0.95), p99: q(0.99), max: q(1) };
};
const angle = (x) => Math.abs(Math.atan2(Math.sin(x), Math.cos(x)));
const FATES = ['escaped', 'captured', 'budget', 'not finite', 'bad start', 'hidden'];
/** Reads the outputs of validate.glsl for ray i. */
const rayAt = ([sky, first, third, guess, shift], i) => {
  const j = 4 * i;
  return { fate: FATES[sky[j + 3]], sky: sky.slice(j, j + 3), crossings: [[first[j], first[j + 1]], [first[j + 2], first[j + 3]], [third[j], third[j + 1]]].slice(0, third[j + 2]), count: third[j + 2], steps: third[j + 3], verdict: ['escaped', 'captured', 'undecided'][guess[j]], margin: guess[j + 1], shift: [shift[j], shift[j + 1]], tilt: shift[j + 2], path: shift[j + 3] };
};
/** Every kind of answer counted apart: a ray without an answer is never a success. */
const tally = (rows) => ({
  rays: rows.length, right: rows.filter((r) => r.got.fate === r.truth).length,
  wrong: rows.filter((r) => ['escaped', 'captured'].includes(r.got.fate) && r.got.fate !== r.truth).length,
  budget: rows.filter((r) => r.got.fate === 'budget').length, invalid: rows.filter((r) => ['not finite', 'bad start'].includes(r.got.fate)).length,
  verdict: { right: rows.filter((r) => r.got.verdict === r.truth).length, wrong: rows.filter((r) => r.got.verdict !== 'undecided' && r.got.verdict !== r.truth).length, undecided: rows.filter((r) => r.got.verdict === 'undecided').length },
});
const looksAt = (o, right, up, forward) => photonFrom(o, { right, up, forward });

const parts = {
  /** A new draw, made after the shader. */
  async fresh() {
    const meta = JSON.parse(readFileSync(new URL('results/fresh.json', import.meta.url)));
    const raw = readFileSync(new URL('results/fresh.bin', import.meta.url));
    const data = new Float64Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
    const at = Object.fromEntries(meta.columns.map((n, i) => [n, i]));
    const rays = Array.from({ length: meta.rays }, (_, i) => { const g = (n) => data[i * meta.columns.length + at[n]]; return { spin: g('spin'), r: g('r_obs'), theta: g('theta'), frame: 'static', look: [g('right'), g('up'), g('forward')], g }; });
    // The reference is trusted where its two step sizes agree; its fate, where the analytic verdict in double precision agrees.
    const analytic = rays.map((q) => verdict(looksAt(observe('static', place(q.r, q.theta), q.spin), ...q.look)).fate);
    const contested = rays.filter((q, i) => analytic[i] !== FATES[q.g('fate')]);
    const steps = [0.2, 0.1, 0.05];
    const images = await shadeRays(rays, tools, { steps, until: meta.until });
    return Object.fromEntries(steps.map((step, s) => {
      const rows = rays.map((q, i) => ({ q, got: rayAt(images[s], i), truth: FATES[q.g('fate')], sure: analytic[i] === FATES[q.g('fate')] })).filter((r) => r.sure);
      const far = rows.filter((r) => r.q.g('closest_to_critical') > 1e-3);
      const sky = (list) => spread(list.filter((r) => r.truth === 'escaped' && r.got.fate === 'escaped' && r.q.g('sky_error') < 1e-7).map((r) => Math.hypot(...r.got.sky.map((x, k) => x - r.q.g(`sky_${'xyz'[k]}`)))));
      const hits = (list) => list.flatMap((r) => r.got.crossings.map((c, k) => ({ c, k, r })).filter(({ k, r }) => k < r.q.g('crossings') && r.q.g(`cross_error${k}`) < 1e-7 && r.q.g(`r${k}`) >= orbits.lastStableOrbit(r.q.spin) && r.q.g(`r${k}`) <= 60).map(({ c, k, r }) => Math.hypot(c[0] / r.q.g(`r${k}`) - 1, angle(c[1] - r.q.g(`phi${k}`)))));
      const band = (b) => rows.filter((r) => r.q.g('band') === b);
      return [step, { contestedReferences: contested.length, all: tally(rows), farFromEdge: tally(far), otherCount: rows.filter((r) => Math.min(4, r.got.count) !== r.q.g('crossings')).length,
        sky: { field: sky(band(1)), whole: sky(band(0)), edge: sky(band(2)), far: sky(far) }, disk: { field: spread(hits(band(1))), whole: spread(hits(band(0))), edge: spread(hits(band(2))) } }];
    }));
  },

  /** Observers from 1.05 horizon radii to 4 M, a third of the rays starting tangentially. */
  async inner() {
    const { until, rays } = JSON.parse(readFileSync(new URL('../b/results/inner.json', import.meta.url)));
    const list = rays.toSorted((a, b) => a.spin - b.spin || a.theta - b.theta || a.r - b.r || a.frame.localeCompare(b.frame));
    const steps = [0.1, 0.05];
    const images = await shadeRays(list, tools, { steps, until });
    return Object.fromEntries(steps.map((step, s) => {
      const rows = list.map((q, i) => ({ q, got: rayAt(images[s], i), truth: q.fate }));
      const part = (keep) => { const some = rows.filter(keep); return { ...tally(some), sky: spread(some.filter((r) => r.q.sky && r.got.fate === 'escaped').map((r) => Math.hypot(...r.got.sky.map((x, k) => x - r.q.sky[k])))), first: spread(some.filter((r) => r.q.first && r.got.crossings[0]).map((r) => Math.abs(r.got.crossings[0][0] / r.q.first[0] - 1))) }; };
      return [step, { all: part(() => true), tangential: part((r) => r.q.look[2] === 0), wrongRays: rows.filter((r) => r.got.fate !== r.truth).map((r) => ({ spin: r.q.spin, r: r.q.r, frame: r.q.frame, look: r.q.look, truth: r.truth, got: r.got.fate, verdict: r.got.verdict })).slice(0, 20) }];
    }));
  },

  /** Closer and closer to the edge of the shadow, on both sides: what single precision still tells. */
  async edge() {
    const OFFSETS = [1e-2, 1e-3, 1e-4, 3e-5, 1e-5, 3e-6, 1e-6, 3e-7, 1e-7];
    const rays = [];
    for (const spin of [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998]) for (const r of [4, 16, 46, 120]) for (const deg of [1, 40, 75, 89.5]) {
      const o = observe('static', place(r, (deg * Math.PI) / 180), spin);
      const principal = principalObserver(o, spin);
      for (let k = 0; k < 8; k++) {
        const angle = 0.2 + (k * Math.PI) / 4;
        const { opening } = shadowEdge(principal, angle);
        for (const e of OFFSETS) for (const side of [-1, 1]) {
          const x = opening * (1 + side * e);
          const look = lookOf(o, photonFrom(principal, { right: Math.sin(x) * Math.cos(angle), up: Math.sin(x) * Math.sin(angle), forward: Math.cos(x) }));
          rays.push({ spin, r, theta: (deg * Math.PI) / 180, frame: 'static', look: [look.right, look.up, look.forward], e, truth: side < 0 ? 'captured' : 'escaped' });
        }
      }
    }
    const steps = [0.2, 0.1, 0.05];
    const images = await shadeRays(rays, tools, { steps, budget: 1000 });
    return Object.fromEntries(steps.map((step, s) => [step, OFFSETS.map((e) => ({ offset: e, ...tally(rays.map((q, i) => ({ q, got: rayAt(images[s], i), truth: q.truth })).filter((r) => r.q.e === e)) }))]));
  },

  /** What the verdict of the shader compares, against the same in double precision: units of 2^-24 over the loss. */
  async rounding() {
    let seed = 11;
    const random = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
    const rays = [];
    for (let n = 0; n < 600; n++) {
      const spin = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998][Math.floor(random() * 7)];
      const r = horizon(spin) * (1 + 10 ** (random() * 4 - 2)), theta = random() < 0.2 ? Math.PI / 2 : random() * Math.PI;
      const frame = random() < 0.5 && r > 2.2 ? 'static' : 'zamo';
      for (let k = 0; k < 20; k++) {
        const angle = random() * 2 * Math.PI, forward = random() < 0.33 ? (random() < 0.5 ? 0 : 10 ** (-6 * random()) * (random() < 0.5 ? -1 : 1)) : random() * 2 - 1;
        const across = Math.sqrt(1 - forward * forward);
        // Given to both as single precision numbers: the error of the direction is not that of the calculation.
        const look = [across * Math.cos(angle), across * Math.sin(angle), forward].map(Math.fround);
        let photon;
        try { photon = looksAt(observe(frame, place(r, theta), spin), ...look); } catch { continue; }
        rays.push({ spin, r, theta, frame, look, photon });
      }
    }
    const source = VALIDATE.replace('float unit = ROUNDING * p.loss', () => 'probe = vec4(speed, h, (p.w + at) * root, p.loss); float unit = ROUNDING * p.loss').replace('Verdict verdict(Photon p) {', () => 'vec4 probe = vec4(-1.0);\nVerdict verdict(Photon p) {').replace(/outVerdict = [^;]*;/, () => 'outVerdict = probe;');
    const views = [];
    let last = '';
    for (const q of rays) { const key = [q.spin, q.r, q.theta, q.frame].join(); if (key !== last) views.push({ ...kerrView(observe(q.frame, place(q.r, q.theta), q.spin)), rays: [] }); last = key; views.at(-1).rays.push(q.look); }
    const [[, , , probe]] = await draw(views, { steps: [0.2], budget: 1, source });
    const errors = [];
    rays.forEach((q, i) => {
      const [speed, h, , loss] = probe.slice(4 * i, 4 * i + 4);
      const b = barrier(q.photon, q.spin);
      if (!b || speed < 0) return;
      const d = q.photon.w - b.w, k = (q.photon.lambda - q.spin) ** 2 + q.photon.eta, c = q.spin * q.spin * q.photon.eta;
      const root = Math.sqrt(Math.max(0, b.curvature + d * (2 * k - c * (4 * b.w + d))));
      const exact = [Math.abs(q.photon.dw), Math.abs(d) * root, (q.photon.w + b.w) * root];
      errors.push({ units: (Math.abs(speed - exact[0]) + Math.abs(h - exact[1])) / (exact[0] + exact[1] + exact[2]) / 2 ** -24 / loss, spin: q.spin, r: q.r, loss });
    });
    errors.sort((a, b) => b.units - a.units);
    return { unit: '2^-24, over the loss of the photon', bound: 64, spread: spread(errors.map((e) => e.units)), fromFourM: spread(errors.filter((e) => e.r >= 4).map((e) => e.units)), worst: errors.slice(0, 5) };
  },

  /** Share of rays not finished, by number of steps allowed: rays of an image, and rays glued to the edge. */
  async budget() {
    const rays = [];
    for (const spin of [-0.998, -0.5, 0, 0.5, 0.9, 0.998]) for (const r of [4, 16, 46, 120]) for (const deg of [1, 40, 75, 89.5]) for (let y = 0; y < 18; y++) for (let x = 0; x < 32; x++) {
      const [u, v] = [((x + 0.5) / 16 - 1) * 0.647, ((y + 0.5) / 9 - 1) * 0.364];
      rays.push({ spin, r, theta: (deg * Math.PI) / 180, frame: 'static', look: [u, v, 1] });
    }
    const steps = [0.2, 0.15, 0.1, 0.07, 0.05];
    const images = await shadeRays(rays, tools, { steps });
    return Object.fromEntries(steps.map((step, s) => { const n = rays.map((_, i) => images[s][2][4 * i + 3]); return [step, { ...spread(n), mean: n.reduce((a, b) => a + b, 0) / n.length, over: Object.fromEntries([40, 60, 80, 110, 150, 200, 300, 400].map((b) => [b, n.filter((x) => x > b).length / n.length])) }]; }));
  },

  /** Frequency ratio and flux of the disk, at the radii where the rays land. */
  async gas() {
    const out = { frequency: [], flux: [], worstFlux: 0 };
    for (const spin of [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998]) {
      const views = [], rays = [];
      const inner = orbits.lastStableOrbit(spin);
      for (const r of [4, 16, 46]) for (const deg of [20, 60, 85]) {
        const o = observe('static', place(r, (deg * Math.PI) / 180), spin);
        const list = Array.from({ length: 400 }, (_, i) => [((i % 20) / 9.5 - 1) * 0.6, (Math.floor(i / 20) / 9.5 - 1) * 0.36, 1]);
        views.push({ ...kerrView(o), rays: list });
        for (const l of list) rays.push(looksAt(o, ...l));
      }
      const [image] = await draw(views, { steps: [0.1] });
      rays.forEach((photon, i) => { const got = rayAt(image, i); got.crossings.slice(0, 2).forEach(([r], k) => { if (r >= inner && r < 60) out.frequency.push(Math.abs(got.shift[k] / orbits.frequencyRatio(r, spin, photon.lambda, photon.localEnergy) - 1)); }); });
      // The flux alone, on rings from the edge outwards.
      for (const edge of [1, 1.5]) {
        const table = diskTable(spin, inner * edge);
        const radii = Array.from({ length: 512 }, (_, i) => Math.fround(table.inner * (1 + 10 ** (-6 + (7 * i) / 511))));
        const source = VALIDATE.replace(/void main\(\) \{[\s\S]*$/, () => `uniform float uTable[256];
float tableAt(int i) { return uTable[i]; }
void main() { float r = texelFetch(uLook, ivec2(gl_FragCoord.xy), 0).x; outSky = vec4(kerrDiskFlux(r)); outFirst = outThird = outVerdict = outShift = vec4(0.0); }`).replace(/texelFetch\(uKerrDiskTable, ivec2\((i|i \+ 1), 0\), 0\)\.r/g, 'tableAt($1)').replace('textureSize(uKerrDiskTable, 0).x', '256').replace('float tableAt(int i) { return uTable[i]; }', '').replace('uniform float uTable[256];', '').replace('uniform highp sampler2D uKerrDiskTable;', 'uniform float uTable[256];\nfloat tableAt(int i) { return uTable[i]; }\n//');
        const [[flux]] = await draw([{ uSpin: spin, uKerrDisk: [table.inner, table.scale, table.slack], 'uTable[0]': [], rays: radii.map((r) => [r, 0, 0]) }], { steps: [0.1], source: source.replace('uniform float uTable[256];', `const float uTable[256] = float[256](${Array.from(table.values, (v) => { const t = v.toPrecision(9); return /[.e]/.test(t) ? t : `${t}.0`; }).join(',')});`) });
        radii.forEach((r, i) => { const exact = readTable(table, r); out.flux.push(Math.abs(flux[4 * i] / exact - 1)); out.worstFlux = Math.max(out.worstFlux, Math.abs(flux[4 * i] - exact)); });
      }
    }
    return { frequencyRatio: spread(out.frequency), fluxRelative: spread(out.flux), fluxAbsolute: out.worstFlux };
  },

  /** What must not change along a ray: null condition, angular momentum, length of the direction. */
  async invariants() {
    const source = VALIDATE.replace('Ray follow(Photon photon) {', () => 'vec4 drift = vec4(0.0);\nRay follow(Photon photon) {').replace('// The end of the ray first,', () => `{ float W = 1.0 + q.w * q.w * (c.x + q.w * (c.y * 0.66666667 - 0.5 * c.z * q.w));
    if (q.w > uEnds.y && q.w < uEnds.x) drift = max(drift, abs(vec4(q.dw * q.dw - W, (q.n.y * q.dn.x - q.n.x * q.dn.y - photon.lambda) / max(1.0, sqrt(K)), length(q.n) - 1.0, (q.dw * q.dw - W) / (1.0 + q.dw * q.dw)))); }
    // The end of the ray first,`).replace('outShift = shift;', 'outShift = drift;');
    const views = [];
    for (const spin of [-0.998, -0.9, 0, 0.5, 0.998]) for (const r of [4, 16, 46]) for (const deg of [1, 60, 89]) views.push({ ...kerrView(observe('static', place(r, (deg * Math.PI) / 180), spin)), rays: Array.from({ length: 576 }, (_, i) => [(((i % 32) + 0.5) / 16 - 1) * 0.647, ((Math.floor(i / 32) + 0.5) / 9 - 1) * 0.364, 1]) });
    const steps = [0.2, 0.1, 0.07, 0.05];
    const images = await draw(views, { steps, source });
    return Object.fromEntries(steps.map((step, s) => { const v = images[s][4], far = images[s][3]; const pick = (k) => spread(Array.from({ length: v.length / 4 }, (_, i) => (far[4 * i + 1] > 1e-3 ? v[4 * i + k] : NaN))); // Absolute, as the criterion of phase A was written; by distance, since it was only measured at 46 M then.
      const byDistance = Object.fromEntries([4, 16, 46].map((r) => { const at = Array.from({ length: v.length / 4 }, (_, i) => i).filter((i) => Math.abs(1 / views[Math.floor(i / 576)].uPlace[0] / r - 1) < 1e-9 && far[4 * i + 1] > 1e-3).map((i) => v[4 * i]); return [r, { ...spread(at), above: at.filter((x) => x > 1e-3).length }]; }));
      return [step, { byDistance, nullRelative: pick(3), nullCondition: pick(0), angularMomentum: pick(1), length: pick(2) }]; }));
  },
};
void sphericalOrbit;

const file = new URL('results/checks.json', import.meta.url);
const out = existsSync(file) ? JSON.parse(readFileSync(file)) : {};
for (const [name, run] of Object.entries(parts)) {
  if (process.argv[2] && process.argv[2] !== name) continue;
  const t = Date.now();
  out[name] = await run();
  console.log(`--- ${name} (${((Date.now() - t) / 1000).toFixed(0)} s)\n${JSON.stringify(out[name], (k, v) => (typeof v === 'number' ? Number(v.toPrecision(3)) : v))}`);
}
writeFileSync(file, JSON.stringify(out, null, 1));
