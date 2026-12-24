// Pictures of the Explore catalogue, taken from the application itself: no outside image is used.
//
//   npm run build && node scripts/capture-destinations.mjs
//
// One wide view of SINGULARITY and one picture per viewpoint, without interface, at high quality.
// Run it again whenever the views of a module change.
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';

const OUT = new URL('../src/assets/destinations/', import.meta.url);
await mkdir(OUT, { recursive: true });
const server = await preview({ preview: { port: 4184, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function open(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.addInitScript(() => {
    localStorage.setItem('aether.settings', JSON.stringify({ state: { quality: 'high', motion: 'reduced' }, version: 1 }));
    localStorage.setItem('aether.guide', JSON.stringify({ state: { tutorial: 'done', seen: [], tipsOn: false }, version: 1 }));
  });
  await page.goto('http://localhost:4184/#debug');
  await page.locator('main [aria-describedby]').waitFor({ timeout: 90_000 });
  await page.keyboard.press('Escape');
  await page.locator('header').first().waitFor();
  await page.keyboard.press('h');
  await page.waitForTimeout(5000); // the hint about the hidden interface leaves
  return page;
}

async function shoot(page, orbit, name, quality) {
  await page.evaluate((o) => window.aether.rig.jump(o), orbit);
  await page.waitForTimeout(4500);
  const png = (await page.screenshot({ timeout: 90_000 })).toString('base64');
  const webp = await page.evaluate(
    async ([data, q]) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      canvas.getContext('2d').drawImage(bitmap, 0, 0);
      const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: 'image/webp', quality: q })).arrayBuffer());
      return btoa(bytes.reduce((s, b) => s + String.fromCharCode(b), ''));
    },
    [png, quality],
  );
  const file = Buffer.from(webp, 'base64');
  await writeFile(new URL(`${name}.webp`, OUT), file);
  console.log(name, `${(file.length / 1024).toFixed(1)} kB`);
}

const first = await open(480, 300);
const views = (await first.evaluate(() => window.aether.vistas)).map((view, i) => [{ azimuth: 0.55 + i * 0.85, ...view }, `singularity-${i}`]);
const take = async (page) => {
  for (let next = views.shift(); next; next = views.shift()) await shoot(page, ...next, 0.74);
};
await Promise.all([take(first), open(480, 300).then(take)]);
await shoot(await open(1280, 640), { azimuth: 0.55, polar: 1.42, distance: 17 }, 'singularity', 0.8);
await browser.close();
await server.close();
