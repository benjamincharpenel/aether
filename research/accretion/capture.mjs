/**
 * The eight configurations, before and after, with the code of the application and software rendering.
 *
 *   node research/accretion/capture.mjs OUT [shard/shards]   pictures in OUT, measures in results/
 *   node research/accretion/capture.mjs OUT motion           films and settings, measures only
 *
 * PNG without loss, 3440 x 1440, quality Ultra. Too heavy for the repository: they are remade from here.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { newtonian } from './newtonian.mjs';
import { CONFIGURATIONS, SERIES } from './scenes.mjs';

const here = new URL('.', import.meta.url);
const [out, part = '1/1'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
mkdirSync(new URL('results/', here), { recursive: true });
// The old profile is really the old one: same fingerprint as the shader photographed in phase A.
const restored = createHash('sha256').update(newtonian(readFileSync(new URL('../../src/shaders/blackhole.frag.glsl', here), 'utf8'))).digest('hex');
const { shaderSha256 } = JSON.parse(readFileSync(new URL('../reference/reference.json', here), 'utf8'));
if (restored !== shaderSha256) throw new Error('the restored shader is not the one of phase A');

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => { throw e; });
await page.goto(new URL('compare.html?driven', here).href);
await page.waitForFunction(() => window.compare);
const card = await page.evaluate(() => window.compare.stage.info());

if (part === 'motion') {
  const results = await page.evaluate(() => {
    const { stage, film } = window.compare;
    const base = { polar: 82, distance: 23, inner: 3, quality: 'low', width: 860, height: 360, flow: 5 / 60 };
    const still = film(stage, Array.from({ length: 24 }, () => ({})), { ...base, flow: 0 });
    const gas = film(stage, Array.from({ length: 40 }, () => ({})), base);
    const camera = film(stage, Array.from({ length: 60 }, (_, i) => ({ polar: 82 - i * 0.5, distance: 23 - i * 0.2 })), base);
    // The control goes from 3 to 6 r_s at once; the scene follows as it does in the application.
    const edge = film(stage, Array.from({ length: 80 }, (_, i) => ({ inner: i ? 6 : 3 })), base);
    const back = film(stage, Array.from({ length: 80 }, (_, i) => ({ inner: i ? 3 : 6 })), base);
    const memory = [stage.memory()];
    const mean = (o) => { stage.draw(o); const s = stage.screen(); let sum = 0; for (let k = 0; k < s.length; k += 4) sum += s[k] * 0.2126 + s[k + 1] * 0.7152 + s[k + 2] * 0.0722; return sum / (s.length / 4); };
    const quality = Object.fromEntries(['low', 'medium', 'high', 'ultra'].map((q) => [q, Object.fromEntries(['old', 'new'].map((profile) => [profile, mean({ ...base, flow: 0, width: 1720, height: 720, quality: q, profile })]))]));
    for (let i = 0; i < 30; i++) stage.draw({ ...base, inner: 3 + (i % 6) });
    memory.push(stage.memory());
    const halo = Object.fromEntries([0, 1].map((i) => [window.compare.configurations[i].id, window.compare.around(stage, { ...window.compare.configurations[i], quality: 'high', width: 1720, height: 720 })]));
    return { still, gas, camera, edge, back, quality, memory, halo };
  });
  // The cost of a whole image, old and new in turn.
  const times = await page.evaluate(async () => { const { time, configurations } = window.compare; const r = {}; for (const i of [0, 2]) for (const quality of ['low', 'high']) r[`${configurations[i].id} ${quality}`] = await time({ ...configurations[i], quality, width: 860, height: 360 }, 9); return r; });
  writeFileSync(new URL('results/motion.json', here), JSON.stringify({ card, ...results, times }, null, 1));
  const line = (r) => Object.entries(r).map(([k, v]) => `${k}: moyenne ${v.mean[0].toFixed(2)} → ${v.mean.at(-1).toFixed(2)}, plus grand pas ${Math.max(...v.change).toFixed(3)}, 0,1 % ${Math.max(...v.worst)}`).join(' | ');
  for (const k of ['still', 'gas', 'camera', 'edge', 'back']) console.log(k, line(results[k]));
  console.log(JSON.stringify(results.quality), JSON.stringify(results.memory), JSON.stringify(times), JSON.stringify(results.halo));
} else {
  const [shard, shards] = part.split('/').map(Number);
  const jobs = Object.keys(SERIES).flatMap((series) => CONFIGURATIONS.map((c) => ({ c, series }))).filter((_, i) => i % shards === shard - 1);
  for (const { c, series } of jobs) {
    const gain = c.inner === 3 ? 4 : 32;
    const { result, shots } = await page.evaluate(([options, gain]) => {
      const { stage, measure, canvas } = window.compare;
      const shots = {};
      const result = measure(stage, options, (name, before, after) => {
        if (name === 'old' || name === 'new') shots[name] = canvas.toDataURL('image/png');
        if (name !== 'difference') return;
        const [w, h] = [options.width, options.height];
        const image = new ImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) { const i = ((h - 1 - y) * w + x) * 4 + k; image.data[(y * w + x) * 4 + k] = k === 3 ? 255 : Math.abs(after[i] - before[i]) * gain; }
        const paper = document.createElement('canvas');
        paper.width = w; paper.height = h;
        paper.getContext('2d').putImageData(image, 0, 0);
        shots.difference = paper.toDataURL('image/png');
      });
      return { result, shots };
    }, [{ ...c, doppler: SERIES[series].doppler, redshift: SERIES[series].redshift, quality: 'ultra', width: 3440, height: 1440 }, gain]);
    const files = {};
    for (const [name, url] of Object.entries(shots)) {
      const bytes = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
      const file = `${c.id}-${series}-${{ old: 'A-ancien', new: 'B-nouveau', difference: `C-difference-x${gain}` }[name]}.png`;
      writeFileSync(`${out}/${file}`, bytes);
      files[name] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
    }
    writeFileSync(new URL(`results/${c.id}-${series}.json`, here), JSON.stringify({ card, size: [3440, 1440], quality: 'ultra', configuration: c, series, gain, files, ...result }, null, 1));
    console.log(c.id, series, 'disque', result.disk, 'éclat ×', (result.sum.after / result.sum.before).toFixed(4), 'saturés', result.saturated.before, '→', result.saturated.after, 'max écran', result.screenStep.max, 'p99,9', result.screenStep.p999, JSON.stringify(result.geometry), 'hors disque', result.elsewhere.lightChanged, result.elsewhere.screenChanged, result.elsewhere.screenMax, 'non finis', result.notFinite);
  }
}
await browser.close();
