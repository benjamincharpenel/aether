import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

export const BASE = 'http://localhost:4183/';
/** The private build, with the real compositions; served only when it exists. */
export const PRIVATE_BASE = 'http://localhost:4184/';
export const OUTPUT = new URL('./output/', import.meta.url).pathname;
mkdirSync(OUTPUT, { recursive: true });

/** Messages that say nothing about the application. */
const IGNORED = [/GPU stall due to ReadPixels/, /THREE\.Clock/, /Automatic fallback to software WebGL/];

export function assert(condition, message) {
  if (!condition) throw new Error(message);
}

/** Opens the application in its own browser and fails on any console error. */
export async function withApp(options, scenario) {
  const { width = 640, height = 400, quality = 'low', motion = 'full', language = 'fr', firstVisit = false, ready = true, base = BASE, init, headers, tolerate = [], ...context } = options;
  const browser = await chromium.launch({
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  try {
    const page = await browser.newPage({ viewport: { width, height }, ...context });
    page.setDefaultTimeout(45_000);
    const problems = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => {
      if (['error', 'warning'].includes(m.type()) && ![...IGNORED, ...tolerate].some((r) => r.test(m.text()))) problems.push(m.text());
    });
    await page.addInitScript((state) => {
      // Only on the first load, so that tests can check persistence.
      if (!localStorage.getItem('aether.settings')) {
        localStorage.setItem('aether.settings', JSON.stringify({ state, version: 1 }));
      }
    }, { language, quality, motion, volume: 0.6 });
    // The first steps and the tips have their own scenarios.
    if (!firstVisit) {
      await page.addInitScript(() => {
        const state = { tutorial: 'done', seen: ['explain', 'experiment', 'atlas', 'labels', 'contemplation'], tipsOn: true };
        if (!localStorage.getItem('aether.guide')) localStorage.setItem('aether.guide', JSON.stringify({ state, version: 1 }));
      });
    }
    // E2E_FRAME_MS=1000 plays at one frame per second, as the slowest hosted machines do.
    if (process.env.E2E_FRAME_MS) {
      await page.addInitScript((ms) => {
        const real = window.requestAnimationFrame.bind(window);
        let next = 0;
        window.requestAnimationFrame = (run) => {
          const now = performance.now();
          if (next <= now) next = now + ms;
          return setTimeout(() => real(run), next - now);
        };
      }, Number(process.env.E2E_FRAME_MS));
    }
    if (init) await page.addInitScript(init);
    if (headers) {
      await page.route(`${base}**`, async (route) => {
        const response = await route.fetch();
        await route.fulfill({ response, headers: { ...response.headers(), ...headers } });
      });
    }
    await page.goto(`${base}#debug`);
    if (ready) await page.locator('main [aria-describedby]').waitFor();
    await scenario(page, problems);
    assert(problems.length === 0, `console problems:\n${problems.join('\n').slice(0, 1500)}`);
  } finally {
    await browser.close();
  }
}

export const explore = async (page) => {
  await page.keyboard.press('Escape');
  await page.locator('header').waitFor();
};

/** Target of the camera, read from the application. */
export const orbit = (page) => page.evaluate(() => ({ ...window.aether.rig.current }));

/** The scene never moves by more than this in one frame, however long the frame was (CameraDriver). */
const SCENE_STEP_MS = 100;
/** Past this, a page that draws nothing is a fault, not slowness. */
const PATIENCE = 6;

/**
 * Waits for something to become true. The limit is counted in time of the scene: on a machine that
 * draws one frame per second, a flight of five seconds takes fifty. A fault is still a fault: once the
 * scene has lived `timeout`, the wait is over, however slow the machine.
 */
export async function until(page, predicate, message, timeout = 40_000, arg = undefined) {
  const frames = Math.ceil(timeout / SCENE_STEP_MS);
  await page.evaluate(() => {
    if (window.framesDrawn !== undefined) return;
    window.framesDrawn = 0;
    const count = () => { window.framesDrawn++; requestAnimationFrame(count); };
    requestAnimationFrame(count);
  });
  const from = await page.evaluate(() => window.framesDrawn);
  const start = Date.now();
  for (;;) {
    try {
      await page.waitForFunction(predicate, arg, { timeout: Math.min(timeout, 10_000) });
      return;
    } catch (error) {
      if (!/Timeout/.test(error.message)) throw error;
      const lived = (await page.evaluate(() => window.framesDrawn)) - from;
      const elapsed = Date.now() - start;
      if ((elapsed >= timeout && lived >= frames) || elapsed >= timeout * PATIENCE) throw new Error(`${message} (${lived} frames in ${Math.round(elapsed / 1000)} s)`, { cause: error });
    }
  }
}

/**
 * Listens to what really leaves the application: every audio context is counted, and an analyser is
 * put on whatever reaches the output. To be injected before the page runs.
 */
export function listen() {
  const heard = { contexts: [], media: [], sources: 0, taps: [] };
  window.heard = heard;
  const Real = window.AudioContext;
  window.AudioContext = class extends Real {
    constructor(...args) {
      super(...args);
      heard.contexts.push(this);
    }
  };
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (to, ...rest) {
    if (to instanceof AudioDestinationNode) {
      const tap = new AnalyserNode(this.context, { fftSize: 8192 });
      heard.taps.push(tap);
      connect.call(this, tap);
    }
    return connect.call(this, to, ...rest);
  };
  const RealAudio = window.Audio;
  window.Audio = function (...args) {
    const media = new RealAudio(...args);
    heard.media.push(media);
    return media;
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) {
    heard.sources++;
    return start.apply(this, args);
  };
  /** Level at this instant, in decibels under full scale. */
  heard.level = () => {
    let sum = 0;
    for (const tap of heard.taps) {
      const data = new Float32Array(tap.fftSize);
      if (tap.context.state === 'running') tap.getFloatTimeDomainData(data);
      sum += data.reduce((s, v) => s + v * v, 0) / data.length;
    }
    return Math.max(-120, 10 * Math.log10(sum + 1e-12));
  };
  heard.peak = () => Math.max(0, ...heard.taps.map((tap) => { const d = new Float32Array(tap.fftSize); tap.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)); }));
  heard.playing = () => heard.media.filter((m) => !m.paused).map((m) => m.currentSrc.replace(/.*\/|-[\w-]{8}\.\w+$/g, ''));
}

/**
 * Waits for the picture to be the final one: enough frames for every fade to end, then a view that no
 * longer moves. A number of seconds would mean sixty frames here and six on a slow machine.
 */
export const settled = (page, frames = 30) =>
  page.evaluate(
    (least) =>
      new Promise((resolve, reject) => {
        let [seen, still, last] = [0, 0, ''];
        const start = performance.now();
        const look = () => {
          const { cx, cy, focal, right, up, toCamera } = window.aether.view;
          const now = JSON.stringify([cx, cy, focal, right, up, toCamera].map((v) => (typeof v === 'number' ? v.toFixed(2) : Object.values(v).map((n) => Number(n).toFixed(4)))));
          still = now === last ? still + 1 : 0;
          last = now;
          if (++seen >= least && still >= 3) resolve(seen);
          else if (performance.now() - start > 90_000) reject(new Error(`the view still moves after ${seen} frames`));
          else requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      }),
    frames,
  );

/**
 * The rendered picture itself, once it has settled, in the size of the window. It is read from the
 * canvas in the very frame that drew it: a screenshot of the page has to wait for the compositor,
 * which a machine without a graphics card can keep busy past any limit.
 */
export async function photograph(page, name, frames) {
  await settled(page, frames);
  const { view, base64 } = await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const paper = new OffscreenCanvas(innerWidth, innerHeight);
        const ink = paper.getContext('2d', { willReadFrequently: true });
        let tries = 0;
        // Outside the frame that drew it, a canvas reads as empty: then the next frame is tried.
        const look = () => {
          ink.drawImage(document.querySelector('canvas'), 0, 0, innerWidth, innerHeight);
          const view = { ...window.aether.view };
          if (ink.getImageData(0, 0, innerWidth, innerHeight).data.some((v, i) => i % 4 < 3 && v > 40)) {
            void paper.convertToBlob().then(async (blob) => {
              let text = '';
              for (const b of new Uint8Array(await blob.arrayBuffer())) text += String.fromCharCode(b);
              resolve({ view, base64: btoa(text) });
            });
          } else if (++tries > 40) reject(new Error('the canvas stays empty'));
          else requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      }),
  );
  const picture = Buffer.from(base64, 'base64');
  writeFileSync(`${OUTPUT}${name}.png`, picture);
  return { view, picture };
}

/** Waits until what is found by `selector` has kept its place for five frames in a row, no animation being left. */
export const steady = (page, selector) =>
  page.evaluate(
    (s) =>
      new Promise((resolve, reject) => {
        let [still, last] = [0, ''];
        const start = performance.now();
        const look = () => {
          const now = JSON.stringify([...document.querySelectorAll(s)].map((e) => [Object.values(e.getBoundingClientRect().toJSON()), getComputedStyle(e).opacity]));
          const moving = document.getAnimations().some((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity);
          still = now === last && !moving ? still + 1 : 0;
          last = now;
          if (still >= 5) resolve();
          else if (performance.now() - start > 60_000) reject(new Error('the layout never comes to rest'));
          else requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      }),
    selector,
  );

/** Decodes a screenshot into luminance, inside the page to avoid an image dependency. */
export async function luminance(page, png) {
  const { width, data } = await page.evaluate(async (base64) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob());
    const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const rgba = ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
    const out = new Array(rgba.length / 4);
    for (let i = 0; i < out.length; i++) {
      out[i] = Math.round(0.2126 * rgba[i * 4] + 0.7152 * rgba[i * 4 + 1] + 0.0722 * rgba[i * 4 + 2]);
    }
    return { width: bitmap.width, data: out };
  }, png.toString('base64'));
  return (x, y) => data[Math.round(y) * width + Math.round(x)] ?? 0;
}

/** The approach is over and the interface is there. */
export const landed = (page) => until(page, () => document.querySelector('header') !== null, 'the approach never ends');
