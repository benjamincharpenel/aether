/**
 * Draws one picture with the classes of the application itself: sky, black hole, halo, tones. Nothing is imitated.
 * Two materials share the same uniforms; only the profile of the disk differs. Time, noise and grain are frozen.
 */
import { CustomBlending, DataUtils, FloatType, LinearSRGBColorSpace, Mesh, NoBlending, NoToneMapping, PerspectiveCamera, Scene, WebGLRenderer, WebGLRenderTarget } from 'three';
import { bakeSky } from '@/core/gpu/bakeSky';
import { createFullscreenGeometry, createFullscreenMaterial } from '@/core/gpu/FullscreenPass';
import { PostPipeline } from '@/core/gpu/PostPipeline';
import { bakeNoise } from '@/core/gpu/textures';
import { presetFor } from '@/core/quality';
import { decodeStars } from '@/data/stars';
import { BlackHoleMaterial } from '@/modules/singularity/BlackHoleMaterial';
import { KerrMaterial } from '@/modules/singularity/KerrMaterial';
import { DEFAULT_PARAMS } from '@/modules/singularity/store';
import { blackbodyLut } from '@/scenes/blackbodyLut';
import { SKY_ROTATION } from '@/scenes/skyOrientation';
import shader from '@/shaders/blackhole.frag.glsl?raw';
import stars from '../../public/assets/stars.txt?raw';
import { firstCrossing, newtonian } from './newtonian.mjs';

const BLOOM_GAIN = 0.55; // BlackHoleScene.tsx
const LUMA = [0.2126, 0.7152, 0.0722];

export function createStage(canvas) {
  // The settings of Stage.tsx.
  const gl = new WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  gl.toneMapping = NoToneMapping;
  gl.setPixelRatio(1);
  const noise = bakeNoise(gl);
  const catalogue = decodeStars(stars);
  const camera = new PerspectiveCamera(40, 1, 0.1, 2000);
  const scene = new Scene();
  const mesh = new Mesh(createFullscreenGeometry());
  mesh.frustumCulled = false;
  scene.add(mesh);
  let made = null;

  function prepare(quality) {
    if (made?.quality === quality) return made;
    made?.sky.dispose();
    made?.kerr.dispose();
    made?.hole.dispose();
    made?.pipeline.dispose();
    const preset = presetFor(quality);
    const sky = bakeSky(gl, preset.skySize, blackbodyLut(), catalogue);
    const hole = new BlackHoleMaterial({ sky: sky.texture, noise: noise.texture, blackbody: blackbodyLut() }, SKY_ROTATION);
    const uniforms = hole.material.uniforms;
    made = { quality, preset, sky, hole, kerr: new KerrMaterial(hole), pipeline: new PostPipeline(preset.bloomLevels), materials: { new: hole.material, old: createFullscreenMaterial(newtonian(shader), uniforms), radius: createFullscreenMaterial(firstCrossing(shader), uniforms), radiusOld: createFullscreenMaterial(firstCrossing(newtonian(shader)), uniforms) } };
    return made;
  }

  /**
   * @param profile 'new', 'old', 'none' (no disk), 'radius', or 'kerr', the engine of phase D, at `spin`
   * @param step seconds since the last picture: long, everything is settled; short, the settings are still moving
   * @param flow advance of the gas, in r_s / c
   * @param edge inner edge of the disk of the Kerr engine, in r_s; its last stable orbit when absent
   * @param params any other setting of the scene
   * @param crop [x, y, w, h]: draws that piece alone of the picture of width x height, pixel for pixel the same
   * @param at time of the gas, in r_s / c; without it, time goes on from picture to picture by `flow`
   */
  function pose({ polar, distance, inner, doppler = true, redshift = true, profile = 'new', quality = 'ultra', width, height, step = 1000, flow = 0, spin = 0, kerr = {}, shift = null, look, edge = null, params = {}, at = null, crop = null }) {
    const { hole, materials, pipeline, preset } = prepare(quality);
    const [left, top, w, h] = crop ?? [0, 0, width, height];
    gl.setSize(w, h, false);
    const p = (polar * Math.PI) / 180;
    const [a, flat] = [0.55, Math.sin(p) * distance];
    camera.aspect = width / height;
    camera.position.set(Math.sin(a) * flat, Math.cos(p) * distance, Math.cos(a) * flat);
    camera.lookAt(0, 0, 0);
    if (shift || crop) camera.setViewOffset(width, height, left + (shift?.[0] ?? 0), top + (shift?.[1] ?? 0), w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    pipeline.setSize(w, h);
    // A very long step, and no advance of the disk: every parameter is on its target, time stays at its start.
    hole.update({ ...DEFAULT_PARAMS, edgeFollows: false, innerRadius: inner, doppler, redshift, phenomenon: null, ...params }, camera, height, preset, step, flow);
    if (at !== null) hole.material.uniforms.uTime.value = at;
    if (profile === 'kerr') made.kerr.update({ guides: false, ...params, spin, edgeFollows: edge === null, innerRadius: edge ?? 3, brightness: 'fixed', doubt: false, ...look }, camera, quality, step);
    if (profile === 'kerr' && look?.brightness === 'camera') made.kerr.adapt(gl, step, step > 10);
    if (profile === 'kerr') for (const [name, value] of Object.entries(kerr)) made.kerr.material.uniforms[name].value = value;
    if (profile.startsWith('none')) hole.material.uniforms.uDisk.value = 0;
    mesh.material = profile === 'kerr' ? made.kerr.material : profile === 'noneOld' ? materials.old : (materials[profile] ?? materials.new);
    return pipeline;
  }

  /** One picture on the screen. Settings: see `pose`; `halo`: 0 to draw without it. */
  function draw(options) {
    const { halo = 1 } = options;
    const pipeline = pose(options);
    pipeline.frame = 0; // same grain
    pipeline.render(gl, scene, camera, { exposure: DEFAULT_PARAMS.exposure, bloom: halo * DEFAULT_PARAMS.bloom * BLOOM_GAIN, fade: 1 });
  }

  let target = null;
  /** Another output of the Kerr shader, in full precision: four floats per pixel. Nothing is sent to the screen. */
  function numbers(options, output) {
    pose({ ...options, profile: 'kerr' });
    const { material } = made.kerr;
    const [w, h] = made.pipeline.resolution;
    if (target?.width !== w || target.height !== h) { target?.dispose(); target = new WebGLRenderTarget(w, h, { type: FloatType, depthBuffer: false }); }
    material.uniforms.uShow.value = output;
    material.blending = NoBlending;
    mesh.material = material;
    gl.setRenderTarget(target);
    gl.render(scene, camera);
    const out = new Float32Array(w * h * 4);
    gl.readRenderTargetPixels(target, 0, 0, w, h, out);
    gl.setRenderTarget(null);
    material.uniforms.uShow.value = 0;
    material.blending = CustomBlending;
    return out;
  }
  /**
   * What the Kerr engine knows of each pixel of the picture it would draw: numbers, written by the shader before any gain
   * and read in full precision. Never deduced from a colour (E-27).
   * @returns per pixel: flags, share of the light left out for want of an answer, distance to the edge and its doubt, in pixels
   */
  const report = (options) => numbers(options, 2);
  /** The light before any gain, and the flags of the very rays it is made of, from one single drawing: r, g, b, flags. */
  const measured = (options) => numbers(options, 3);
  /** What the last picture was made with, to compare two of them: never assumed, read back from the uniforms. */
  const situation = () => {
    const [u, k] = [made.hole.material.uniforms, made.kerr.material.uniforms];
    return { time: u.uTime.value, spin: k.uSpin.value, place: k.uPlace.value.toArray(), edge: k.uKerrDisk.value.x, step: k.uStep.value, budget: k.uBudget.value, samples: k.uSamples.value, gain: k.uGain.value, compression: k.uCompression.value };
  };

  const HALF = Float32Array.from({ length: 65536 }, (_, i) => DataUtils.fromHalfFloat(i));
  /** Light before the halo and the tones, as the shader gives it: three floats per pixel. */
  function light() {
    const [w, h] = made.pipeline.resolution;
    const raw = new Uint16Array(w * h * 4);
    gl.readRenderTargetPixels(made.pipeline.scene, 0, 0, w, h, raw);
    const out = new Float32Array(w * h * 3);
    for (let i = 0; i < w * h; i++) for (let k = 0; k < 3; k++) out[i * 3 + k] = HALF[raw[i * 4 + k]];
    return out;
  }
  /** What the screen shows: bytes, first row at the bottom like the light. */
  function screen() {
    const g = gl.getContext();
    const [w, h] = [g.drawingBufferWidth, g.drawingBufferHeight];
    const out = new Uint8Array(w * h * 4);
    gl.setRenderTarget(null);
    g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, out);
    return out;
  }
  const info = () => { const g = gl.getContext(); const e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER); };
  /** Waits for the card, so that a time means something. */
  const finish = () => { const g = gl.getContext(); gl.setRenderTarget(null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); };
  return { draw, light, report, measured, situation, screen, info, finish, memory: () => ({ ...gl.info.memory }), LUMA, space: LinearSRGBColorSpace, uniforms: () => made.hole.material.uniforms, kerr: () => made.kerr };
}

/** Flags of `report`. */
export const FLAG = { unknown: 1, contradicted: 2, undecided: 4, smoothed: 8, partial: 16, watched: 32 };
/** Adds up a report. Every pixel is whole, partial or unknown; a partial one that lost 3 % or more is watched, and so is an unknown one. */
export function tally(told) {
  const out = { pixels: told.length / 4, whole: 0, partial: 0, unknown: 0, watched: 0, contradicted: 0, undecided: 0, smoothed: 0, mostLost: 0 };
  for (let i = 0; i < told.length; i += 4) {
    for (const [name, bit] of Object.entries(FLAG)) if (told[i] & bit) out[name]++;
    if (told[i + 1] === 0) out.whole++;
    out.mostLost = Math.max(out.mostLost, told[i + 1]);
  }
  if (out.whole + out.partial + out.unknown !== out.pixels) throw new Error('a pixel is neither whole, partial nor unknown');
  return out;
}

/**
 * Everything measured on one configuration. Heavy on memory, light on time: the pictures are drawn once each.
 * @param seen called after each picture is drawn, to keep it
 */
export function measure(stage, options, seen = () => {}) {
  const take = (profile) => { stage.draw({ ...options, profile }); seen(profile); return { light: stage.light(), screen: stage.screen() }; };
  const [before, after, empty] = ['old', 'new', 'none'].map(take);
  stage.draw({ ...options, profile: 'radius' });
  const radius = stage.light();
  // The light paths, drawn with the old shader and with the new one: where each ray meets the disk, and the empty sky.
  const alike = (a, b) => a.every((v, i) => v === b[i]);
  stage.draw({ ...options, profile: 'radiusOld' });
  const sameRadius = alike(radius, stage.light());
  stage.draw({ ...options, profile: 'noneOld' });
  const geometry = { sameFirstCrossings: sameRadius, sameEmptySky: alike(empty.light, stage.light()) };
  const n = options.width * options.height;
  const lum = (a, i) => a[i * 3] * LUMA[0] + a[i * 3 + 1] * LUMA[1] + a[i * 3 + 2] * LUMA[2];
  const at = (i) => [i % options.width, options.height - 1 - Math.floor(i / options.width)];
  const EDGES = [1, 1.02, 1.05, 1.1, 1.2, 1.36, 1.6, 2, 3, 5];
  const bins = EDGES.map((from, k) => ({ from, to: EDGES[k + 1] ?? 9, pixels: 0, before: 0, after: 0 }));
  const top = { before: { value: 0 }, after: { value: 0 } };
  const out = { pixels: n, disk: 0, elsewhere: { pixels: 0, lightChanged: 0, screenChanged: 0, screenMax: 0 }, saturated: { before: 0, after: 0 }, bright: { before: 0, after: 0 }, screenTop: { before: 0, after: 0 }, sum: { before: 0, after: 0 }, screenSum: { before: 0, after: 0 }, notFinite: 0, negative: 0 };
  const steps = [];
  for (let i = 0; i < n; i++) {
    let [touched, moved, step] = [false, false, 0];
    for (let k = 0; k < 3; k++) {
      const [b, a, e] = [before.light[i * 3 + k], after.light[i * 3 + k], empty.light[i * 3 + k]];
      if (!Number.isFinite(a) || !Number.isFinite(b)) out.notFinite++;
      if (a < 0) out.negative++;
      if (a !== e || b !== e) touched = true;
      if (a !== b) moved = true;
      step = Math.max(step, Math.abs(after.screen[i * 4 + k] - before.screen[i * 4 + k]));
    }
    steps.push(step);
    for (const [key, shot] of [['before', before], ['after', after]]) {
      const c = [0, 1, 2].map((k) => shot.screen[i * 4 + k]);
      if (Math.max(...c) === 255) out.saturated[key]++;
      if (Math.max(...c) >= 235) out.bright[key]++; // nearly white: detail is being lost
      out.screenTop[key] = Math.max(out.screenTop[key], ...c);
      out.screenSum[key] += (c[0] * LUMA[0] + c[1] * LUMA[1] + c[2] * LUMA[2]) / 255;
      const l = lum(shot.light, i);
      if (touched) out.sum[key] += l - lum(empty.light, i);
      if (touched && l > top[key].value) top[key] = { value: l, at: at(i), radius: radius[i * 3] };
    }
    if (touched) {
      out.disk++;
      const r = radius[i * 3] / options.inner;
      const bin = r > 0 && bins.findLast((q) => r >= q.from);
      // Direct image and everything seen through it: the ray is filed under the first ring it meets.
      if (bin) { bin.pixels++; bin.before += lum(before.light, i) - lum(empty.light, i); bin.after += lum(after.light, i) - lum(empty.light, i); }
    } else {
      out.elsewhere.pixels++;
      if (moved) out.elsewhere.lightChanged++;
      if (step > 0) out.elsewhere.screenChanged++;
      out.elsewhere.screenMax = Math.max(out.elsewhere.screenMax, step);
    }
  }
  steps.sort((a, b) => a - b);
  const q = (p) => steps[Math.min(n - 1, Math.floor(p * n))];
  seen('difference', before.screen, after.screen);
  return { ...out, geometry, brightest: top, rings: bins.filter((b) => b.pixels).map((b) => ({ ...b, ratio: b.after / b.before })), screenStep: { median: q(0.5), p99: q(0.99), p999: q(0.999), max: steps[n - 1] } };
}

/** Where the picture changes outside the disk: the halo, or the smoothing of contours, which looks one pixel around. */
export function around(stage, options) {
  const { width: w, height: h } = options;
  const shot = (o) => { stage.draw({ ...options, ...o }); return stage.screen(); };
  stage.draw({ ...options, profile: 'none' });
  const empty = stage.light();
  stage.draw({ ...options, profile: 'new' });
  const disk = stage.light();
  const touched = Uint8Array.from({ length: w * h }, (_, i) => Number([0, 1, 2].some((k) => disk[i * 3 + k] !== empty[i * 3 + k])));
  const near = Uint8Array.from(touched, (_, i) => { for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (touched[i + y * w + x]) return 1; return 0; });
  const count = (halo) => {
    const [a, b] = ['old', 'new'].map((profile) => shot({ profile, halo }));
    const out = { besideTheDisk: { pixels: 0, changed: 0, max: 0 }, farther: { pixels: 0, changed: 0, max: 0 } };
    for (let i = 0; i < w * h; i++) if (!touched[i]) {
      const bin = near[i] ? out.besideTheDisk : out.farther;
      const d = Math.max(...[0, 1, 2].map((k) => Math.abs(a[i * 4 + k] - b[i * 4 + k])));
      bin.pixels++;
      if (d) bin.changed++;
      bin.max = Math.max(bin.max, d);
    }
    return out;
  };
  return { withHalo: count(1), withoutHalo: count(0) };
}

/**
 * A short film, one picture per sixtieth of a second, twice: how much the picture changes from one to the next.
 * A jump would show as one step far above its neighbours.
 */
export function film(stage, frames, options) {
  const run = (profile) => {
    let before = null;
    const out = { mean: [], change: [], worst: [] };
    frames.forEach((f, i) => {
      stage.draw({ ...options, ...f, profile, step: i ? 1 / 60 : 1000 });
      const now = stage.screen();
      let [sum, change] = [0, 0];
      const steps = new Uint32Array(256);
      for (let k = 0; k < now.length; k += 4) {
        const l = now[k] * LUMA[0] + now[k + 1] * LUMA[1] + now[k + 2] * LUMA[2];
        sum += l;
        if (before) { const d = Math.abs(l - (before[k] * LUMA[0] + before[k + 1] * LUMA[1] + before[k + 2] * LUMA[2])); change += d; steps[Math.round(d)]++; }
      }
      const n = now.length / 4;
      out.mean.push(sum / n);
      if (before) { let left = n * 0.001, v = 255; while ((left -= steps[v]) > 0) v--; out.change.push(change / n); out.worst.push(v); }
      before = now;
    });
    return out;
  };
  return { old: run('old'), new: run('new') };
}

// --- Phase C.2.1: what makes the whites, and stability where it matters ---

const ACES_IN = [[0.59719, 0.35458, 0.04823], [0.076, 0.90834, 0.01566], [0.0284, 0.13383, 0.83777]];
const ACES_OUT = [[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]];
const by = (m, v) => m.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);
/** composite.frag.glsl without halo, vignette nor grain: the tone curve, before and after it is cut at 1. */
const curved = (v) => by(ACES_OUT, by(ACES_IN, v).map((c) => (c * (c + 0.0245786) - 0.000090537) / (c * (0.983729 * c + 0.432951) + 0.238081)));
const shown = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(c, 1e-6) ** (1 / 2.4) - 0.055);

/** White pixels (three channels at 235 or more), old and new, with and without halo, and what the tone curve does to them. */
export function whites(stage, options) {
  const out = {};
  for (const profile of ['old', 'new']) {
    const row = {};
    for (const halo of [0, 1]) {
      stage.draw({ ...options, profile, halo });
      const s = stage.screen();
      let n = 0;
      for (let i = 0; i < s.length; i += 4) if (Math.min(s[i], s[i + 1], s[i + 2]) >= 235) n++;
      row[halo ? 'withHalo' : 'withoutHalo'] = n;
    }
    // The light itself, before halo and tones, times the exposure: vignetting only darkens it.
    const l = stage.light();
    const o = { exposure: DEFAULT_PARAMS.exposure, aboveOne: 0, cutByTheCurve: 0, white: 0, stepIfTenPercentBrighter: 0, brightest: 0 };
    for (let i = 0; i < l.length; i += 3) {
      const v = [l[i], l[i + 1], l[i + 2]].map((x) => x * o.exposure);
      o.brightest = Math.max(o.brightest, ...v);
      if (Math.min(...v) >= 1) o.aboveOne++; // would be cut at pure white, without a curve
      const c = curved(v);
      if (Math.max(...c) > 1) o.cutByTheCurve++;
      const now = c.map((x) => shown(Math.min(1, x)));
      if (Math.min(...now) < 235) continue;
      o.white++;
      const more = curved(v.map((x) => x * 1.1)).map((x) => shown(Math.min(1, x)));
      o.stepIfTenPercentBrighter += (more[0] - now[0]) * LUMA[0] + (more[1] - now[1]) * LUMA[1] + (more[2] - now[2]) * LUMA[2];
    }
    o.stepIfTenPercentBrighter /= o.white || 1;
    out[profile] = { ...row, light: o };
  }
  return out;
}

/** What ten percent more light shows on the screen, for a neutral light, to compare with. */
export const responses = () => [0.05, 0.1, 0.2, 0.5, 1, 2, 4, 8].map((v) => ({ light: v, shown: shown(curved([v, v, v])[0]), step: shown(curved([1.1 * v, 1.1 * v, 1.1 * v])[0]) - shown(curved([v, v, v])[0]) }));

/**
 * The same moving scene seen at 60 then at 120 pictures per second, in four places of the picture. What moves
 * smoothly changes half as much between two pictures twice as close; a break of the calculation changes as much.
 * Also the largest reversal, up then down, of a pixel over three pictures: the mark of a flicker. Measured on
 * the light of the shader, brought between 0 and 1 by l / (1 + l): no byte, no grain, no halo.
 */
export function local(stage, sequence, options) {
  const places = ['photonRing', 'innerEdge', 'brightSide', 'all'];
  const half = (options.width * options.height);
  const lit = new Float32Array(half);
  const run = (profile, rate) => {
    const out = Object.fromEntries(places.map((p) => [p, { step: [], worst: [], reversal: [] }]));
    let [one, two] = [null, null];
    const n = Math.round(options.seconds * rate);
    for (let f = 0; f <= n; f++) {
      const t = f / rate;
      const o = { ...options, ...sequence(t), flow: options.gas / rate };
      stage.draw({ ...o, profile, step: f ? 1 / rate : 1000 });
      const l = stage.light();
      for (let i = 0; i < half; i++) { const v = l[i * 3] * LUMA[0] + l[i * 3 + 1] * LUMA[1] + l[i * 3 + 2] * LUMA[2]; lit[i] = v / (1 + v); }
      const now = Float32Array.from(lit);
      if (one) {
        const { width: w, height: h } = o;
        const tan = Math.tan((20 * Math.PI) / 180);
        const inner = stage.uniforms().uRin.value;
        const ordered = Float32Array.from(now).sort();
        const bright = ordered[Math.floor(half * 0.97)];
        const store = Object.fromEntries(places.map((p) => [p, { sum: 0, d: [], r: [] }]));
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = y * w + x;
          const d = Math.abs(now[i] - one[i]);
          const back = two ? Math.max(0, -(now[i] - one[i]) * (one[i] - two[i])) ** 0.5 : 0;
          const px = ((2 * (x + 0.5)) / w - 1) * tan * (w / h);
          const py = ((2 * (y + 0.5)) / h - 1) * tan;
          // Impact parameter of the pixel, in r_s: light circles at 2.598.
          const b = (o.distance * Math.hypot(px, py)) / Math.hypot(1, px, py) / Math.sqrt(1 - 1 / o.distance);
          const inside = { photonRing: b > 2.55 && b < 2.75, innerEdge: b > inner * 0.8 && b < inner * 1.5 && now[i] < bright, brightSide: now[i] >= bright, all: true };
          for (const p of places) if (inside[p]) { store[p].sum += d; store[p].d.push(d); if (two) store[p].r.push(back); }
        }
        const top = (v) => { v.sort((a, b) => a - b); return v[Math.floor(v.length * 0.999)] ?? 0; };
        for (const p of places) { out[p].step.push(store[p].sum / store[p].d.length); out[p].worst.push(top(store[p].d)); if (two) out[p].reversal.push(top(store[p].r)); }
      }
      two = one;
      one = now;
    }
    const most = (v) => Math.max(...v);
    const middle = (v) => v.toSorted((a, b) => a - b)[v.length >> 1];
    return Object.fromEntries(places.map((p) => [p, { step: middle(out[p].step), largestStep: most(out[p].step), worstPixel: most(out[p].worst), reversal: most(out[p].reversal) }]));
  };
  return Object.fromEntries((options.profiles ?? ['old', 'new']).map((profile) => {
    const [slow, fast] = [run(profile, 60), run(profile, 120)];
    return [profile, Object.fromEntries(places.map((p) => [p, { ...slow[p], at120: fast[p], stepRatio: slow[p].step / (fast[p].step || 1), worstRatio: slow[p].worstPixel / (fast[p].worstPixel || 1) }]))];
  }));
}
