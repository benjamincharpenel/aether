/**
 * Pictures of the real interface for the plates of phase E, in software rendering, untouched.
 *   node research/kerr/e/captures.mjs WHAT OUT      compare | dragging | questions | levels | knowledge | phone | wide
 *   L=en for English, PORT to run several at once
 */
import { mkdirSync } from 'node:fs';
import { preview } from 'vite';
import { explore, until, withApp } from '../../../tests/e2e/harness.mjs';

const [what, out] = process.argv.slice(2);
const language = process.env.L ?? 'fr', port = Number(process.env.PORT ?? 4183);
mkdirSync(out, { recursive: true });
const server = await preview({ build: { outDir: 'dist' }, preview: { port, strictPort: true }, logLevel: 'error' });
const SIZES = { phone: { width: 390, height: 844, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, wide: { width: 3440, height: 1440 } };
const QUALITY = { compare: 'high', wide: 'low', phone: 'medium', knowledge: 'low', levels: 'low' };
await withApp({ width: 1440, height: 900, ...SIZES[what], base: `http://localhost:${port}/`, language, quality: QUALITY[what] ?? 'medium', motion: 'reduced' }, async (page) => {
  const set = (o) => page.evaluate((x) => window.aether.useSingularity.getState().set(x), o);
  const arrives = (a) => until(page, (v) => window.aether.engine().spin === v, 'spin', 90_000, a);
  const spin = async (a) => { await set({ spin: a }); await arrives(a); };
  const panel = page.locator('aside');
  const shot = async (name, wait = 900) => {
    // Something moves, or the interface fades.
    await page.mouse.move(300 + Math.random() * 40, 420);
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${out}/${what}-${language}-${name}.png` });
    console.log(what, language, name);
  };
  const middle = (l) => l.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  const level = (l) => page.evaluate((x) => window.aether.useSettings.getState().set({ level: x }), l);
  const start = async (id) => {
    await set({ phenomenon: id });
    await panel.locator('[data-open=true]').getByRole('button', { name: /Faire l’expérience|Try the experiment/ }).click();
    await until(page, () => window.aether.engine().spin === window.aether.useSingularity.getState().spin, 'spin', 90_000);
    await page.waitForTimeout(700);
    await panel.locator('[data-open=true]').evaluate((e) => e.scrollIntoView({ block: 'start' }));
  };
  await explore(page);
  await until(page, () => window.aether.engine().drawing === 'kerr', 'no engine', 90_000);
  if (what === 'compare') {
    await page.keyboard.press('e');
    for (const a of (process.env.SPINS ?? '0.998,-0.998').split(',').map(Number)) {
      await spin(a);
      await middle(panel.getByRole('button', { name: /Voir sans rotation|See without/ }));
      await shot(`${a}`);
      await page.keyboard.press('z');
      await arrives(0);
      await shot(`${a}-without`);
      await page.keyboard.press('z');
      await arrives(a);
    }
  }
  if (what === 'dragging') {
    await set({ dragging: true });
    await page.keyboard.press('e');
    await panel.getByRole('switch', { name: /^Montrer aussi le gaz|^Show the gas too/ }).click();
    for (const a of [0, 0.5, 0.9, -0.9, 0.998, -0.998]) {
      await spin(a);
      await middle(panel.locator('figure').first());
      await shot(`${a}`);
    }
  }
  if (what === 'questions') {
    await page.keyboard.press('i');
    for (const id of (process.env.IDS ?? 'rotatingBlackHole,frameDragging,progradeDisk,ergosphere,shiftedShadow,retrogradeDisk').split(',')) { await start(id); await shot(id); }
  }
  if (what === 'levels') {
    await page.keyboard.press('i');
    await start('frameDragging');
    for (const l of ['discovery', 'enthusiast', 'expert']) {
      await level(l);
      await page.waitForTimeout(500);
      await panel.locator('[data-open=true] figure').first().evaluate((e) => e.scrollIntoView({ block: 'start' }));
      await shot(`${l}-diagram`);
      await panel.locator('[data-open=true] [class*=statement]').first().evaluate((e) => e.scrollIntoView({ block: 'start' }));
      await shot(`${l}-text`);
    }
  }
  if (what === 'knowledge') {
    await page.evaluate(() => window.aether.useSettings.getState().set({ level: 'enthusiast' }));
    await page.keyboard.press('a');
    await panel.getByRole('searchbox').fill(language === 'fr' ? 'lumière de retour' : 'returning light');
    await panel.getByRole('button', { name: /^(Lumière de retour|Returning light)/ }).first().click();
    await shot('atlas');
    await page.keyboard.press('k');
    const room = page.getByRole('dialog', { name: 'Open Knowledge' });
    await room.getByRole('searchbox').first().fill('Gravity Probe');
    await shot('search');
    await room.getByRole('button', { name: /Gravity Probe B/ }).first().click();
    await shot('source');
  }
  if (what === 'phone') {
    await spin(0.9);
    await page.keyboard.press('e');
    await middle(panel.getByRole('button', { name: /Voir sans rotation|See without/ }));
    await page.keyboard.press('z');
    await arrives(0);
    await shot('compare');
    await page.keyboard.press('z');
    await set({ dragging: true });
    await arrives(0.9);
    await middle(panel.locator('figure').first());
    await shot('dragging');
    await page.keyboard.press('i');
    await start('shiftedShadow');
    await shot('question');
    await page.keyboard.press('i');
    await panel.waitFor({ state: 'detached' });
    await shot('question-scene', 1500);
  }
  if (what === 'wide') {
    await page.keyboard.press('i');
    await start('shiftedShadow');
    await shot('question', 1500);
  }
});
await server.close();
