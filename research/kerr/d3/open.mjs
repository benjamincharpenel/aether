/** The page that draws with the classes of the application, in a browser without a graphics card. */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

export const VIEWS = { face: { polar: 82, distance: 23 }, pres: { polar: 82, distance: 8 }, haut: { polar: 24, distance: 30 }, tranche: { polar: 87.5, distance: 34 }, dessous: { polar: 106, distance: 21 } };
export async function open(file = new URL('../../accretion/compare.html', import.meta.url).href) {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage();
  page.on('pageerror', (e) => { throw e; });
  page.on('console', (m) => { if (m.type() === 'error') console.log(m.text().slice(0, 900)); });
  await page.goto(`${file}?driven`);
  await page.waitForFunction(() => window.compare);
  return { page, close: () => browser.close() };
}
export const keep = (name, result) => writeFileSync(new URL(`results/${name}.json`, import.meta.url), JSON.stringify(result, null, 1));
