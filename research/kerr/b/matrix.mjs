/**
 * The TypeScript of the application, in double precision, and the diagnostic shader, in single
 * precision, against the same reference rays. Writes results/matrix.json. Every figure comes with the
 * number of rays it is made of.
 *
 *   node research/kerr/b/matrix.mjs      phase B, with diagnostic.glsl; kept as history
 *   node research/kerr/b/matrix.mjs d    phase D: the light paths the application draws, written in ../d/results
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { shadeRays } from '../d/shade.mjs';
import { DIAGNOSTIC, shade } from './shade.mjs';

const D = process.argv[2] === 'd';

const root = new URL('../../../', import.meta.url);
const here = new URL('results/', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { kerrView } = await server.ssrLoadModule('/src/modules/singularity/rendering/kerrView.ts');
const load = (name) => server.ssrLoadModule(`/src/modules/singularity/physics/kerr/${name}.ts`);
const [{ observe, place, photonFrom }, { trace }, { verdict }] = await Promise.all(['observer', 'rays', 'shadow'].map(load));

const meta = JSON.parse(readFileSync(new URL('rays.json', here), 'utf8'));
const raw = readFileSync(new URL('rays.bin', here));
const data = new Float64Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
const width = meta.columns.length;
const at = Object.fromEntries(meta.columns.map((name, i) => [name, i]));
export const PIXEL = (40 * Math.PI) / 180 / 1080;
const FATES = ['escaped', 'captured'];

export const spread = (values) => {
  const v = Float64Array.from(values.filter(Number.isFinite)).sort();
  const q = (p) => (v.length ? v[Math.min(v.length - 1, Math.ceil(p * v.length) - 1 < 0 ? 0 : Math.ceil(p * v.length) - 1)] : null);
  return { n: v.length, median: q(0.5), p95: q(0.95), p99: q(0.99), max: q(1) };
};
const angle = (x) => Math.abs(Math.atan2(Math.sin(x), Math.cos(x)));

// Rays on the very edge of the shadow whose reference was wrong: settled in 30 digits by arbitrate.py.
const settled = JSON.parse(readFileSync(new URL('arbitrate.json', here), 'utf8')).wrong_reference;
for (const s of settled) data[s.ray * width + at.fate] = s.truth === 'captured' ? 1 : 0;
const contested = new Set(settled.map((s) => s.ray));

const rays = Array.from({ length: data.length / width }, (_, i) => {
  const get = (name) => data[i * width + at[name]];
  return { i, get };
});
const main = meta.main * meta.per_configuration;
const limits = main + meta.limits * meta.per_configuration;
const isco = (a) => { const z1 = 1 + Math.cbrt(1 - a * a) * (Math.cbrt(1 + a) + Math.cbrt(1 - a)); const z2 = Math.sqrt(3 * a * a + z1 * z1); return 3 + z2 - Math.sign(a) * Math.sqrt((3 - z1) * (3 + z1 + 2 * z2)); };
const steps = [0.2, 0.1, 0.05];
const results = new Map(steps.map((s) => [s, []]));
const shaded = new Map(steps.map((s) => [s, []]));

/** Compares one followed ray, whoever followed it, with its reference. */
function judge(ray, t, limit) {
  const { get } = ray;
  const row = { i: ray.i, fate: t.fate, steps: t.steps, wrong: t.fate !== FATES[get('fate')], sky: NaN, crossings: [], order: true };
  if (t.sky && get('fate') === 0) row.sky = Math.hypot(t.sky[0] - get('sky_x'), t.sky[1] - get('sky_y'), t.sky[2] - get('sky_z'));
  const count = Math.min(limit, get('crossings'));
  if (contested.has(ray.i)) return row; // its reference has nothing else to say
  row.missing = Math.min(limit, t.count) !== count;
  for (let k = 0; k < Math.min(count, t.count); k++) {
    const c = t.crossings[k];
    const dr = Math.abs(c.r / get(`r${k}`) - 1);
    const dphi = angle(c.phi - get(`phi${k}`));
    row.crossings.push({ k, r: get(`r${k}`), dr, dphi, whole: Math.hypot(dr, dphi), sure: get(`cross_error${k}`) < 1e-7 });
    if (k && c.mino <= t.crossings[k - 1].mino) row.order = false;
  }
  return row;
}

/** How far on the screen the ray must move to undo its error: the error divided by what the lens stretches. */
function shift(ray, row, o, a, known) {
  const { get } = ray;
  const d = [get('right'), get('up'), get('forward')];
  const side = Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const unit = (p) => p.map((x) => x / Math.hypot(...p));
  const e1 = unit(cross(d, side));
  const e2 = cross(d, e1);
  const D = 1e-7;
  const fine = (e) => {
    const [right, up, forward] = d.map((x, k) => x + D * e[k]);
    return trace(photonFrom(o, { right, up, forward }), { step: 0.05, maxSteps: 4000, until: meta.until });
  };
  const [zero, one, two] = [fine([0, 0, 0]), fine(e1), fine(e2)];
  const solve = (u, v, e) => {
    const [uu, uv, vv] = [u, u, v].map((x, k) => x.reduce((s, q, j) => s + q * [u, v, v][k][j], 0));
    const [ue, ve] = [u, v].map((x) => x.reduce((s, q, j) => s + q * e[j], 0));
    const det = uu * vv - uv * uv;
    const move = [(vv * ue - uv * ve) / det, (uu * ve - uv * ue) / det];
    return { move, shift: Math.hypot(...move), weakest: Math.sqrt((uu + vv - Math.hypot(uu - vv, 2 * uv)) / 2) };
  };
  // Is the straight line a fair picture? The ray is followed again from the moved direction: what is left of the error?
  // On the sky only what lies along the sphere counts: single precision also rounds the length of the direction.
  const at = (m) => fine(e1.map((x, k) => (x * m[0] + e2[k] * m[1]) / D));
  const check = (s, now, was, e, round) => {
    const flat = (v) => { if (!round) return v; const c = v.reduce((t, x, k) => t + x * was[k], 0); return v.map((x, k) => x - c * was[k]); };
    const goal = flat(e);
    const size = Math.hypot(...goal);
    const rest = (m) => { const q = now(at(m)); return q ? flat(q.map((x, k) => x - was[k] - goal[k])) : null; };
    const big = (v) => (v ? Math.hypot(...v) / size : Infinity);
    s.left = big(rest(s.move));
    s.real = s.left < 0.1 ? s.shift : NaN;
    if (s.shift < 0.1 * PIXEL || s.left < 0.1) return;
    // Large and not straight: solved step by step, each step shortened until it helps.
    let m = [0, 0];
    let v = goal.map((x) => -x);
    for (let n = 0; n < 60 && big(v) > 1e-3; n++) {
      const d = Math.max(1e-11, 1e-4 * Math.hypot(...m));
      const [p, q] = [rest([m[0] + d, m[1]]), rest([m[0], m[1] + d])];
      if (!p || !q) break;
      const { move } = solve(p.map((x, k) => (x - v[k]) / d), q.map((x, k) => (x - v[k]) / d), v.map((x) => -x));
      let found = null;
      for (let f = 1; f > 1e-6 && !found; f /= 2) {
        const next = [m[0] + f * move[0], m[1] + f * move[1]];
        const w = rest(next);
        if (big(w) < big(v)) found = [next, w];
      }
      if (!found) break;
      [m, v] = found;
    }
    s.real = big(v) < 0.01 ? Math.hypot(...m) : NaN;
  };
  const out = {};
  if (known && zero.sky && one.sky && two.sky) {
    const slope = (t) => t.sky.map((x, k) => (x - zero.sky[k]) / D);
    out.sky = solve(slope(one), slope(two), row.error);
    check(out.sky, (t) => t.sky, zero.sky, row.error, true);
  }
  // The same for each crossing of the disk, seen as a point of its plane.
  const point = (c) => [c.r * Math.cos(c.phi), c.r * Math.sin(c.phi)];
  out.disk = row.crossings.filter((c) => c.sure && c.r >= isco(a) && c.r <= 60 && [zero, one, two].every((t) => t.crossings[c.k])).map((c) => {
    const [p0, p1, p2] = [zero, one, two].map((t) => point(t.crossings[c.k]));
    const slope = (p) => p.map((x, k) => (x - p0[k]) / D);
    const truth = point({ r: get(`r${c.k}`), phi: get(`phi${c.k}`) });
    const e = point(row.found[c.k]).map((x, k) => x - truth[k]);
    const s = solve(slope(p1), slope(p2), e);
    check(s, (t) => t.crossings[c.k] && point(t.crossings[c.k]), p0, e, false);
    return { ...s, k: c.k, r: c.r, inner: c.r / isco(a), whole: c.whole };
  });
  return out;
}
let constants = 0;
let analytic = { wrong: 0, doubtful: 0 };
for (const ray of rays) {
  const { get } = ray;
  const o = observe(get('frame') ? 'zamo' : 'static', place(get('r_obs'), get('theta')), get('spin'));
  const photon = photonFrom(o, { right: get('right'), up: get('up'), forward: get('forward') });
  const scale = 1 + Math.abs(get('eta')) + get('lambda') ** 2;
  constants = Math.max(constants, Math.abs(photon.lambda - get('lambda')) / Math.sqrt(scale), Math.abs(photon.eta - get('eta')) / scale);
  const v = verdict(photon);
  if (v.fate !== FATES[get('fate')]) v.margin < 1e-9 ? analytic.doubtful++ : analytic.wrong++;
  for (const step of steps) {
    const t = trace(photon, { step, maxSteps: 4000, until: meta.until });
    results.get(step).push(judge(ray, { ...t, count: t.crossings.length }, 4));
  }
}
const list = rays.map(({ get }) => ({ spin: get('spin'), r: get('r_obs'), theta: get('theta'), frame: get('frame') ? 'zamo' : 'static', look: [get('right'), get('up'), get('forward')] }));
const images = D ? await shadeRays(list, { observe, place, kerrView }, { steps, until: meta.until }) : await shade(DIAGNOSTIC, list, { steps, until: meta.until });
steps.forEach((step, s) => {
  const [sky, first, third, guess] = images[s];
  for (const ray of rays) {
    const j = ray.i * 4;
    const code = sky[j + 3];
    const t = {
      fate: code === 0 ? 'escaped' : code === 1 ? 'captured' : 'unresolved', sky: code === 0 ? sky.slice(j, j + 3) : null, steps: third[j + 3], count: third[j + 2],
      crossings: [{ r: first[j], phi: first[j + 1], mino: 0 }, { r: first[j + 2], phi: first[j + 3], mino: 1 }, { r: third[j], phi: third[j + 1], mino: 2 }],
    };
    const row = judge(ray, t, 3);
    if (D) row.guess = guess[j]; // the verdict of the shader, without following the ray
    if (step === 0.1 && ray.get('band') > 0 && !contested.has(ray.i)) {
      const known = Number.isFinite(row.sky) && ray.get('sky_error') < 1e-7;
      if (known) row.error = t.sky.map((x, k) => x - ray.get(`sky_${'xyz'[k]}`));
      row.found = t.crossings;
      const o = observe(ray.get('frame') ? 'zamo' : 'static', place(ray.get('r_obs'), ray.get('theta')), ray.get('spin'));
      const seen = shift(ray, row, o, ray.get('spin'), known);
      row.screen = seen.sky?.shift;
      row.weakest = seen.sky?.weakest;
      row.left = seen.sky?.left;
      row.real = seen.sky?.real;
      row.diskScreen = seen.disk;
    }
    shaded.get(step).push(row);
  }
});
// The same shader with the sine, cosine and arc tangent of the graphics card.
const builtin = DIAGNOSTIC.replace('vec2 t = cosSin(CHI_AT(end));', 'float x_ = CHI_AT(end); vec2 t = vec2(cos(x_), sin(x_));').replace('azimuth(q) + CHI_AT', 'atan(q.y, q.x) + CHI_AT');
const [[skyB, firstB]] = D ? [[[], []]] : await shade(builtin, list, { steps: [0.1], until: meta.until });
const trig = { sky: [], azimuth: [] };
for (const ray of rays) {
  const j = ray.i * 4;
  if (D || ray.get('band') !== 1) continue;
  if (ray.get('fate') === 0 && skyB[j + 3] === 0) trig.sky.push(Math.hypot(...[0, 1, 2].map((k) => skyB[j + k] - ray.get(`sky_${'xyz'[k]}`))));
  if (ray.get('crossings') > 0 && ray.get('r0') < 60) trig.azimuth.push(angle(firstB[j + 1] - ray.get('phi0')));
}
await server.close();

/** Only rays whose reference is itself sure: its two step sizes agree. */
function summary(rows, detail = false) {
  const get = (r, name) => data[r.i * width + at[name]];
  const known = rows.filter((r) => get(r, 'sky_error') < 1e-7);
  const onDisk = rows.flatMap((r) => r.crossings.filter((c) => c.sure && c.r >= isco(get(r, 'spin')) && c.r <= 60).map((c) => ({ ...c })));
  const far = rows.filter((r) => get(r, 'closest_to_critical') > 1e-3);
  const band = (b) => rows.filter((r) => get(r, 'band') === b);
  return {
    rays: rows.length, unresolved: rows.filter((r) => r.fate === 'unresolved').length,
    wrongFate: rows.filter((r) => r.wrong && r.fate !== 'unresolved').length, wrongFarFromEdge: far.filter((r) => r.wrong).length, raysFarFromEdge: far.length,
    otherList: rows.filter((r) => r.missing && !r.wrong).length, disorder: rows.filter((r) => !r.order).length,
    sky: spread(known.map((r) => r.sky)), skyFarFromEdge: spread(known.filter((r) => get(r, 'closest_to_critical') > 1e-3).map((r) => r.sky)),
    onDisk: { radius: spread(onDisk.map((c) => c.dr)), azimuth: spread(onDisk.map((c) => c.dphi)), position: spread(onDisk.map((c) => c.whole)) },
    byImage: [0, 1, 2].map((k) => spread(onDisk.filter((c) => c.k === k).map((c) => c.whole))),
    steps: spread(rows.map((r) => r.steps)),
    byBand: detail && Object.fromEntries(['whole sky', 'field of the application', 'edge of the shadow'].map((name, b) => [name, summary(band(b), false)])),
    screen: spread(rows.map((r) => r.screen ?? NaN)),
    diskScreen: spread(rows.flatMap((r) => (r.diskScreen ?? []).map((c) => c.shift))),
  };
}
// The largest displacements, with what the lens does there: next to a caustic it stretches the sky so
// much that a point has no single place.
const largest = shaded.get(0.1).slice(0, main).filter((r) => r.screen > 0.1 * PIXEL).toSorted((a, b) => b.screen - a.screen)
  .map((r) => ({ screenPixels: r.screen / PIXEL, skyError: r.sky, linearLeft: r.left, realPixels: r.real / PIXEL, stretching: 1 / r.weakest, spin: data[r.i * width + at.spin], distance: data[r.i * width + at.r_obs] / 2, band: data[r.i * width + at.band] }));
const largestOnDisk = shaded.get(0.1).slice(0, main).flatMap((r) => (r.diskScreen ?? []).map((c) => ({
  screenPixels: c.shift / PIXEL, relativeError: c.whole, linearLeft: c.left, realPixels: c.real / PIXEL, image: c.k + 1, radius: c.r, overInnerEdge: c.inner, stretching: 1 / (c.weakest / c.r),
  spin: data[r.i * width + at.spin], distance: data[r.i * width + at.r_obs] / 2, inclination: Math.round((data[r.i * width + at.theta] * 180) / Math.PI), margin: data[r.i * width + at.closest_to_critical], band: data[r.i * width + at.band],
}))).filter((c) => c.screenPixels > 0.1).toSorted((a, b) => b.screenPixels - a.screenPixels);
// How far the straight line can be trusted: what is left of the error once the ray is moved by the displacement.
const fair = (list) => ({ n: list.length, underTenth: list.filter((x) => x.left < 0.1).length, left: spread(list.map((x) => (Number.isFinite(x.left) ? x.left : 1e9))) });
const main1 = shaded.get(0.1).slice(0, main);
const moves = { sky: main1.filter((r) => r.screen !== undefined).map((r) => ({ left: r.left, px: r.screen / PIXEL, band: data[r.i * width + at.band] })), disk: main1.flatMap((r) => (r.diskScreen ?? []).map((c) => ({ left: c.left, px: c.shift / PIXEL, band: data[r.i * width + at.band] }))) };
const linear = Object.fromEntries(Object.entries(moves).map(([k, v]) => [k, { all: fair(v), field: fair(v.filter((x) => x.band === 1)), edge: fair(v.filter((x) => x.band === 2)), aboveTenthOfPixel: fair(v.filter((x) => x.px > 0.1)) }]));
// Azimuth against the distance to the horizon, away from the edge of the shadow.
const horizonBands = [[1.001, 1.01], [1.01, 1.02], [1.02, 1.05], [1.05, 1.1], [1.1, 1.2], [1.2, 1.5], [1.5, 100]].map(([lo, hi]) => ({
  from: lo, to: hi,
  ...Object.fromEntries([['cpu', results], ['shader', shaded]].map(([who, rows]) => [who, spread(rows.get(0.1).filter((r) => data[r.i * width + at.closest_to_critical] > 1e-2).flatMap((r) => {
    const a = data[r.i * width + at.spin];
    const inner = 1 + Math.sqrt(1 - a * a);
    return a === 0 ? [] : r.crossings.filter((c) => c.sure && c.r >= lo * inner && c.r < hi * inner).map((c) => c.dphi);
  }))])),
}));
const out = { pixel: PIXEL, constants, analytic, rays: rays.length, contested: contested.size, largest, largestOnDisk, linear, horizonBands, builtinTrigonometry: { sky: spread(trig.sky), azimuth: spread(trig.azimuth) }, perConfiguration: meta.per_configuration, cpu: { main: {}, limits: {}, zamo: {} }, shader: { main: {}, limits: {}, zamo: {} }, configurations: [] };
for (const [who, rows] of [['cpu', results], ['shader', shaded]]) for (const step of steps) {
  const all = rows.get(step);
  out[who].main[step] = summary(all.slice(0, main), true);
  out[who].limits[step] = summary(all.slice(main, limits), true);
  out[who].zamo[step] = summary(all.slice(limits), true);
  out[who].main[step].byDistance = Object.fromEntries([4, 16, 46, 120].map((r) => [r / 2, summary(all.slice(0, main).filter((x) => data[x.i * width + at.r_obs] === r))]));
}
for (let c = 0; c < all().length / meta.per_configuration; c++) {
  const cut = (all) => all.get(0.1).slice(c * meta.per_configuration, (c + 1) * meta.per_configuration);
  const rows = cut(results);
  const g = (name) => data[rows[0].i * width + at[name]];
  out.configurations.push({ group: c < meta.main ? 'main' : c < meta.main + meta.limits ? 'limits' : 'zamo', spin: g('spin'), distance: g('r_obs') / 2, inclination: Math.round((g('theta') * 180) / Math.PI), cpu: summary(rows), shader: summary(cut(shaded)) });
}
function all() { return results.get(0.1); }
if (D) {
  // The verdict of the shader against the truth, and against the ray followed by the same shader.
  const rows = shaded.get(0.1).filter((r) => !contested.has(r.i));
  const truth = (r) => data[r.i * width + at.fate];
  out.verdict = { rays: rows.length, undecided: rows.filter((r) => r.guess === 2).length, wrong: rows.filter((r) => r.guess < 2 && r.guess !== truth(r)).length,
    wrongFar: rows.filter((r) => r.guess < 2 && r.guess !== truth(r) && data[r.i * width + at.closest_to_critical] > 1e-3).length,
    undecidedMargins: spread(rows.filter((r) => r.guess === 2).map((r) => data[r.i * width + at.closest_to_critical])),
    wrongMargins: spread(rows.filter((r) => r.guess < 2 && r.guess !== truth(r)).map((r) => data[r.i * width + at.closest_to_critical])) };
  console.log('verdict du shader', JSON.stringify(out.verdict));
}
const results_ = D ? new URL('../../d/results/', here) : here;
// Points for the figures: distance to the edge, error on the sky, displacement in the image.
writeFileSync(new URL('cloud.json', results_), JSON.stringify(shaded.get(0.1).slice(0, main).filter((r) => r.screen !== undefined)
  .map((r) => [data[r.i * width + at.closest_to_critical], r.sky, r.screen].map((x) => Number(x.toPrecision(3))))));
writeFileSync(new URL('matrix.json', results_), JSON.stringify(out, null, 1));

/** One line per configuration, for the reader. */
const sci = (x) => (x === null ? '' : x === 0 ? '0' : x.toExponential(1).replace('.', ',').replace(/e([+-])(\d+)/, (_, sign, n) => ` × 10${(sign === '-' ? '⁻' : '') + [...n].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}`));
const head = `| Spin | Inclinaison | Non résolus | Mal classés | Ciel, médiane | Centile 95 | Centile 99 | Maximum | Position sur le disque, médiane | Centile 99 | Maximum | Image, maximum (pixels) |\n| ${Array(12).fill('---').join(' | ')} |`;
const rowOf = (c) => {
  const s = c.shader;
  return `| ${String(c.spin).replace('.', ',').replace('-', '−')} | ${c.inclination}° | ${s.unresolved} | ${s.wrongFate} | ${sci(s.sky.median)} | ${sci(s.sky.p95)} | ${sci(s.sky.p99)} | ${sci(s.sky.max)} | ${sci(s.onDisk.position.median)} | ${sci(s.onDisk.position.p99)} | ${sci(s.onDisk.position.max)} | ${s.screen.max === null ? '' : (s.screen.max / PIXEL).toPrecision(2).replace('.', ',')} |`;
};
const inFrench = (n) => n.toLocaleString('fr-FR');
writeFileSync(D ? new URL('matrix.md', results_) : new URL('../../../../docs/singularity-ii/KERR_MATRIX.md', here), `# Les 168 configurations, une par une

> Écrit par \`research/kerr/b/matrix.mjs\`. Ne pas modifier à la main.

**Conditions.** Shader de diagnostic, simple précision, pas 0,1, rendu logiciel SwiftShader. Observateur statique. ${meta.per_configuration} rayons par configuration, ${inFrench(main)} en tout : un tiers dans toutes les directions, un tiers dans le champ de l'application, **un tiers collé au bord de l'ombre**, à une distance de 10⁻⁵ à 10⁻¹ de son rayon. C'est un tirage volontairement sévère : ces centiles ne sont pas ceux d'une image.

**Unités.** Ciel : erreur de direction, en radians. Position : écart relatif, rayon et azimut réunis, pour les passages entre la dernière orbite stable et 60 GM/c². Image : déplacement réel à l'écran, en pixels de 1080p, pour les rayons du champ et du bord. Un maximum vide : aucun rayon concerné.

${[2, 8, 23, 60].map((d) => `## Caméra à ${d} r_s\n\n${head}\n${out.configurations.filter((c) => c.group === 'main' && c.distance === d).map(rowOf).join('\n')}`).join('\n\n')}

## Cas limites

Plan du disque, autre côté du disque, voisinage de l'axe, spins presque nuls de part et d'autre de zéro.

| Distance | Spin | Inclinaison | Non résolus | Mal classés | Ciel, médiane | Centile 99 | Maximum | Position, centile 99 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
${out.configurations.filter((c) => c.group === 'limits').map((c) => `| ${c.distance} r_s | ${c.spin.toString().replace('.', ',').replace('-', '−')} | ${c.inclination}° | ${c.shader.unresolved} | ${c.shader.wrongFate} | ${sci(c.shader.sky.median)} | ${sci(c.shader.sky.p99)} | ${sci(c.shader.sky.max)} | ${sci(c.shader.onDisk.position.p99)} |`).join('\n')}
`);
const f = (x) => (x === null ? '-' : x.toExponential(1));
const line = (s) => `${s.n}: ${[s.median, s.p95, s.p99, s.max].map(f).join(' ')}`;
console.log('constantes', f(constants), 'verdict analytique', analytic, 'arbitrés', contested.size);
console.table(largest.slice(0, 8));
console.log(largest.length, 'rayons au-delà d’un dixième de pixel dans l’image');
console.table(largestOnDisk.slice(0, 14));
console.log(largestOnDisk.length, 'passages au-delà d’un dixième de pixel ;', largestOnDisk.filter((c) => c.screenPixels > 1).length, 'au-delà d’un pixel');
console.log('linéarisation', JSON.stringify(linear));
console.table(horizonBands.map((b) => ({ de: b.from, à: b.to, n: b.shader.n, 'cpu médiane': b.cpu.median, 'cpu max': b.cpu.max, 'shader médiane': b.shader.median, 'shader max': b.shader.max })));
console.log('trigonométrie de la carte, champ de l’application, pas 0,1 : ciel', line(out.builtinTrigonometry.sky), '| azimut', line(out.builtinTrigonometry.azimuth));
const say = (name, s) => console.log(`  ${name}: ${s.rays} rayons, non résolus ${s.unresolved}, mal classés ${s.wrongFate} (loin du bord ${s.wrongFarFromEdge}/${s.raysFarFromEdge}), listes ${s.otherList}, désordre ${s.disorder}\n     ciel ${line(s.sky)}\n     disque : rayon ${line(s.onDisk.radius)} | azimut ${line(s.onDisk.azimuth)} | position ${line(s.onDisk.position)}${s.screen.n ? `\n     écran ${line(s.screen)}` : ''} | pas ${line(s.steps)}`);
for (const who of ['cpu', 'shader']) for (const g of ['main', 'limits', 'zamo']) for (const step of steps) {
  const s = out[who][g][step];
  console.log(`${who} ${g} pas ${step}`);
  say('tous', s);
  if (g === 'main') for (const [name, b] of Object.entries(s.byBand)) say(name, b);
}
