/**
 * What the music costs: time to the first screen, bytes before and after the sound, memory. Usage: audio-cost.mjs FOLDER [FOLDER...]
 * Software rendering, local files: only the differences between folders mean something.
 */
import { execSync } from 'node:child_process';
import { chromium } from 'playwright';
import { preview } from 'vite';

/** Resident memory of every process of the browser this script opened, in MB; shared pages are counted several times. */
const memory = async (browser) => {
  const session = await browser.newBrowserCDPSession();
  const { processInfo } = await session.send('SystemInfo.getProcessInfo');
  await session.detach();
  return Math.round(execSync(`ps -o rss= -p ${processInfo.map((p) => p.id).join(',')}`).toString().trim().split('\n').reduce((a, b) => a + Number(b), 0) / 1024);
};
const median = (list) => list.toSorted((a, b) => a - b)[Math.floor(list.length / 2)];
let port = 4200;
for (const outDir of process.argv.slice(2)) {
  const server = await preview({ build: { outDir }, preview: { port: ++port, strictPort: true }, logLevel: 'error' });
  const starts = [];
  let last = {};
  for (let i = 0; i < 3; i++) {
    const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
    let [bytes, sound] = [0, 0];
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    const names = new Map();
    cdp.on('Network.responseReceived', (e) => names.set(e.requestId, e.response.url));
    cdp.on('Network.dataReceived', (e) => { bytes += e.dataLength; if (/\.(m4a|webm|mp3)/.test(names.get(e.requestId) ?? '')) sound += e.dataLength; });
    await page.addInitScript(() => localStorage.setItem('aether.settings', JSON.stringify({ state: { language: 'fr', quality: 'low', motion: 'reduced' }, version: 1 })));
    await page.goto(`http://localhost:${port}/#debug`);
    await page.locator('main [aria-describedby]').waitFor();
    starts.push(await page.evaluate(() => performance.now()));
    if (i === 0) {
      const before = { bytes, sound };
      await page.keyboard.press('Escape');
      await page.locator('header').waitFor();
      await page.waitForTimeout(4000);
      const quiet = await memory(browser);
      await page.keyboard.press('s');
      await page.waitForTimeout(12_000);
      last = { avant: before, son: sound, memoireSansSon: quiet, memoireAvecSon: await memory(browser) };
      const next = page.getByRole('button', { name: 'Morceau suivant' });
      await page.getByRole('button', { name: 'Son', exact: true }).click({ timeout: 2000 }).catch(() => undefined);
      if (await next.count()) {
        for (let k = 0; k < 16; k++) { await next.click(); await page.waitForTimeout(1500); }
        last.apres16Changements = await memory(browser);
      }
    }
    await browser.close();
  }
  console.log(outDir, JSON.stringify({ pretMs: Math.round(median(starts)), ...last }));
  await server.close();
}
process.exit(0);
