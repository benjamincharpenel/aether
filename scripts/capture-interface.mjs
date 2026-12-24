/**
 * Pictures of the interface, to compare two builds: same screens, same sizes, same contents, scene at rest.
 *
 *   node scripts/capture-interface.mjs BUILD OUT [part of a name]
 *
 * SHOW_BUILD=1 keeps the date and the commit, blank otherwise. BUILD is a folder made by `npm run build`. Used for changes of typography; see docs/ART_DIRECTION.md.
 */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const [build, out, filter = ''] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const PORT = Number(process.env.PORT ?? 4190);
const server = await preview({ root: process.cwd(), configFile: false, base: './', build: { outDir: resolve(build) }, preview: { port: PORT, strictPort: true }, logLevel: 'error' });

const press = (key) => (page) => page.keyboard.press(key);
const panel = (page) => page.locator('aside');
const SCREENS = {
  '1-lancement': { intro: true },
  '2-explorer': { go: press('g') },
  // Its controls leave on their own: the pointer moves just before the picture.
  '3-contempler': { go: press('c'), last: async (page) => { await page.mouse.move(300, 300); await page.mouse.move(420, 380); await page.waitForTimeout(900); } },
  '4-experimenter': { go: press('e'), level: 'expert' },
  '5-atlas': { level: 'expert', go: async (page) => { await page.keyboard.press('a'); await panel(page).getByRole('searchbox').fill('disque'); await panel(page).getByRole('button', { name: /^Disque d’accrétion/ }).click(); } },
  '6-open-knowledge': { go: async (page) => { await page.keyboard.press('k'); await page.getByRole('dialog').getByRole('button', { name: /Modèles et approximations/ }).click(); await page.getByRole('dialog').getByRole('button', { name: /disque mince/ }).click(); await page.getByRole('dialog').locator('.katex').first().waitFor(); } },
  '7-parametres': { go: async (page) => { await page.getByRole('button', { name: 'Paramètres' }).first().click(); } },
  '8-accueil': { level: 'expert' },
  // The date and the commit change with each build: they are left blank, see `data-build`.
  '8-version': { level: 'expert', optional: true, go: async (page) => { await page.locator('[data-build=version]').first().click(); } },
  '9-mobile': { width: 390, height: 844, level: 'expert', go: press('i') },
  '10-observer': { go: press('i') },
  '11-mobile-anglais': { width: 390, height: 844, language: 'en', go: press('e') },
};
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [name, s] of Object.entries(SCREENS)) {
  if (!name.includes(filter)) continue;
  const page = await browser.newPage({ viewport: { width: s.width ?? 1440, height: s.height ?? 900 }, deviceScaleFactor: s.width ? 2 : 1 });
  await page.addInitScript(([language, level]) => {
    localStorage.setItem('aether.settings', JSON.stringify({ state: { language, level, quality: 'low', motion: 'reduced', rest: 'never', quiet: true }, version: 1 }));
    localStorage.setItem('aether.guide', JSON.stringify({ state: { tutorial: 'done', seen: ['explain', 'experiment', 'atlas', 'labels', 'contemplation'], tipsOn: false }, version: 1 }));
  }, [s.language ?? 'fr', s.level ?? 'discovery']);
  await page.goto(`http://localhost:${PORT}/#debug`);
  await page.locator('main button', { hasText: /Commencer|Begin/ }).waitFor({ timeout: 60_000 });
  if (!s.intro) {
    await page.keyboard.press('Escape');
    await page.locator('header').waitFor();
    await page.evaluate(() => window.aether.useSingularity.getState().set({ paused: true }));
    if (s.optional && !(await page.locator('[data-build]').count())) { await page.close(); continue; }
    await s.go?.(page);
  }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(s.intro ? 5000 : 3500);
  await s.last?.(page);
  if (!process.env.SHOW_BUILD) await page.addStyleTag({ content: '[data-build=commit], [data-build=date] { color: transparent !important; }' });
  await page.screenshot({ path: `${out}/${name}.png` });
  console.log(name);
  await page.close();
}
await browser.close();
await server.close();
process.exit();
