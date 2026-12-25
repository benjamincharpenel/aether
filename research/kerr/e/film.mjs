/**
 * Films of the real application, in SOFTWARE rendering. Too slow there to be recorded as they are, they are made frame by
 * frame: the clock of the page only advances by a 30th of a second per picture, so that every animation has the speed it
 * would have on a machine that keeps up. Nothing is retouched; the speed is that of the application, not that of a graphics card.
 *   npm run build && node research/kerr/e/film.mjs NAME OUT        compare | dragging | shadow | phone
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { preview } from 'vite';
import { explore, until, withApp } from '../../../tests/e2e/harness.mjs';

const [name, out] = process.argv.slice(2);
const FPS = 30;
const port = Number(process.env.PORT ?? 4183);
const server = await preview({ build: { outDir: 'dist' }, preview: { port, strictPort: true }, logLevel: 'error' });
const phone = name === 'phone';
const size = phone ? { width: 390, height: 780, hasTouch: true, isMobile: true } : { width: 1280, height: 720 };

/** Two clocks: the real one until the film starts, then one that only moves when told. */
function clock() {
  const real = { now: performance.now.bind(performance), raf: window.requestAnimationFrame.bind(window) };
  // One queue for both clocks, so that a frame asked for before the film can still be cancelled during it.
  const film = { on: false, at: 0, next: 1, waiting: new Map() };
  window.film = film;
  const run = (t) => { const due = [...film.waiting]; for (const [id, f] of due) if (film.waiting.delete(id)) f(t); };
  performance.now = () => (film.on ? film.at : real.now());
  window.requestAnimationFrame = (f) => {
    const id = film.next++;
    film.waiting.set(id, f);
    if (!film.on) real.raf((t) => { if (!film.on && film.waiting.delete(id)) f(t); });
    return id;
  };
  window.cancelAnimationFrame = (id) => void film.waiting.delete(id);
  film.start = () => { film.at = real.now(); film.on = true; };
  film.step = (ms) => new Promise((done) => {
    film.at += ms;
    for (const a of document.getAnimations()) { a.pause(); a.currentTime = (a.currentTime ?? 0) + ms; }
    run(film.at);
    real.raf(() => real.raf(done));
  });
}

const folder = `${out}/.${name}`;
rmSync(folder, { recursive: true, force: true });
mkdirSync(folder, { recursive: true });
let shot = 0;
await withApp({ ...size, base: `http://localhost:${port}/`, quality: phone ? 'low' : 'medium', motion: 'full', language: process.env.L ?? 'fr', init: clock }, async (page) => {
  await explore(page);
  await until(page, () => window.aether.engine().drawing === 'kerr', 'no engine', 90_000);
  const set = (o) => page.evaluate((x) => window.aether.useSingularity.getState().set(x), o);
  const run = async (seconds) => {
    for (let i = 0; i < seconds * FPS; i++) {
      await page.evaluate((ms) => window.film.step(ms), 1000 / FPS);
      await page.screenshot({ path: `${folder}/${String(shot++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
    }
  };
  const panel = page.locator('aside');
  const start = { compare: 0.998, dragging: 0.9, shadow: 0, phone: 0.9 }[name];
  await set({ spin: start });
  await until(page, (a) => window.aether.engine().spin === a, 'spin', 60_000, start);
  await page.keyboard.press(name === 'shadow' ? 'i' : 'e');
  await panel.waitFor();
  const middle = (l) => l.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  if (name === 'compare' || phone) await middle(panel.getByRole('button', { name: /Voir sans rotation|See without/ }));
  if (name === 'dragging') { await set({ dragging: true }); await panel.locator('figure [data-line]').waitFor(); await middle(panel.locator('figure').first()); }
  if (name === 'shadow') { await set({ phenomenon: 'shiftedShadow' }); await panel.locator('[data-open=true]').evaluate((e) => e.scrollIntoView({ block: 'start' })); }
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.film.start());
  await run(0.8);
  if (name === 'compare' || phone) for (let i = 0; i < 2; i++) { await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z' }))); await run(phone ? 1.5 : 1.8); }
  if (name === 'dragging') { await run(5); await set({ spin: -0.998 }); await run(6); await set({ spin: 0 }); await run(2); }
  if (name === 'shadow') { await page.evaluate(() => document.querySelector('aside [data-open=true] button[data-tone=main]').click()); await run(6); }
});
await server.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${folder}/%04d.jpg`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', `${out}/film-${name}.mp4`]);
rmSync(folder, { recursive: true, force: true });
console.log(name, shot, 'frames');
