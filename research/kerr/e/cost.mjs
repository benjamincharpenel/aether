/**
 * What the additions of phase E cost, on the built application, in SOFTWARE rendering: nothing here says anything of a
 * graphics card. For each state: frames drawn, time between two of them, and what the main thread spends per frame on
 * scripts, styles and layout, from the counters of the browser.
 *   npm run build && node research/kerr/e/cost.mjs
 */
import { writeFileSync } from 'node:fs';
import { preview } from 'vite';
import { explore, until, withApp } from '../../../tests/e2e/harness.mjs';
import { countGpu } from '../../../tools/count-gpu.mjs';

const server = await preview({ build: { outDir: 'dist' }, preview: { port: 4183, strictPort: true }, logLevel: 'error' });
const out = {};
await withApp({ width: 860, height: 560, quality: 'low', motion: 'full', init: countGpu }, async (page) => {
  await explore(page);
  await until(page, () => window.aether.engine().drawing === 'kerr', 'no engine', 90_000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  const counters = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const set = (o) => page.evaluate((x) => window.aether.useSingularity.getState().set(x), o);
  const arrives = (a) => until(page, (v) => window.aether.engine().spin === v, 'spin', 60_000, a);
  const frames = () => page.evaluate(() => window.framesDrawn);
  const measure = async (name, seconds = 6) => {
    await page.waitForTimeout(800);
    const [f, c] = [await frames(), await counters()];
    await page.waitForTimeout(1000 * seconds);
    const [f2, c2] = [await frames(), await counters()];
    const n = f2 - f;
    const per = (k) => Number(((1000 * (c2[k] - c[k])) / n).toFixed(3));
    out[name] = { frames: n, msBetweenFrames: Number(((1000 * (c2.Timestamp - c.Timestamp)) / n).toFixed(1)), scriptMs: per('ScriptDuration'), styleMs: per('RecalcStyleDuration'), layoutMs: per('LayoutDuration'), nodes: c2.Nodes, gpu: await page.evaluate(() => ({ ...window.gpu.live })) };
    console.log(name.padEnd(44), JSON.stringify(out[name]));
  };
  await set({ spin: 0.9 });
  await arrives(0.9);
  await page.keyboard.press('e');
  await page.locator('aside').waitFor();
  await measure('chosen rotation, panel open');
  await page.keyboard.press('z');
  await arrives(0);
  await measure('compared with none, kept');
  await page.keyboard.press('z');
  await arrives(0.9);
  await set({ dragging: true });
  await page.locator('aside [data-line]').waitFor({ state: 'attached' });
  await page.locator('aside figure [data-line]').first().evaluate((e) => e.closest('figure').scrollIntoView({ block: 'center' }));
  await measure('dragged space');
  await page.locator('aside').getByRole('switch', { name: /^Montrer aussi le gaz/ }).click();
  await measure('dragged space, with the gas');
  await set({ dragging: false });
  await measure('dragged space, closed again');
});
await server.close();
writeFileSync(new URL('results/cost.json', import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
