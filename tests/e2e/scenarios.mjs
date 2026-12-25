import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { shadeRays } from '../../research/kerr/d/shade.mjs';
import { countGpu } from '../../tools/count-gpu.mjs';
import { assert, BASE, explore, landed, listen, luminance, orbit, OUTPUT, photograph, settled, steady, until, withApp } from './harness.mjs';

/** What docs/SECURITY.md recommends to the host. The application must work under it. */
const SECURITY_HEADERS = JSON.parse(readFileSync(new URL('../../tools/security-headers.json', import.meta.url), 'utf8'));

/** A reference opens its sheet, which holds the link to the document, and closes back to the panel. */
async function checkSource(page, panel, title, url) {
  await panel.getByRole('button', { name: title }).first().click();
  const link = page.getByRole('dialog', { name: 'Open Knowledge' }).getByRole('link', { name: /Ouvrir le document|Open the document/ });
  assert((await link.getAttribute('href')) === url, `the sheet leads elsewhere: ${await link.getAttribute('href')}`);
  await page.keyboard.press('Escape');
  await link.waitFor({ state: 'detached' });
  await panel.waitFor();
}

/** Waits for the engine that knows rotation to have taken over from the first one. */
const kerrDraws = (page) => until(page, () => window.aether.engine().drawing === 'kerr', 'the engine with rotation never draws', 90_000);

/** Without that engine: a hole on screen, no control that would move nothing, and no word nor value of a rotation. */
async function withoutRotation(page, status, words) {
  await until(page, (s) => window.aether.engine().status === s, `the engine is not said to be ${status}`, 40_000, status);
  // Even asked for from elsewhere, a rotation that is not drawn is not measured.
  await page.evaluate(() => { window.aether.useSingularity.getState().set({ paused: true, spin: 0.9 }); window.aether.rig.jump({ azimuth: 0.55, polar: 1.2, distance: 14 }); });
  await photograph(page, `without-${status}`);
  assert((await page.evaluate(() => window.aether.engine())).drawing === 'schwarzschild', 'another engine draws');
  await page.keyboard.press('e');
  const panel = page.locator('aside');
  await panel.getByText(words).waitFor();
  assert((await panel.getByRole('slider', { name: 'Rotation du trou noir', exact: true }).count()) === 0, 'a control that moves nothing');
  const share = await panel.locator('dl > div', { hasText: 'Énergie de masse changée en lumière' }).locator('dd').first().textContent();
  assert(share.startsWith('5,7'), `the values are not those of the hole on screen: ${share}`);
  assert((await page.getByText('Ombre, largeur').count()) === 0, 'the shadow is measured as if it rotated');
  await panel.getByText('n’utilise que l’exposition fixe').waitFor();
}

export const scenarios = {
  'introduction, approach and arrival': () =>
    withApp({ width: 480, height: 300 }, async (page) => {
      const start = await orbit(page);
      await page.locator('main button', { hasText: 'Commencer' }).click();
      await page.getByText('Passer l’approche').waitFor();
      await until(page, () => window.aether.rig.current.distance < 100, 'the camera does not approach');
      await landed(page);
      const end = await orbit(page);
      assert(start.distance > 150 && end.distance < 30, `unexpected distances ${start.distance} ${end.distance}`);
    }),

  'reduced motion replaces the approach by a cut': () =>
    withApp({ width: 480, height: 300, motion: 'system', reducedMotion: 'reduce' }, async (page) => {
      const start = await orbit(page);
      await page.waitForTimeout(600);
      assert((await orbit(page)).azimuth === start.azimuth, 'the camera drifts despite reduced motion');
      await page.locator('main button', { hasText: 'Commencer' }).click();
      await page.locator('header').waitFor({ timeout: 5000 });
      assert((await orbit(page)).distance === 23, 'the camera is not at its home position');
    }),

  'camera: keyboard, mouse, wheel, reset, observation': () =>
    withApp({ width: 480, height: 300 }, async (page) => {
      await explore(page);
      const home = await orbit(page);
      await page.keyboard.press('ArrowRight');
      await until(page, () => window.aether.rig.current.azimuth > 0.6, 'arrow key does not turn');
      await page.mouse.move(240, 120);
      await page.mouse.down();
      await page.mouse.move(240, 60, { steps: 4 });
      await page.mouse.up();
      await until(page, () => window.aether.rig.current.polar > 1.6, 'dragging does not tilt');
      await page.mouse.wheel(0, -400);
      await until(page, () => window.aether.rig.current.distance < 19, 'wheel does not zoom');
      await page.keyboard.press('r');
      await until(page, () => window.aether.rig.mode === 'free' && Math.abs(window.aether.rig.current.distance - 23) < 0.01, 'reset fails');
      const back = await orbit(page);
      assert(Math.abs(back.polar - home.polar) < 1e-6, 'reset does not restore the inclination');
      await page.keyboard.press('o');
      await until(page, () => window.aether.rig.mode === 'observe' && window.aether.rig.current.azimuth > 0.58, 'observation does not move');
      await page.keyboard.press('ArrowLeft');
      assert((await page.evaluate(() => window.aether.rig.mode)) === 'free', 'an input does not take back control');
    }),

  'interface: hide, language, modules, settings, persistence': () =>
    withApp({ width: 1000, height: 620 }, async (page) => {
      await explore(page);
      await page.keyboard.press('h');
      await page.locator('header').waitFor({ state: 'detached' });
      await page.mouse.click(300, 300);
      await page.locator('header').waitFor();

      await page.getByRole('button', { name: 'Choisir un module' }).click();
      const modules = page.getByRole('dialog').locator('li button');
      assert((await modules.count()) === 7, 'seven modules expected');
      assert((await page.getByRole('dialog').locator('li button:disabled').count()) === 6, 'six modules must be unavailable');
      assert((await page.getByText('Pas encore développé').count()) === 6, 'unavailable modules are not labelled');
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'detached' });

      await page.getByRole('button', { name: 'Switch to English' }).click();
      await page.getByRole('button', { name: 'Settings' }).click();
      await page.getByRole('radio', { name: 'Medium' }).click();
      await page.getByText('FPS').waitFor();
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'Sound', exact: true }).click();
      await page.getByRole('switch', { name: 'Sound' }).click();
      await page.getByRole('switch', { name: 'Sound', checked: true }).waitFor();
      await page.keyboard.press('Escape');
      await page.reload();
      await page.getByText('Begin exploration').waitFor();
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('aether.settings')).state);
      assert(saved.quality === 'medium' && saved.language === 'en', 'settings are not persisted');
      assert((await page.evaluate(() => document.documentElement.lang)) === 'en', 'document language not updated');
    }),

  'scientific panel: explanations and parameters': () =>
    withApp({ width: 1100, height: 680 }, async (page) => {
      await explore(page);
      await page.keyboard.press('i');
      const panel = page.locator('aside');
      await panel.getByRole('button', { name: 'Dernière orbite stable' }).click();
      await panel.getByText('32,6 min').waitFor(); // 2 pi sqrt(54) r_s / c, with r_s / c = 42.36 s
      await page.screenshot({ path: `${OUTPUT}panel.png` });
      await panel.getByRole('radio', { name: 'Expérimenter' }).click();
      await panel.getByRole('switch', { name: /Courbure/ }).click();
      assert((await page.evaluate(() => window.aether.useSingularity.getState().lensing)) === false, 'lensing switch');
      await panel.getByRole('button', { name: 'Cygnus X-1' }).click();
      await panel.getByText('62,6 km').waitFor(); // Schwarzschild radius of 21.2 solar masses
      await panel.getByText('Rayons X').waitFor();
      const inner = panel.getByRole('slider', { name: 'Rayon interne du disque' });
      await inner.press('End');
      assert((await page.evaluate(() => window.aether.useSingularity.getState().innerRadius)) === 9, 'inner radius slider');
      await panel.getByRole('button', { name: 'Rétablir' }).click();
      assert((await page.evaluate(() => window.aether.useSingularity.getState().lensing)) === true, 'parameters not restored');
      await panel.getByRole('radio', { name: 'Modèle' }).click();
      await checkSource(page, panel, /Image of a spherical black hole/, 'https://ui.adsabs.harvard.edu/abs/1979A%26A....75..228L/abstract');
    }),

  'physics: the rendered shadow has the size predicted by general relativity': () =>
    withApp({ width: 900, height: 700, quality: 'medium' }, async (page) => {
      await explore(page);
      await page.keyboard.press('h');
      // The interface leaves and the subject comes back to the centre: cheaper to watch from afar.
      await page.evaluate(() => window.aether.rig.jump({ azimuth: 0.5, polar: 0.03, distance: 240 }));
      await settled(page);
      const report = [];
      for (const distance of [12, 23]) {
        await page.evaluate((d) => {
          window.aether.useSingularity.getState().set({ paused: true, bloom: 0, exposure: 2.5 });
          window.aether.rig.jump({ azimuth: 0.5, polar: 0.03, distance: d });
        }, distance);
        const { view: { cx, cy, focal }, picture } = await photograph(page, `shadow-${distance}`, 8);
        const at = await luminance(page, picture);
        const sin = ((3 * Math.sqrt(3)) / 2 / distance) * Math.sqrt(1 - 1 / distance);
        const expected = focal * Math.tan(Math.asin(sin));
        // First light met from the centre outwards: the photon ring, at the edge of the shadow.
        const radii = [];
        for (let a = 0; a < 360; a += 10) {
          const c = Math.cos((a * Math.PI) / 180);
          const s = Math.sin((a * Math.PI) / 180);
          let r = expected * 0.5;
          while (r < expected * 1.5 && at(cx + r * c, cy + r * s) < 40) r += 0.5;
          radii.push(r);
        }
        radii.sort((x, y) => x - y);
        const measured = radii[radii.length / 2];
        const error = measured / expected - 1;
        report.push(`${distance} r_s: ${measured.toFixed(1)} px, theory ${expected.toFixed(1)} px`);
        assert(Math.abs(error) < 0.03, `shadow ${(error * 100).toFixed(1)} % off (${report.at(-1)})`);
      }
      return report;
    }),

  'sky: catalogue stars are drawn where they should be': () =>
    withApp({ width: 900, height: 700, quality: 'medium' }, async (page) => {
      await explore(page);
      await page.keyboard.press('h');
      await page.evaluate(() => {
        window.aether.useSingularity.getState().set({ lensing: false, stars: 2 });
        window.aether.rig.jump({ azimuth: 2.2, polar: 1.3, distance: 240 });
      });
      const { view: v, picture } = await photograph(page, 'sky');
      const m = await page.evaluate(() => [...window.aether.skyRotation]);
      const at = await luminance(page, picture);
      const file = Buffer.from(readFileSync(new URL('../../public/assets/stars.txt', import.meta.url), 'utf8'), 'base64');
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      let checked = 0;
      for (let i = 0; checked < 12; i++) {
        const d = [0, 2, 4].map((o) => file.readInt16LE(i * 10 + o) / 32767);
        const w = [0, 3, 6].map((c) => dot([m[c], m[c + 1], m[c + 2]], d));
        const depth = -dot(w, v.toCamera);
        if (depth <= 0) continue;
        const x = v.cx + (dot(w, v.right) / depth) * v.focal;
        const y = v.cy - (dot(w, v.up) / depth) * v.focal;
        if (x < 20 || y < 20 || x > 880 || y > 680 || Math.hypot(x - v.cx, y - v.cy) < 90) continue;
        let peak = 0;
        for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) peak = Math.max(peak, at(x + dx, y + dy));
        assert(peak > 90, `star ${i} missing at ${x.toFixed(0)}, ${y.toFixed(0)} (peak ${peak})`);
        checked++;
      }
    }),

  'GPU: resources are released, a lost context recovers': () =>
    withApp(
      {
        width: 480,
        height: 300,
        // Objects of the lost context are already gone when their owners free them.
        tolerate: [/object does not belong to this context/, /CONTEXT_LOST_WEBGL|context lost/i],
        init: () => {
          const live = { textures: 0, programs: 0 };
          window.live = live;
          const wrap = (name, key, step) => {
            const original = WebGL2RenderingContext.prototype[name];
            WebGL2RenderingContext.prototype[name] = function (...args) {
              if (name.startsWith('create') || args[0]) live[key] += step;
              return original.apply(this, args);
            };
          };
          wrap('createTexture', 'textures', 1);
          wrap('deleteTexture', 'textures', -1);
          wrap('createProgram', 'programs', 1);
          wrap('deleteProgram', 'programs', -1);
        },
      },
      async (page) => {
        await explore(page);
        await page.getByRole('button', { name: 'Paramètres' }).click();
        const pick = async (name) => {
          await page.getByRole('radio', { name, exact: true }).click();
          await page.waitForTimeout(1800);
        };
        await pick('Moyenne');
        await pick('Basse');
        const before = await page.evaluate(() => ({ ...window.live }));
        await pick('Moyenne');
        await pick('Basse');
        await pick('Haute'); // larger sky: baked again
        await page.waitForTimeout(3000);
        await pick('Basse');
        await page.waitForTimeout(2000);
        const after = await page.evaluate(() => ({ ...window.live }));
        assert(after.textures <= before.textures && after.programs <= before.programs,
          `leak: ${JSON.stringify(before)} -> ${JSON.stringify(after)}`);
        await page.keyboard.press('Escape');

        await page.evaluate(() => {
          window.lose = document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context');
          window.lose.loseContext();
        });
        await page.getByText('Le contexte graphique a été perdu').waitFor();
        await page.evaluate(() => window.lose.restoreContext());
        await page.getByText('Le contexte graphique a été perdu').waitFor({ state: 'detached' });
        await page.waitForTimeout(3000);
        const at = await luminance(page, await page.screenshot({ path: `${OUTPUT}restored.png` }));
        let lit = 0;
        for (let x = 0; x < 480; x += 8) for (let y = 60; y < 240; y += 8) if (at(x, y) > 60) lit++;
        assert(lit > 60, `the image does not come back (${lit} lit samples)`);
      },
    ),

  'small touch screen: nothing overflows': () =>
    withApp({ width: 390, height: 780, hasTouch: true, isMobile: true }, async (page) => {
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `${OUTPUT}mobile-intro.png` });
      await explore(page);
      await page.getByRole('button', { name: 'Comprendre' }).tap();
      await page.locator('aside').waitFor();
      await page.waitForTimeout(2500);
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll('header *, aside *, [role=group] *')]
          .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1); })
          .map((e) => e.outerHTML.slice(0, 80)));
      await page.screenshot({ path: `${OUTPUT}mobile.png` });
      assert(overflow.length === 0, `overflow: ${overflow.join(' | ')}`);
    }),

  'understanding: explanations by mouse, keyboard and pointer': () =>
    withApp({ width: 1280, height: 760 }, async (page) => {
      await explore(page);
      await page.getByRole('button', { name: 'Afficher les mesures' }).click();
      const popover = page.locator('body > [role=dialog]');
      const value = page.getByRole('button', { name: '23,0 rs' });
      await value.click();
      await popover.getByText('Rayon de Schwarzschild').waitFor();
      await popover.getByText(/distance de la Terre au Soleil/).waitFor();
      await popover.getByText(/trajet pour la lumière/).waitFor();
      // The explanation follows the value.
      await page.evaluate(() => window.aether.rig.jump({ azimuth: 0.5, polar: 1.4, distance: 100 }));
      await popover.getByText(/8,49/).waitFor();
      const box = await popover.boundingBox();
      assert(box.x >= 0 && box.y >= 0 && box.x + box.width <= 1280 && box.y + box.height <= 760, 'explanation outside the window');
      await page.mouse.click(700, 200);
      await popover.waitFor({ state: 'detached' });

      // Keyboard: Enter opens and moves the focus in, Escape closes and gives it back.
      const clock = page.getByRole('button', { name: 'Horloge locale' });
      await clock.focus();
      await page.keyboard.press('Enter');
      await popover.getByText('Dilatation temporelle').waitFor();
      assert(await popover.evaluate((e) => e === document.activeElement), 'focus does not enter the explanation');
      await page.keyboard.press('Escape');
      await popover.waitFor({ state: 'detached' });
      assert(await clock.evaluate((e) => e === document.activeElement), 'focus is not given back');
      assert((await page.locator('[class*=topBar]').count()) === 1, 'Escape did more than closing the explanation');

      // Pointer: a pause shows, leaving hides, and the pointer may enter the explanation.
      await clock.hover();
      await popover.waitFor();
      await popover.hover();
      await page.waitForTimeout(500);
      assert((await popover.count()) === 1, 'the explanation vanishes under the pointer');
      await page.mouse.move(700, 200);
      await popover.waitFor({ state: 'detached' });

      await clock.click();
      await popover.getByRole('button', { name: 'Ouvrir dans l’Atlas' }).click();
      await page.locator('aside').getByRole('heading', { name: /Dilatation temporelle/ }).waitFor();
    }),

  'understanding: three levels, instant, saved, without touching the scene': () =>
    withApp(
      {
        width: 1100,
        height: 700,
        init: () => {
          window.gpu = { textures: 0, programs: 0, targets: 0, uploads: 0 };
          const count = (name, key) => {
            const original = WebGL2RenderingContext.prototype[name];
            WebGL2RenderingContext.prototype[name] = function (...args) {
              window.gpu[key] += 1;
              return original.apply(this, args);
            };
          };
          count('createTexture', 'textures');
          count('createProgram', 'programs');
          count('createFramebuffer', 'targets');
          count('texImage2D', 'uploads');
        },
      },
      async (page) => {
        await explore(page);
        await page.keyboard.press('i');
        const panel = page.locator('aside');
        const level = (name) => panel.getByRole('radio', { name, exact: true });
        assert((await level('Découverte').getAttribute('aria-checked')) === 'true', 'Discovery is not the default level');
        await panel.getByRole('button', { name: /\? ?Horizon des événements$/ }).click();
        await panel.getByText('L’horizon est une limite invisible').waitFor();
        assert((await panel.locator('.katex').count()) === 0, 'a formula is imposed on beginners');
        await page.waitForTimeout(1500);

        const before = await page.evaluate(() => {
          window.canvas = document.querySelector('canvas');
          return { ...window.gpu };
        });
        const start = await page.evaluate(() => performance.now());
        await level('Passionné').click();
        await panel.getByText('proportionnel à la masse').first().waitFor();
        await panel.locator('.katex').first().waitFor();
        await level('Expert').click();
        await panel.getByText('singularité de coordonnées').waitFor();
        await panel.getByText('Forces de marée').first().waitFor({ timeout: 100 }).catch(() => undefined);
        await page.keyboard.press('a');
        await panel.getByRole('searchbox').fill('kelvin');
        await panel.getByRole('button', { name: /^Kelvin/ }).click();
        await page.waitForTimeout(800);
        const after = await page.evaluate(() => ({ ...window.gpu }));
        assert(JSON.stringify(before) === JSON.stringify(after), `the scene was rebuilt: ${JSON.stringify(before)} -> ${JSON.stringify(after)} since ${start}`);
        assert(await page.evaluate(() => window.canvas === document.querySelector('canvas')), 'the canvas was replaced');

        await page.reload();
        await page.locator('main [aria-describedby]').waitFor();
        await explore(page);
        await page.keyboard.press('i');
        assert((await level('Expert').getAttribute('aria-checked')) === 'true', 'the level is not saved');
        await page.getByRole('button', { name: 'Paramètres' }).click();
        await page.getByRole('dialog').getByRole('radio', { name: 'Découverte' }).click();
        await page.keyboard.press('Escape');
        assert((await level('Découverte').getAttribute('aria-checked')) === 'true', 'the settings do not change the level');
      },
    ),

  'understanding: Atlas, search, links and scene': () =>
    withApp({ width: 1100, height: 700 }, async (page) => {
      await explore(page);
      await page.keyboard.press('a');
      const panel = page.locator('aside');
      await panel.getByText('Trous noirs').waitFor();
      assert((await panel.locator('ul button').count()) === 7, 'seven categories expected');
      const search = panel.getByRole('searchbox');
      await search.fill('M☉');
      await panel.locator('ul button').first().click();
      await panel.getByRole('heading', { name: /Masse solaire/ }).waitFor();
      // Letters typed in the search are not shortcuts.
      const pose = await orbit(page);
      await search.click();
      await page.keyboard.type('horizon');
      assert((await page.locator('[class*=topBar]').count()) === 1 && (await orbit(page)).distance === pose.distance, 'typing triggers shortcuts');
      await panel.getByRole('button', { name: /^Horizon des événements/ }).first().click();
      await panel.getByRole('heading', { name: /Horizon des événements/ }).waitFor();
      await panel.getByRole('button', { name: 'ombre', exact: true }).click();
      await panel.getByRole('heading', { name: /Ombre du trou noir/ }).waitFor();
      await panel.getByRole('button', { name: 'Montrer dans la scène' }).click();
      await until(page, () => Math.abs(window.aether.rig.current.distance - 17) < 0.05, 'the camera does not go to the phenomenon');
      assert((await page.evaluate(() => window.aether.useSingularity.getState().phenomenon)) === 'shadow', 'the phenomenon is not marked');
      await panel.getByRole('button', { name: 'Retour' }).click();
      await panel.getByRole('heading', { name: /Horizon des événements/ }).waitFor();
      await page.getByRole('button', { name: 'Switch to English' }).click();
      await panel.getByRole('heading', { name: /Event horizon/ }).waitFor();
      await checkSource(page, panel, /Lecture notes on general relativity/, 'https://arxiv.org/abs/gr-qc/9712019');
      await page.screenshot({ path: `${OUTPUT}atlas.png` });
      await page.keyboard.press('a');
      await panel.getByRole('radio', { name: 'Observe' }).waitFor();
    }),

  'understanding: comparisons and formulas follow the parameters': () =>
    withApp({ width: 1100, height: 700 }, async (page) => {
      await explore(page);
      await page.keyboard.press('i');
      const panel = page.locator('aside');
      await panel.getByRole('radio', { name: 'Expérimenter' }).click();
      await panel.getByText('4,3 millions de fois la masse du Soleil').waitFor();
      await panel.getByText('fois le diamètre du Soleil').waitFor();
      await panel.getByRole('button', { name: 'M87*' }).click();
      await panel.getByText('6,5 milliards de fois la masse du Soleil').waitFor();
      await panel.getByText('fois le diamètre de l’orbite de Neptune').waitFor();
      await panel.getByText('À l’échelle.').waitFor();
      const slider = panel.getByRole('slider', { name: 'Masse' });
      await slider.press('Home');
      await panel.getByText('environ 3 fois la masse du Soleil').waitFor();
      await panel.getByText('1 million de fois la masse de la Terre').waitFor();

      await panel.getByRole('radio', { name: 'Observer' }).click();
      await panel.getByRole('button', { name: /\? ?Horizon des événements$/ }).click();
      await panel.getByRole('button', { name: 'Voir la formule' }).click();
      await panel.locator('.katex-display').first().waitFor();
      const outcome = panel.getByText('8,86 km');
      await outcome.first().waitFor(); // 3 solar masses
      await panel.locator('.katex-display [data-symbol=c]').first().click();
      await page.locator('body > [role=dialog]').getByText('Vitesse de la lumière dans le vide').waitFor();
      await page.keyboard.press('Escape');
      await page.evaluate(() => window.aether.useSingularity.getState().set({ mass: 10 }));
      await panel.getByText('29,5 km').first().waitFor();
      await page.screenshot({ path: `${OUTPUT}formula.png` });
    }),

  'understanding: every phenomenon is located, hidden interface stays bare': () =>
    withApp({ width: 960, height: 560 }, async (page) => {
      await explore(page);
      await page.keyboard.press('i');
      const panel = page.locator('aside');
      const labels = page.locator('[class*=label] button');
      const topics = panel.locator('h3 button');
      const names = await topics.allTextContents();
      assert(names.length === 16, `ten phenomena and six questions about rotation expected, ${names.length} found`);
      await kerrDraws(page);
      for (const [i, name] of names.entries()) {
        await topics.nth(i).click();
        // Those about rotation come with an experiment, which places the camera as well.
        await panel.getByRole('button', { name: i < 10 ? 'Se placer au meilleur point de vue' : 'Faire l’expérience' }).last().click();
        // Dragged space has no place on the picture: its diagram is in the panel.
        if (name.includes('Entraînement de l’espace')) { await panel.locator('figure svg [data-line]').waitFor(); continue; }
        await page.waitForTimeout(300);
        await page.evaluate(() => { const { rig } = window.aether; rig.flyTo({ ...rig.current }, { duration: 0 }); });
        await until(page, () => [...document.querySelectorAll('[class*=label]')].some((e) => e.textContent && getComputedStyle(e).visibility === 'visible'), `nothing locates "${name}"`);
        const covered = await labels.evaluateAll((all) => all.filter((e) => getComputedStyle(e).visibility === 'visible' && e.getBoundingClientRect().right > document.querySelector('aside').getBoundingClientRect().left).length);
        assert(covered === 0, `the label of "${name}" is under the panel`);
      }
      await labels.locator('visible=true').first().click();
      await page.locator('body > [role=dialog]').getByText('Dernière orbite stable').first().waitFor();
      await page.keyboard.press('Escape');
      await page.keyboard.press('h');
      await page.locator('[class*=topBar]').waitFor({ state: 'detached' });
      assert((await labels.count()) === 0 && (await page.locator('[class*=label]').count()) === 0, 'labels remain on the bare scene');
    }),

  'understanding: small touch screen': () =>
    withApp({ width: 390, height: 780, hasTouch: true, isMobile: true }, async (page) => {
      await explore(page);
      await page.getByRole('button', { name: 'Comprendre' }).tap();
      const panel = page.locator('aside');
      await panel.getByRole('radio', { name: 'Expérimenter' }).tap();
      await panel.getByRole('button', { name: /4,3 millions de/ }).tap();
      const popover = page.locator('body > [role=dialog]');
      await popover.getByText('Masse solaire').waitFor();
      const box = await popover.boundingBox();
      assert(box.x >= 0 && box.x + box.width <= 390 && box.y >= 0 && box.y + box.height <= 780, 'explanation outside the screen');
      await page.screenshot({ path: `${OUTPUT}mobile-explain.png` });
      await popover.getByRole('button', { name: 'Ouvrir dans l’Atlas' }).tap();
      await panel.getByRole('heading', { name: /Masse solaire/ }).waitFor();
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll('aside *')]
          .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && !e.closest('.katex') && (r.right > innerWidth + 1 || r.left < -1); })
          .map((e) => e.outerHTML.slice(0, 80)));
      assert(overflow.length === 0, `overflow: ${overflow.join(' | ')}`);
    }),

  'flow: first launch, the tour is done with one\'s own gestures': () =>
    withApp({ width: 1100, height: 700, firstVisit: true }, async (page) => {
      await explore(page);
      const card = page.getByRole('dialog', { name: 'Prise en main' });
      await card.waitFor();
      assert(await card.evaluate((c) => [...c.querySelectorAll('button')].every((b) => b.offsetHeight <= 48)), 'a button of the welcome card breaks onto two lines');
      await card.getByRole('heading', { name: 'Bienvenue dans AETHER' }).waitFor();
      const box = await card.boundingBox();
      assert(box.width * box.height < 0.2 * 1100 * 700, 'the card hides too much of the scene');
      await card.getByRole('button', { name: 'Prendre les commandes' }).click();
      const step = (name) => card.getByRole('heading', { name }).waitFor();

      await step('Tournez autour');
      await page.mouse.move(500, 200);
      await page.mouse.down();
      await page.mouse.move(640, 215, { steps: 5 });
      await page.mouse.up();
      await step('Approchez-vous');
      assert((await page.evaluate(() => document.documentElement.dataset.spot)) === 'zoom', 'the zoom is not pointed at');
      await page.mouse.wheel(0, -300);
      await step('Mettez des noms');
      await page.getByRole('button', { name: 'Nommer ce que l’on voit' }).click();
      await step('Changez d’endroit');
      await page.getByRole('button', { name: /Choisir un module/ }).click();
      await page.getByRole('dialog', { name: 'Explorer' }).waitFor();
      await page.getByRole('button', { name: 'En surplomb' }).click();
      await step('Suivez votre curiosité');
      await page.getByRole('button', { name: 'Comprendre' }).click();
      await page.locator('aside').waitFor();
      await card.getByText('C’est fait.').waitFor();
      const [c, p] = [await card.boundingBox(), await page.locator('aside').boundingBox()];
      assert(c.x + c.width <= p.x + 1, 'the card is under the panel');
      await card.getByRole('button', { name: 'Continuer' }).click();
      await step('Ou regardez, simplement');
      await page.getByRole('button', { name: 'Contempler', exact: true }).click();
      // The card of the tour, on its way out, holds the same words.
      await page.getByRole('status').filter({ hasText: 'Échap pour revenir' }).waitFor();
      await card.waitFor({ state: 'detached' });
      await page.keyboard.press('Escape');
      await page.locator('[class*=topBar]').waitFor();
      assert((await card.count()) === 0, 'the tour does not end');
      assert((await page.evaluate(() => JSON.parse(localStorage.getItem('aether.guide')).state.tutorial)) === 'done', 'the end is not saved');
      await page.reload();
      await page.locator('main [aria-describedby]').waitFor();
      await explore(page);
      await page.waitForTimeout(2500);
      assert((await card.count()) === 0, 'the tour is offered again');
    }),

  'flow: the tour can be declined, walked back, left and replayed': () =>
    withApp({ width: 1000, height: 640, firstVisit: true, language: 'en' }, async (page) => {
      await explore(page);
      const card = page.getByRole('dialog', { name: 'First steps' });
      await card.getByRole('button', { name: 'Explore freely' }).click();
      await card.waitFor({ state: 'detached' });
      const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('aether.guide')).state);
      assert((await saved()).tutorial === 'skipped', 'declining is not saved');

      await page.getByRole('button', { name: 'Settings' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Replay the first steps' }).click();
      await card.getByRole('heading', { name: 'Turn around it' }).waitFor();
      await card.getByRole('button', { name: 'Skip this step' }).click();
      await card.getByRole('heading', { name: 'Move closer' }).waitFor();
      await card.getByRole('button', { name: 'Previous' }).click();
      await card.getByRole('heading', { name: 'Turn around it' }).waitFor();
      // The keyboard does it too, and the scene keeps its shortcuts meanwhile.
      for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
      await card.getByRole('heading', { name: 'Move closer' }).waitFor();
      await page.keyboard.press('Escape');
      await card.waitFor({ state: 'detached' });
      assert((await page.locator('[class*=topBar]').count()) === 1, 'Escape did more than leaving the tour');
      assert((await page.evaluate(() => document.documentElement.dataset.spot)) === undefined, 'a highlight remains');
    }),

  'flow: tour on a small touch screen': () =>
    withApp({ width: 390, height: 780, hasTouch: true, isMobile: true, firstVisit: true }, async (page) => {
      await explore(page);
      const card = page.getByRole('dialog', { name: 'Prise en main' });
      const holds = async () => {
        const out = await card.evaluate((c) => {
          const r = c.getBoundingClientRect();
          return [...c.querySelectorAll('button, p, h2')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.left < r.left || b.right > r.right + 0.5 || b.bottom > r.bottom + 0.5); }).map((e) => e.textContent);
        });
        assert(out.length === 0, `sticks out of the card: ${out.join(', ')}`);
      };
      for (const width of [320, 360, 390]) {
        await page.setViewportSize({ width, height: 780 });
        await card.waitFor();
        await holds();
      }
      await card.getByRole('button', { name: 'Prendre les commandes' }).tap();
      await card.getByText('Faites glisser un doigt').waitFor();
      const fits = async (what) => {
        const b = await what.boundingBox();
        assert(b.x >= 0 && b.x + b.width <= 390 && b.y >= 0 && b.y + b.height <= 780, 'outside the screen');
      };
      await fits(card);
      await holds();
      await page.screenshot({ path: `${OUTPUT}mobile-tour.png` });
      await card.getByRole('button', { name: 'Passer cette étape' }).tap();
      await page.getByRole('button', { name: 'Se rapprocher' }).tap();
      await card.getByRole('heading', { name: 'Mettez des noms' }).waitFor();
      await page.getByRole('button', { name: 'Nommer ce que l’on voit' }).tap();
      await card.getByRole('heading', { name: 'Changez d’endroit' }).waitFor();
      await holds();
      await card.getByRole('button', { name: 'Quitter la visite' }).tap();
      await card.waitFor({ state: 'detached' });
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('header button, [role=group] button')]
          .map((e) => [e.getAttribute('aria-label') ?? e.textContent, e.getBoundingClientRect()])
          .filter(([, r]) => r.width > 0 && (r.width < 40 || r.height < 40))
          .map(([name, r]) => `${name} ${Math.round(r.width)}x${Math.round(r.height)}`));
      assert(small.length === 0, `targets too small for a finger: ${small.join(', ')}`);
      await page.getByRole('button', { name: 'Contempler', exact: true }).tap();
      await page.getByText('Touchez l’écran pour retrouver').waitFor();
      await fits(page.getByRole('group', { name: 'Commandes de contemplation' }));
      await page.screenshot({ path: `${OUTPUT}mobile-contemplation.png` });
      // The controls may have left during the shot: a touch brings them back, as the hint says.
      const leave = page.getByRole('button', { name: 'Quitter' });
      for (let i = 0; i < 6 && (await leave.count()) > 0; i++) {
        await page.touchscreen.tap(195, 260);
        await leave.tap({ timeout: 6000 }).catch(() => undefined);
      }
      await page.locator('[class*=topBar]').waitFor();
    }),

  'flow: four intentions, one step from anywhere': () =>
    withApp({ width: 1100, height: 700 }, async (page) => {
      await explore(page);
      const panel = page.locator('aside');
      const nav = (name) => page.getByRole('navigation').getByRole('button', { name });
      const at = (name) => panel.getByRole('radio', { name, exact: true }).getAttribute('aria-checked');
      await nav('Expérimenter').click();
      await panel.getByText('Courbure de la lumière').waitFor();
      await nav('Comprendre').click();
      await panel.getByText('Pourquoi le centre est-il noir').waitFor();
      assert((await at('Observer')) === 'true', 'Understand does not open the observations');
      await panel.getByRole('radio', { name: 'Atlas', exact: true }).click();
      await panel.getByRole('searchbox').waitFor();
      assert((await nav('Comprendre').getAttribute('aria-pressed')) === 'true', 'the bar does not say where one is');
      await nav('Comprendre').click(); // the same button closes
      await panel.waitFor({ state: 'detached' });

      // Keys do what buttons do, and Escape undoes one thing at a time.
      await page.keyboard.press('e');
      await panel.getByText('Courbure de la lumière').waitFor();
      await page.keyboard.press('g');
      await page.getByRole('dialog', { name: 'Explorer' }).waitFor();
      await page.keyboard.press('Escape');
      await page.getByRole('dialog', { name: 'Explorer' }).waitFor({ state: 'detached' });
      assert((await panel.count()) === 1, 'Escape closed two things');
      await page.keyboard.press('Escape');
      await panel.waitFor({ state: 'detached' });

      // Keyboard focus goes into the panel and comes back to its button.
      await nav('Comprendre').focus();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Enter');
      await panel.waitFor();
      await until(page, () => document.activeElement?.tagName === 'ASIDE', 'the focus does not follow into the panel');
      await page.keyboard.press('Escape');
      await panel.waitFor({ state: 'detached' });
      await until(page, () => document.activeElement?.dataset.guide === 'understand', 'the focus is lost when the panel closes');

      // A chosen view, from the index.
      await page.keyboard.press('g');
      await page.getByRole('button', { name: 'Le grand large' }).click();
      await until(page, () => Math.abs(window.aether.rig.current.distance - 62) < 0.1, 'the view is not reached');
      await page.keyboard.press('r');
      await until(page, () => Math.abs(window.aether.rig.current.distance - 23) < 0.1, 'the camera does not come back');
    }),

  'flow: contemplation, automatic then in hand': () =>
    withApp(
      {
        width: 900,
        height: 560,
        init: () => {
          window.gpu = 0;
          for (const name of ['createTexture', 'createProgram', 'createFramebuffer']) {
            const original = WebGL2RenderingContext.prototype[name];
            WebGL2RenderingContext.prototype[name] = function (...args) {
              window.gpu += 1;
              return original.apply(this, args);
            };
          }
        },
      },
      async (page) => {
        await explore(page);
        await page.keyboard.press('l');
        await page.waitForTimeout(1500);
        const gpu = await page.evaluate(() => window.gpu);
        await page.getByRole('button', { name: 'Contempler', exact: true }).click();
        const controls = page.getByRole('group', { name: 'Commandes de contemplation' });
        await controls.waitFor();
        await page.locator('[class*=topBar]').waitFor({ state: 'detached' });
        // The controls sleep when the mouse rests: like anyone, move it before clicking.
        const press = async (name) => {
          await page.mouse.move(300, 180);
          await page.mouse.move(360, 210);
          await controls.getByRole('button', { name }).click();
        };
        assert((await page.locator('[class*=label]').count()) === 0, 'labels remain in contemplation');

        // Slow: it moves, but no faster than a few degrees per second.
        const a = await orbit(page);
        const t0 = await page.evaluate(() => performance.now());
        await until(page, (from) => Math.abs(window.aether.rig.current.azimuth - from) > 0.004, 'the camera does not travel', 40_000, a.azimuth);
        const speed = (await page.evaluate(([from, t]) => Math.abs(window.aether.rig.current.azimuth - from) / ((performance.now() - t) / 1000), [a.azimuth, t0]));
        assert(speed < 0.1, `the camera rushes: ${speed.toFixed(3)} rad/s`);

        // The controls leave by themselves, and return at the slightest move.
        await until(page, () => document.documentElement.hasAttribute('data-asleep'), 'the controls stay on screen');
        await page.mouse.move(300, 200);
        await page.mouse.move(340, 220);
        await until(page, () => !document.documentElement.hasAttribute('data-asleep'), 'the controls do not come back');

        await press('Vue suivante');
        await page.getByRole('status').filter({ hasText: 'Sous l’arche' }).waitFor();
        assert((await page.evaluate(() => window.aether.rig.mode)) === 'tour', 'the next view stops the travel');

        // The hand wins at once, without leaving the mode.
        await page.mouse.move(400, 200);
        await page.mouse.down();
        await page.mouse.move(440, 200, { steps: 3 });
        await page.mouse.up();
        assert((await page.evaluate(() => window.aether.rig.mode)) === 'free', 'the camera does not obey');
        await page.getByText('La caméra est à vous').waitFor();
        const travel = controls.getByRole('button', { name: 'Voyage automatique' });
        assert((await travel.getAttribute('aria-pressed')) === 'false', 'the button does not say that the travel stopped');
        await press('Voyage automatique');
        assert((await page.evaluate(() => window.aether.rig.mode)) === 'tour', 'the travel does not resume');
        await press('Voyage automatique');
        assert((await page.evaluate(() => window.aether.rig.mode)) === 'free', 'the travel cannot be turned off');
        await press('Son');
        assert((await controls.getByRole('button', { name: 'Son' }).getAttribute('aria-pressed')) === 'true', 'no sound switch');

        await page.keyboard.press('Escape');
        await page.locator('[class*=topBar]').waitFor();
        assert((await controls.count()) === 0, 'Escape does not leave');
        assert((await page.evaluate(() => window.gpu)) === gpu, 'contemplation creates GPU resources');

        // Turned off once, the travel stays off; C goes in and out.
        await page.keyboard.press('c');
        await controls.waitFor();
        assert((await page.evaluate(() => window.aether.rig.mode)) === 'free', 'the choice of a still camera is forgotten');
        await page.keyboard.press('i');
        await page.locator('aside').waitFor();
        assert((await controls.count()) === 0, 'another intention does not leave contemplation');
      },
    ),

  'flow: contemplation without motion': () =>
    withApp({ width: 640, height: 400, motion: 'reduced' }, async (page) => {
      await explore(page);
      await page.keyboard.press('c');
      const controls = page.getByRole('group', { name: 'Commandes de contemplation' });
      await controls.waitFor();
      const still = await orbit(page);
      await page.waitForTimeout(1200);
      assert((await orbit(page)).azimuth === still.azimuth, 'the camera moves despite reduced motion');
      await page.mouse.move(300, 180);
      await page.mouse.move(360, 210);
      await controls.getByRole('button', { name: 'Vue suivante' }).click();
      await until(page, () => window.aether.rig.current.distance !== 23 || window.aether.rig.current.polar !== 1.4311699866353502, 'no still view');
      const view = await orbit(page);
      await page.waitForTimeout(800);
      assert((await orbit(page)).azimuth === view.azimuth, 'a still view moves');
      await page.keyboard.press('Escape');
      await page.locator('header').waitFor();
    }),

  'flow: help tells the truth, tips come once and can be silenced': () =>
    withApp({ width: 1100, height: 700, firstVisit: true }, async (page) => {
      await explore(page);
      await page.getByRole('button', { name: 'Explorer librement' }).click();
      const tip = page.getByRole('status').filter({ hasText: 'souligné de points' });
      await page.keyboard.press('i');
      await tip.waitFor();
      await page.getByRole('button', { name: 'Compris' }).click();
      await tip.waitFor({ state: 'detached' });
      await page.keyboard.press('i');
      await page.keyboard.press('i');
      await page.waitForTimeout(600);
      assert((await tip.count()) === 0, 'a tip is repeated');

      await page.keyboard.press('?');
      const help = page.getByRole('dialog', { name: 'Aide et commandes' });
      await help.getByText('Raccourcis clavier').waitFor();
      const keys = await help.locator('dt').allTextContents();
      for (const key of ['G', 'I', 'E', 'C', 'A', 'R', 'O', 'F', 'S', 'H', 'L', 'Espace', 'Échap']) assert(keys.includes(key), `${key} is not in the help`);
      await help.getByRole('switch', { name: /Conseils/ }).click();
      await page.keyboard.press('Escape');
      await help.waitFor({ state: 'detached' });
      await page.keyboard.press('e');
      await page.waitForTimeout(800);
      assert((await page.getByText('regardez l’arche disparaître').count()) === 0, 'tips are given although turned off');
    }),

  'flow: measurements wait for those who want them': () =>
    withApp({ width: 1200, height: 700 }, async (page) => {
      await explore(page);
      const rows = page.locator('dl button');
      assert((await rows.count()) === 0, 'figures are imposed on beginners');
      await page.getByRole('button', { name: 'Afficher les mesures' }).click();
      await page.getByRole('button', { name: 'Horloge locale' }).waitFor();
      await page.reload();
      await page.locator('main [aria-describedby]').waitFor();
      await explore(page);
      await page.getByRole('button', { name: 'Horloge locale' }).waitFor();
    }),

  'flow: without WebGL 2, a sentence instead of a black screen': () =>
    withApp(
      {
        ready: false,
        init: () => {
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            return type === 'webgl2' ? null : original.call(this, type, ...args);
          };
        },
      },
      async (page) => {
        await page.getByRole('alert').getByText('AETHER a besoin de WebGL 2').waitFor();
      },
    ),

  // --- AURA ---

  'aura: the catalogue shows what is open, how to look at it, and what is to come': () =>
    withApp({ width: 1280, height: 800 }, async (page) => {
      await explore(page);
      const catalogue = page.getByRole('dialog', { name: 'Explorer' });
      await page.keyboard.press('g');
      const places = catalogue.getByRole('list', { name: 'Destinations ouvertes' }).getByRole('button');
      assert((await places.count()) === 1 && /singularity/i.test(await places.innerText()), 'SINGULARITY is not the open destination');
      const views = catalogue.getByRole('region', { name: 'Points de vue' }).getByRole('button');
      assert((await views.count()) === 7, 'viewpoints missing');
      await until(page, () => [...document.querySelectorAll('[role=dialog] img')].every((i) => i.complete && i.naturalWidth > 400), 'a picture does not load');
      const coming = catalogue.getByRole('region', { name: 'Voyages à venir' });
      assert((await coming.getByRole('button', { disabled: true }).count()) === 6, 'a missing module looks available');
      assert((await coming.locator('img').count()) === 0, 'a picture stands for a module that does not exist');
      const before = await orbit(page);
      await places.click();
      await catalogue.waitFor({ state: 'detached' });
      assert((await orbit(page)).distance === before.distance, 'coming back moves the camera');
      await page.keyboard.press('g');
      await views.nth(4).click();
      await catalogue.waitFor({ state: 'detached' });
      await until(page, (d) => window.aether.rig.current.distance > d + 20, 'the viewpoint is not reached', 40_000, before.distance);
    }),

  'aura: left alone, the interface steps back and a gesture brings it forward': () =>
    withApp({ width: 1000, height: 640 }, async (page) => {
      await explore(page);
      await page.mouse.move(400, 300);
      const opacity = () => page.locator('header').evaluate((e) => Number(getComputedStyle(e).opacity));
      const rests = () => until(page, () => Number(getComputedStyle(document.querySelector('header')).opacity) < 0.35, 'the interface never rests');
      const wakes = () => until(page, () => Number(getComputedStyle(document.querySelector('header')).opacity) > 0.99, 'the interface does not wake');
      await rests();
      await page.mouse.move(420, 320);
      await wakes();
      // Not while reading.
      await page.keyboard.press('i');
      await page.locator('aside').waitFor();
      await page.waitForTimeout(15_000);
      assert((await opacity()) === 1, 'the interface fades while something is being read');
      await page.keyboard.press('i');
      await page.locator('aside').waitFor({ state: 'detached' });
    }),

  'aura: the interface never fades under the hand or the keyboard': () =>
    withApp({ width: 1000, height: 640 }, async (page) => {
      await explore(page);
      const awake = async (what) => {
        await page.waitForTimeout(15_000);
        assert(!(await page.evaluate(() => 'resting' in document.documentElement.dataset)), `the interface fades ${what}`);
      };
      await page.mouse.move(400, 300);
      await page.mouse.down();
      await awake('while the scene is being held');
      await page.mouse.up();
      await page.keyboard.press('Tab');
      await awake('under the keyboard focus');
    }),

  'aura: the fading can be turned off, and stays off': () =>
    withApp({ width: 1000, height: 640 }, async (page) => {
      await explore(page);
      await page.getByRole('button', { name: 'Paramètres' }).click();
      const choice = page.getByRole('radiogroup', { name: 'Effacement de l’interface' });
      assert((await choice.getByRole('radio').count()) === 4, 'delays missing');
      await choice.getByRole('radio', { name: 'Jamais' }).click();
      await page.reload();
      await page.locator('main [aria-describedby]').waitFor();
      await explore(page);
      await page.mouse.move(400, 300);
      await page.waitForTimeout(15_000);
      assert(!(await page.evaluate(() => 'resting' in document.documentElement.dataset)), 'the interface fades although turned off');
    }),

  'aura: no blur unless chosen, and the choice is kept': () =>
    withApp({ width: 1200, height: 760 }, async (page) => {
      await explore(page);
      await page.keyboard.press('i');
      const blurred = () => page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).backdropFilter.includes('blur')).length);
      await page.locator('aside').waitFor();
      assert((await blurred()) === 0, 'surfaces blur the scene by default');
      await page.getByRole('button', { name: 'Paramètres' }).click();
      await page.getByRole('switch', { name: /Surfaces en verre/ }).click();
      await page.keyboard.press('Escape');
      assert((await blurred()) >= 3, 'glass changes nothing');
      await page.reload();
      await page.locator('main [aria-describedby]').waitFor();
      await explore(page);
      assert((await blurred()) >= 2, 'the choice is lost');
      await page.emulateMedia({ contrast: 'more' });
      assert((await blurred()) === 0, 'a request for more contrast is ignored');
    }),

  'aura: every screen from phone to ultrawide holds the interface': () =>
    withApp({ width: 1440, height: 900, motion: 'reduced', hasTouch: true }, async (page) => {
      await explore(page);
      const sizes = [[320, 640], [390, 844], [844, 390], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [2560, 1080]];
      const faults = () =>
        page.evaluate(() => {
          const out = [];
          const box = (s) => document.querySelector(s)?.getBoundingClientRect();
          const shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
          const parts = { nav: 'header nav', comfort: '[class*=utilities]', dock: '[class*=dock]', panel: 'aside', measures: '[class*=telemetry]' };
          const here = Object.entries(parts).filter(([, s]) => document.querySelector(s) && shown(document.querySelector(s)));
          for (const [name, s] of here) {
            const b = box(s);
            if (b.left < -0.5 || b.top < -0.5 || b.right > innerWidth + 0.5 || b.bottom > innerHeight + 0.5) out.push(`${name} leaves the screen`);
          }
          for (const [i, [a, sa]] of here.entries()) {
            for (const [b, sb] of here.slice(i + 1)) {
              const [p, q] = [box(sa), box(sb)];
              if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(`${a} and ${b} overlap`);
            }
          }
          for (const e of document.querySelectorAll('header button, [class*=dock] button, aside button')) {
            if (shown(e) && !e.closest('p, dl, li') && Math.min(e.offsetWidth, e.offsetHeight) < 30) out.push(`target too small: ${e.textContent}`);
          }
          for (const g of document.querySelectorAll('aside [role=radiogroup]')) {
            const r = g.getBoundingClientRect();
            for (const b of g.children) {
              const text = b.lastElementChild.getBoundingClientRect();
              if (text.width > 0 && (b.getBoundingClientRect().right > r.right + 0.5 || text.right > b.getBoundingClientRect().right + 0.5)) out.push(`${b.textContent} sticks out of its bar`);
            }
          }
          const panel = document.querySelector('aside');
          if (panel && [...panel.querySelectorAll('*')].some((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible' && !e.closest('[class*=equation]') && getComputedStyle(e).overflowX !== 'hidden')) out.push('the panel scrolls sideways');
          return out;
        });
      const problems = [];
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        for (const open of [false, true]) {
          if (open) {
            await page.keyboard.press('i');
            await page.locator('aside').waitFor();
          }
          await page.waitForTimeout(200);
          await steady(page, 'aside, header nav, [class*=utilities], [class*=dock]');
          problems.push(...(await faults()).map((f) => `${width}×${height}${open ? ', panel open' : ''}: ${f}`));
          if (open) {
            await page.keyboard.press('i');
            await page.locator('aside').waitFor({ state: 'detached' });
          }
        }
      }
      assert(problems.length === 0, problems.join('\n'));
    }),

  // --- INTEGRITY ---

  'version: the open build says what it is, by mouse, keyboard and touch, and can be copied': async () => {
    const { version, release } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
    const words = {
      fr: { mark: 'Version de développement • ', copy: 'Copier ces informations', done: 'Copié.', settings: 'Paramètres', group: 'Version d’AETHER' },
      en: { mark: 'Development version • ', copy: 'Copy these details', done: 'Copied.', settings: 'Settings', group: 'Version of AETHER' },
    };
    for (const [language, t] of Object.entries(words)) {
      await withApp({ width: 1440, height: 900, language, permissions: ['clipboard-read', 'clipboard-write'] }, async (page) => {
        // The line of the first screen fades out over that of the interface: the last one is the one that stays.
        const mark = page.getByRole('button', { name: `${t.mark}v${version}` }).last();
        const card = page.getByRole('group', { name: t.group });
        // On the first screen already, before anything has been chosen.
        await mark.waitFor();
        await explore(page);
        await mark.waitFor();
        assert((await card.count()) === 0, 'the details are open before being asked for');
        await mark.hover();
        await card.waitFor();
        for (const part of [`v${version}`, release.name, release.phase]) assert((await card.innerText()).includes(part), `${part} is missing`);
        // From the line to its details without losing them, then away.
        await card.getByRole('button', { name: t.copy }).hover();
        await page.waitForTimeout(500);
        assert(await card.isVisible(), 'the details vanish on the way to them');
        await page.mouse.move(720, 300);
        await card.waitFor({ state: 'detached' });
        // By keyboard: shown when reached, the button next, Escape closes them and nothing else.
        await page.keyboard.press('i');
        await page.locator('aside').waitFor();
        await mark.focus();
        await page.keyboard.press('Shift+Tab');
        await page.keyboard.press('Tab');
        await card.waitFor();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
        await card.getByText(t.done).waitFor();
        const text = (await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r', '');
        assert(text.startsWith('AETHER\n') && text.includes(`v${version}`) && text.includes(release.phase) && /\d{4}-\d\d-\d\d \d\d:\d\d UTC/.test(text) && text.split('\n').length === 8, `copied: ${text}`);
        assert(!/[/\\](home|root|Users|tmp)|@/.test(text), 'the copy gives away something of the machine');
        await page.keyboard.press('Escape');
        await card.waitFor({ state: 'detached' });
        assert(await page.locator('aside').isVisible(), 'Escape closed the panel as well');
        assert(await mark.evaluate((e) => e === document.activeElement), 'the focus is lost');
        // Also in the settings, where a stable version keeps it.
        await page.getByRole('button', { name: t.settings }).first().click();
        const settings = page.getByRole('dialog', { name: t.settings });
        await settings.getByRole('heading', { name: t.group }).waitFor();
        assert((await settings.getByText(`v${version}`, { exact: true }).count()) === 1, 'the settings do not name the version');
        await page.keyboard.press('Escape');
        // Hidden with the rest.
        await page.keyboard.press('h');
        await page.locator('header').waitFor({ state: 'detached' });
        assert((await mark.count()) === 0, 'the version stays on a hidden interface');
      });
    }
    await withApp({ width: 390, height: 844, hasTouch: true }, async (page) => {
      const mark = page.getByRole('button', { name: `Version de développement • v${version}` }).last();
      const card = page.getByRole('group', { name: 'Version d’AETHER' });
      await explore(page);
      await mark.tap();
      await card.waitFor();
      const box = await card.boundingBox();
      assert(box.x >= 0 && box.x + box.width <= 390, 'the details leave the screen');
      await page.touchscreen.tap(195, 600);
      await card.waitFor({ state: 'detached' });
    });
  },

  'version: the line covers nothing and is covered by nothing, from phone to ultrawide': () =>
    withApp({ width: 1440, height: 900 }, async (page) => {
      await explore(page);
      // With the measurements on display, the corner is as full as it can be.
      await page.getByRole('button', { name: 'Afficher les mesures' }).click();
      for (const [width, height] of [[3440, 1440], [1920, 1080], [1440, 900], [1241, 800], [1100, 760], [1041, 700], [900, 700], [861, 700], [768, 1024], [390, 844], [320, 568], [844, 390]]) {
        await page.setViewportSize({ width, height });
        for (const panel of [false, true]) {
          if (panel) { await page.keyboard.press('e'); await page.locator('aside').waitFor(); }
          await page.waitForTimeout(500);
          const faults = await page.evaluate(() => {
            const mark = document.querySelector('[class*=mark][aria-expanded]');
            const a = mark.getBoundingClientRect();
            const out = [];
            if (a.width < 60 || a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight) out.push(`off the screen ${a.left} ${a.top} ${a.right} ${a.bottom}`);
            const top = document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2);
            if (!mark.contains(top)) out.push(`covered by ${top?.className}`);
            for (const other of document.querySelectorAll('header button, header [class*=placeTitle], aside, [class*=dock], [class*=telemetry]')) {
              const b = other.getBoundingClientRect();
              if (b.width > 0 && a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) out.push(`over ${other.className}`);
            }
            return out;
          });
          assert(faults.length === 0, `${width} x ${height}${panel ? ', panel open' : ''}: ${faults.join('; ')}`);
          if (panel) { await page.keyboard.press('e'); await page.locator('aside').waitFor({ state: 'detached' }); }
        }
      }
    }),

  'type: one family, served from here, and values that do not move': () =>
    withApp({ width: 1440, height: 900 }, async (page) => {
      await explore(page);
      await page.keyboard.press('e');
      await page.locator('aside').waitFor();
      const seen = await page.evaluate(async () => {
        await document.fonts.ready;
        const families = new Set([...document.querySelectorAll('header *, aside *, [class*=telemetry] *, [class*=dock] *')].filter((e) => e.textContent && !e.closest('.katex')).map((e) => getComputedStyle(e).fontFamily.split(',')[0].replaceAll('"', '')));
        const line = document.createElement('p');
        line.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:var(--figure)';
        document.body.append(line);
        const width = (text) => { line.innerHTML = `<span>${text}</span>`; return line.firstChild.getBoundingClientRect().width; };
        const widths = ['0', '1', '4', '7', '8'].map((d) => width(d.repeat(8)));
        line.remove();
        return { families: [...families], widths, loaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`) };
      });
      assert(seen.families.every((f) => f === 'Poppins' || f === 'AETHER Figures'), `other families: ${seen.families}`);
      assert(Math.max(...seen.widths) - Math.min(...seen.widths) < 0.01, `figures of several widths: ${seen.widths}`);
      assert(seen.loaded.some((f) => f.includes('Poppins 400')) && seen.loaded.some((f) => f.includes('Poppins 500')), `loaded: ${seen.loaded}`);
      // Twice the zoom of the browser, or half the room: nothing is cut.
      for (const [width, height] of [[720, 450], [360, 450]]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(400);
        const cut = await page.evaluate(() => {
          const out = [];
          const words = document.createTreeWalker(document.querySelector('header').parentElement, NodeFilter.SHOW_TEXT);
          for (let t = words.nextNode(); t; t = words.nextNode()) {
            const button = t.parentElement.closest('button');
            // Tips wait outside their button, on purpose; a word kept for screen readers alone is one pixel wide.
            if (!button || !t.data.trim() || t.parentElement.offsetWidth <= 1 || t.parentElement.closest('[class*=tip]') || !t.parentElement.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
            const range = document.createRange();
            range.selectNodeContents(t);
            const [a, b] = [range.getBoundingClientRect(), button.getBoundingClientRect()];
            if (a.width > 1 && (a.left < b.left - 1 || a.right > b.right + 1)) out.push(t.data);
          }
          return out;
        });
        assert(cut.length === 0, `cut at ${width}: ${cut}`);
      }
    }),

  'kerr engine: its shader follows light as the reference in thirty digits does': async () => {
    // The light paths that kerr.frag.glsl includes, run in single precision with the uniforms the application prepares.
    const server = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
    const load = (f) => server.ssrLoadModule(`/src/modules/singularity/${f}.ts`);
    const [{ observe, place }, { kerrView }, { KERR_STEPS }] = await Promise.all(['physics/kerr/observer', 'rendering/kerrView', 'rendering/kerrShader'].map(load));
    await server.close();
    const { rays } = JSON.parse(readFileSync(new URL('../unit/fixtures/kerr-gold.json', import.meta.url), 'utf8'));
    const list = rays.map((q) => ({ spin: q.spin, r: 2 * q.distanceRs, theta: (q.inclinationDeg * Math.PI) / 180, frame: 'static', look: q.look }));
    // High: the criterion of docs/singularity-ii/VALIDATION.md. Low has none: a guard, above the 2.9e-3 measured on another draw.
    for (const [quality, limit] of [['low', 5e-3], ['high', 3.3e-4]]) {
      const { step, budget } = KERR_STEPS[quality];
      const [[sky, first, third, guess]] = await shadeRays(list, { observe, place, kerrView }, { steps: [step], budget });
      const errors = [];
      rays.forEach((q, i) => {
        const at = (t, n = 4) => t.slice(4 * i, 4 * i + n);
        const [x, y, z, fate] = at(sky);
        assert(['escaped', 'captured'][fate] === q.fate, `${quality}, ray ${i}: ${fate} instead of ${q.fate}`);
        const [verdict, margin] = at(guess);
        assert(verdict === 2 || ['escaped', 'captured'][verdict] === q.fate, `${quality}, ray ${i}: wrong verdict`);
        if (margin < 1e-3) return; // against the edge of the shadow an error grows with every turn
        if (q.sky) errors.push(Math.hypot(x - q.sky[0], y - q.sky[1], z - q.sky[2]));
        const isco = 9;
        q.crossings.slice(0, Math.min(3, at(third)[2])).forEach(([r, phi], k) => {
          const seen = k === 2 ? at(third, 2) : at(first).slice(2 * k, 2 * k + 2);
          if (r < 60 && r > (q.spin === 0 ? 6 : 1.3) && r <= isco * 7) errors.push(Math.hypot(seen[0] / r - 1, Math.atan2(Math.sin(seen[1] - phi), Math.cos(seen[1] - phi))));
        });
      });
      errors.sort((a, b) => a - b);
      const p99 = errors[Math.floor(0.99 * errors.length)];
      assert(errors.length > 300 && p99 < limit, `${quality}: ${errors.length} comparisons, 99th percentile ${p99}`);
    }
  },

  'kerr engine: what it says of its pixels does not depend on exposure, treatment or halo': async () => {
    // E-27. The page of research/accretion draws with the classes of the application, and gives access to the shader.
    execFileSync(process.execPath, ['research/accretion/build.mjs'], { stdio: 'pipe' });
    const { open } = await import('../../research/kerr/d3/open.mjs');
    const { page, close } = await open();
    try {
      const told = await page.evaluate(() => {
        const { stage, tally } = window.compare;
        const base = { polar: 82, distance: 23, inner: 3, spin: 0.9, quality: 'high', width: 320, height: 134, profile: 'kerr' };
        const out = {};
        // Cut short on purpose, so that there is something to count; then as it is.
        for (const [name, budget] of [['cut', 25], ['whole', 300]]) {
          out[name] = [];
          for (const kerr of [{ uGain: 0.0625 }, { uGain: 0.5 }, {}, { uGain: 1.0001 }, { uGain: 3.7 }, { uGain: 16 }, { uCompression: 0.4 }]) out[name].push(tally(stage.report({ ...base, kerr: { uBudget: budget, ...kerr } })));
          for (const brightness of ['fixed', 'camera', 'aether']) out[name].push(tally(stage.report({ ...base, kerr: { uBudget: budget }, look: { brightness, doubt: false } })));
          for (const more of [{ halo: 0 }, { params: { exposure: 2.5, bloom: 0 } }, { look: { brightness: 'fixed', doubt: true } }]) out[name].push(tally(stage.report({ ...base, kerr: { uBudget: budget }, ...more })));
        }
        // The output that measures: its flags are those of the report, its light that of the picture, at any gain.
        const { FLAG } = window.compare;
        out.measured = [{}, { uGain: 5.5 }].map((kerr) => {
          const o = { ...base, kerr: { uBudget: 25, ...kerr } };
          const [m, r] = [stage.measured(o), stage.report(o)];
          stage.draw({ ...base, kerr: { uBudget: 25 } });
          const l = stage.light();
          let [flags, light] = [0, 0];
          for (let i = 0; i < l.length / 3; i++) { if (m[4 * i + 3] !== r[4 * i]) flags++; if (!(r[4 * i] & FLAG.unknown)) for (let c = 0; c < 3; c++) light = Math.max(light, Math.abs(m[4 * i + c] - l[3 * i + c]) / (1 + l[3 * i + c])); }
          return { flags, light };
        });
        // Whole, partial, unknown: every pixel is one of the three, and 3 % is where the watch begins.
        out.kinds = [30, 60, 90, 120].map((uBudget) => { const t = tally(stage.report({ ...base, polar: 90, distance: 2, spin: -0.998, quality: 'low', kerr: { uBudget } })); return t; });
        return out;
      });
      const { measured, kinds, ...looks } = told;
      for (const m of measured) assert(m.flags === 0 && m.light < 2e-3, `the measuring output is not the picture: ${JSON.stringify(m)}`);
      assert(kinds.every((t) => t.whole + t.partial + t.unknown === t.pixels && t.watched >= t.unknown), `a pixel of no kind: ${JSON.stringify(kinds)}`);
      assert(kinds.some((t) => t.partial > 0) && kinds.at(-1).unknown < kinds[0].unknown, `nothing partial to tell apart: ${JSON.stringify(kinds)}`);
      for (const [name, all] of Object.entries(looks)) assert(new Set(all.map((t) => JSON.stringify(t))).size === 1, `${name}: the verdicts change with the look: ${JSON.stringify(all)}`);
      assert(told.cut[0].unknown > 10_000, `nothing to count: ${JSON.stringify(told.cut[0])}`);
      assert(told.whole[0].unknown === 0 && told.whole[0].contradicted === 0, `the engine as it is: ${JSON.stringify(told.whole[0])}`);
    } finally {
      await close();
    }
  },

  'kerr: rotation is set by hand, moves the shadow the way it should, and leaves nothing behind': () =>
    withApp({ width: 900, height: 640, motion: 'reduced', init: countGpu }, async (page) => {
      await explore(page);
      await kerrDraws(page);
      await page.evaluate(() => { window.aether.useSingularity.getState().set({ paused: true, stars: 2 }); window.aether.rig.jump({ azimuth: 0.55, polar: 0.9, distance: 14 }); });
      /** Mean column of what is dark around the centre: the shadow, and the gap between it and the disk. */
      const middle = async (name) => {
        const { view, picture } = await photograph(page, `rotation-${name}`);
        const at = await luminance(page, picture);
        let [sum, n] = [0, 0];
        for (let y = -70; y < 70; y++) for (let x = -100; x < 100; x++) if (at(view.cx + x, view.cy + y) < 14) { sum += x; n++; }
        return { x: sum / n, n };
      };
      const rest = await middle('0');
      await page.evaluate(() => window.aether.engine('schwarzschild'));
      await page.waitForTimeout(3000);
      const first = await middle('0-first-engine');
      assert(Math.abs(rest.x - first.x) < 2 && Math.abs(rest.n / first.n - 1) < 0.1, `without rotation the two engines differ: ${JSON.stringify([rest, first])}`);
      await page.evaluate(() => window.aether.engine(null));
      await kerrDraws(page);

      await page.keyboard.press('e');
      const panel = page.locator('aside');
      const slider = panel.getByRole('slider', { name: 'Rotation du trou noir', exact: true });
      const value = () => slider.getAttribute('aria-valuetext');
      await slider.waitFor();
      assert((await value()).startsWith('0'), `it does not start at rest: ${await value()}`);
      // By the keyboard, then by the notable rotations, then back.
      const orbit = () => page.evaluate(() => JSON.stringify(window.aether.rig.current));
      const seat = await orbit();
      await slider.press('End');
      await until(page, () => window.aether.engine().spin === 0.998, 'the picture never reaches 0.998');
      assert((await value()).startsWith('+0,998') && (await value()).includes('Presque maximale'), `the value is said as ${await value()}`);
      const at = { plus: await middle('0.998') };
      await panel.getByRole('button', { name: 'Revenir à zéro' }).click();
      for (const spoken of ['−0,9', '−0,998']) { await panel.getByRole('button', { name: 'Rotation remarquable précédente' }).click(); assert((await value()).startsWith(spoken), `${await value()} instead of ${spoken}`); }
      assert(await panel.getByRole('button', { name: 'Rotation remarquable précédente' }).isDisabled(), 'one can go beyond the model');
      await until(page, () => window.aether.engine().spin === -0.998, 'the picture never reaches -0.998');
      at.minus = await middle('-0.998');
      // The shadow moves towards the side that turns away, by about the spin; the other way round for the other sign.
      assert(at.plus.x > rest.x + 4 && at.minus.x < rest.x - 4, `the shadow does not follow: ${JSON.stringify([rest, at])}`);
      assert((await orbit()) === seat, 'the camera has moved');
      await panel.getByRole('button', { name: 'Revenir à zéro' }).click();
      await until(page, () => window.aether.engine().spin === 0, 'the picture never comes back to zero');
      const back = await middle('back');
      assert(Math.abs(back.x - rest.x) < 0.5 && Math.abs(back.n / rest.n - 1) < 0.02, `not the same hole: ${JSON.stringify([rest, back])}`);

      const live = () => page.evaluate(() => ({ ...window.gpu.live }));
      const before = await live();
      for (const spin of [0.5, -0.9, 0]) { await page.evaluate((a) => window.aether.useSingularity.getState().set({ spin: a }), spin); await page.waitForTimeout(1200); }
      const after = await live();
      assert(JSON.stringify(before) === JSON.stringify(after), `left behind: ${JSON.stringify([before, after])}`);
    }),

  'kerr: what is measured and named is the rotation that is drawn, in three levels and two languages': async () => {
    const say = {
      fr: { tab: 'Observer', open: /Trou noir en rotation/, width: 'Ombre, largeur', round: 'Ombre', limit: 'Limite statique, dans le plan du disque', share: 'Énergie de masse changée en lumière', name: /Limite statique/, region: 'Région photonique', word: 'Presque maximale', slider: 'Rotation', note: { discovery: 'Le curseur ne fait pas accélérer le même', enthusiast: 'on ne simule pas leur évolution', expert: 'Spin a = Jc/(GM²)' }, atRest: 'Cette formule vaut pour un trou noir sans rotation' },
      en: { tab: 'Observe', open: /Rotating black hole/, width: 'Shadow, width', round: 'Shadow', limit: 'Static limit, in the plane of the disk', share: 'Rest-mass energy turned into light', name: /Static limit/, region: 'Photon region', word: 'Nearly maximal', slider: 'Rotation', note: { discovery: 'The slider does not speed one up', enthusiast: 'their evolution is not simulated', expert: 'Spin a = Jc/(GM²)' }, atRest: 'This formula holds for a black hole without rotation' },
    };
    const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
    for (const [language, t] of Object.entries(say)) {
      await withApp({ width: language === 'fr' ? 1100 : 390, height: 780, language, motion: 'reduced' }, async (page) => {
        await explore(page);
        await kerrDraws(page);
        const set = (more) => page.evaluate((o) => window.aether.useSingularity.getState().set(o), more);
        await set({ paused: true, spin: 0.998 });
        await page.evaluate(() => window.aether.useSettings.getState().set({ values: true }));
        await page.keyboard.press('e');
        const panel = page.locator('aside');
        await panel.getByText(t.word).first().waitFor();
        for (const [level, words] of Object.entries(t.note)) {
          await page.evaluate((l) => window.aether.useSettings.getState().set({ level: l }), level);
          await panel.getByText(words).waitFor();
        }
        const share = panel.locator('dl > div', { hasText: t.share }).locator('dd').first();
        // 0.321 of the mass at 0.998, light swallowed aside (Thorne 1974 prints 0.318 at 0.9978).
        assert(/^32/.test(await share.textContent()), `efficiency at 0.998: ${await share.textContent()}`);
        await steady(page, 'body');
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(wide <= 0, `the panel overflows by ${wide} px`);
        await page.evaluate(axe);
        const faults = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => v.id));
        assert(faults.length === 0, `accessibility: ${faults.join(', ')}`);
        await page.screenshot({ path: `${OUTPUT}rotation-${language}.png` });

        await panel.getByRole('radio', { name: t.tab, exact: true }).click();
        await set({ phenomenon: 'rotatingBlackHole' });
        await panel.locator('dl > div', { hasText: t.limit }).first().waitFor();
        await page.locator('[class*=label]', { hasText: t.name }).first().waitFor({ state: 'attached' });
        // No circle for a surface that is no sphere any more, and the reason in words.
        await set({ phenomenon: 'photonSphere' });
        await page.locator('[class*=label]', { hasText: t.region }).first().waitFor({ state: 'attached' });
        await panel.getByText(t.atRest).first().waitFor();
        // The values of the corner: two sizes for a shadow that is not round, one again at rest.
        const rows = page.locator('dl > div');
        if (language === 'fr') {
          await rows.getByText(t.width, { exact: true }).waitFor({ state: 'attached' });
          await set({ spin: 0 });
          await rows.getByText(t.width, { exact: true }).waitFor({ state: 'detached' });
          await rows.getByText(t.round, { exact: true }).waitFor({ state: 'attached' });
        } else await set({ spin: 0 });
        await panel.getByText(t.atRest).first().waitFor({ state: 'detached' });
      });
    }
  },

  'kerr: two commands that turn two things never share a name, by mouse, keyboard and on a phone': async () => {
    const say = {
      fr: { camera: 'Orbite caméra', auto: 'Orbite caméra automatique', stop: 'Arrêter l’orbite caméra', hole: 'Rotation du trou noir', help: 'Aide', region: 'Région photonique', sphere: 'Sphère de photons', off: 'Courbure coupée', kept: 'restent celles du modèle complet', warn: 'Un effet relativiste est coupé', two: 'Deux tailles pour un même horizon' },
      en: { camera: 'Camera orbit', auto: 'Camera orbit, automatic', stop: 'Stop the camera orbit', hole: 'Black hole spin', help: 'Help', region: 'Photon region', sphere: 'Photon sphere', off: 'Bending off', kept: 'stay those of the complete model', warn: 'A relativistic effect is off', two: 'Two sizes for one horizon' },
    };
    const sizes = [['fr', 1280, 800], ['en', 1280, 800], ['fr', 834, 1112], ['fr', 390, 780], ['en', 320, 640]];
    for (const [language, width, height] of sizes) {
      const t = say[language];
      await withApp({ width, height, language, motion: 'reduced' }, async (page) => {
        await explore(page);
        await kerrDraws(page);
        const dock = page.locator('[data-guide="dock"]');
        const orbit = dock.getByRole('button', { name: t.auto, exact: true });
        await orbit.waitFor();
        // The words under the icon are in the name that is read aloud, and are not those of the hole.
        assert((await orbit.innerText()).toLowerCase().includes(t.camera.toLowerCase().split(' ').at(language === 'fr' ? -1 : 0)), `the caption is ${await orbit.innerText()}`);
        const plain = await page.evaluate(() => [...document.querySelectorAll('button, [aria-label]')].map((e) => (e.getAttribute('aria-label') ?? e.textContent).trim()).filter((x) => /^(Rotation|Rotate)$/.test(x)));
        assert(plain.length === 0, `a command is still called only ${plain}`);
        const fitting = () => dock.evaluate((d) => [d, ...d.querySelectorAll('button, button > span[aria-hidden]:not([class])')].map((e) => e.getBoundingClientRect()).every((r) => r.left >= 0 && r.right <= innerWidth));
        assert(await fitting(), `the dock overflows at ${width}`);
        // Every small width, running and paused: the words are not the same, and « Reprendre » is the longest.
        if (width <= 390) {
          for (const paused of [true, false]) for (const w of [320, 344, 360, 390, 401, 412, 430]) {
            await page.setViewportSize({ width: w, height });
            await page.evaluate((p) => window.aether.useSingularity.getState().set({ paused: p }), paused);
            await until(page, (p) => window.aether.useSingularity.getState().paused === p && innerWidth > 0, 'the pause', 10_000, paused);
            await page.waitForTimeout(150);
            assert(await fitting(), `the dock overflows at ${w}, ${paused ? 'paused' : 'running'}, in ${language}`);
          }
          await page.setViewportSize({ width, height });
        }
        await page.screenshot({ path: `${OUTPUT}commands-${language}-${width}.png` });
        // By the keyboard: O turns the camera and leaves the hole alone.
        await page.keyboard.press('o');
        await dock.getByRole('button', { name: t.stop }).waitFor();
        assert((await page.evaluate(() => window.aether.useSingularity.getState().spin)) === 0, 'O turned the hole');
        await page.keyboard.press('o');
        await orbit.waitFor();
        await page.keyboard.press('e');
        const panel = page.locator('aside');
        const slider = panel.getByRole('slider', { name: t.hole, exact: true });
        await slider.press('End');
        assert((await page.evaluate(() => window.aether.useSingularity.getState().spin)) === 0.998 && (await page.evaluate(() => window.aether.rig.mode)) !== 'observe', 'the slider of the hole turned the camera');
        await until(page, () => window.aether.engine().spin === 0.998, 'the picture never reaches 0.998');
        await panel.getByText(t.two).waitFor();
        await page.evaluate(() => window.aether.useSingularity.getState().set({ lensing: false }));
        await panel.getByText(t.off).waitFor();
        await panel.getByText(t.kept).waitFor();
        await page.keyboard.press('i');
        await panel.getByText(t.warn).waitFor();
        await panel.locator('h3', { hasText: t.region }).waitFor();
        assert((await panel.locator('h3', { hasText: t.sphere }).count()) === 0, 'a sphere around a hole that rotates');
        await page.evaluate(() => window.aether.useSingularity.getState().set({ lensing: true, spin: 0 }));
        await panel.getByText(t.warn).waitFor({ state: 'detached' });
        await panel.locator('h3', { hasText: t.sphere }).waitFor();
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(wide <= 0, `the page overflows by ${wide} px at ${width}`);
      });
    }
  },

  'kerr: an edge that rotation makes impossible is held at the last orbit, says so, and comes back': () =>
    withApp({ width: 1100, height: 760, motion: 'reduced' }, async (page) => {
      await explore(page);
      await kerrDraws(page);
      await page.keyboard.press('e');
      const panel = page.locator('aside');
      const edge = panel.getByRole('slider', { name: 'Rayon interne du disque' });
      const follow = panel.getByRole('switch', { name: /Suivre la dernière orbite stable/ });
      const set = (spin) => page.evaluate((a) => window.aether.useSingularity.getState().set({ spin: a }), spin);
      const at = async () => Number.parseFloat((await edge.getAttribute('aria-valuetext')).replace(',', '.'));
      assert((await follow.getAttribute('aria-checked')) === 'true' && Math.abs((await at()) - 3) < 0.01, 'it does not start on the last stable orbit');
      await set(0.9);
      await until(page, () => window.aether.engine().spin === 0.9, 'the rotation never settles');
      assert(Math.abs((await at()) - 1.16) < 0.01, `the edge does not follow: ${await at()}`);
      // Chosen by hand: no longer follows, and stays where it was put for as long as gas can turn there.
      await follow.click();
      await page.evaluate(() => window.aether.useSingularity.getState().set({ innerRadius: 2 }));
      await set(0);
      const held = panel.getByText(/Vous aviez demandé 2/);
      await held.waitFor();
      assert(Math.abs((await at()) - 3) < 0.01, `an impossible disk: ${await at()}`);
      await set(-0.998);
      await page.waitForTimeout(500);
      assert(Math.abs((await at()) - 4.5) < 0.01, `against the disk: ${await at()}`);
      await set(0.9);
      await held.waitFor({ state: 'detached' });
      assert(Math.abs((await at()) - 2) < 0.01, `the choice does not come back: ${await at()}`);
      await panel.getByText('il ne dit pas ce qui arrête le disque').waitFor();
      await follow.click();
      assert(Math.abs((await at()) - 1.16) < 0.01, 'it does not follow again');
    }),

  'kerr: a card that refuses it keeps a working hole without rotation, and every word agrees': () =>
    withApp({
      width: 900, height: 700, motion: 'reduced', tolerate: [/refused by this graphics card/],
      // A real refusal: the compiler is given a shader it cannot read, that one and no other.
      init: () => {
        const real = WebGL2RenderingContext.prototype.shaderSource;
        window.broken = 0;
        WebGL2RenderingContext.prototype.shaderSource = function (shader, source) {
          const kerr = source.includes('uKerrDiskTable');
          if (kerr) window.broken++;
          real.call(this, shader, kerr ? `${source}\nthis is not GLSL` : source);
        };
      },
    }, async (page) => {
      await explore(page);
      await page.getByText('La rotation du trou noir n’est pas disponible sur cet appareil.').waitFor();
      assert((await page.evaluate(() => window.broken)) > 0, 'nothing was broken');
      await withoutRotation(page, 'refused', 'Votre carte graphique refuse le calcul de la rotation.');
      // Asking for another quality changes nothing to it, and breaks nothing.
      await page.evaluate(() => window.aether.useSettings.getState().set({ quality: 'medium' }));
      await page.waitForTimeout(1500);
      assert((await page.evaluate(() => window.aether.engine().drawing)) === 'schwarzschild', 'an engine that does not compile draws');
      await photograph(page, 'refused-medium');
    }),

  'kerr: an engine that never arrives leaves a working hole without rotation, and says it can be tried again': () =>
    withApp({ width: 900, height: 700, motion: 'reduced', ready: false, tolerate: [/did not arrive/, /Failed to load resource|ERR_FAILED/] }, async (page) => {
      await page.route(/KerrMaterial/, (route) => route.abort());
      await page.reload();
      await page.locator('main [aria-describedby]').waitFor();
      await explore(page);
      await withoutRotation(page, 'failed', 'Rechargez la page pour réessayer.');
    }),

  'kerr: it stays the engine that draws through every quality, and the rotation stays with it': () =>
    withApp({ width: 640, height: 400, motion: 'reduced' }, async (page) => {
      await explore(page);
      await kerrDraws(page);
      await page.evaluate(() => window.aether.useSingularity.getState().set({ spin: 0.9 }));
      for (const quality of ['medium', 'high', 'low']) {
        await page.evaluate((q) => window.aether.useSettings.getState().set({ quality: q }), quality);
        await kerrDraws(page);
        await until(page, () => window.aether.engine().spin === 0.9, `the rotation is lost in ${quality}`, 90_000);
        await photograph(page, `rotation-${quality}`);
      }
    }),

  'kerr: each relativistic effect can be turned off with rotation, and the picture comes back': () =>
    withApp({ width: 640, height: 400, motion: 'reduced' }, async (page) => {
      await explore(page);
      await kerrDraws(page);
      const set = (more) => page.evaluate((o) => window.aether.useSingularity.getState().set(o), more);
      await set({ spin: 0.9, paused: true, bloom: 0 });
      await page.evaluate(() => window.aether.rig.jump({ azimuth: 0.55, polar: 1.3, distance: 14 }));
      await until(page, () => window.aether.engine().spin === 0.9, 'the rotation never settles');
      await page.waitForTimeout(3000);
      const difference = (a, b) => page.evaluate(async (shots) => {
        const [x, y] = await Promise.all(shots.map(async (data) => {
          const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
          const g = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
          g.drawImage(bitmap, 0, 0);
          return g.getImageData(0, 0, bitmap.width, bitmap.height).data;
        }));
        return x.reduce((sum, v, i) => sum + Math.abs(v - y[i]), 0) / x.length;
      }, [a, b].map((p) => p.toString('base64')));
      const complete = (await photograph(page, 'effects-all')).picture;
      for (const effect of ['doppler', 'redshift', 'lensing']) {
        await set({ [effect]: false });
        await page.waitForTimeout(6000);
        const without = (await photograph(page, `effects-no-${effect}`)).picture;
        assert((await difference(complete, without)) > 2, `${effect} changes nothing`);
        await set({ [effect]: true });
        await page.waitForTimeout(6000);
        const again = await difference(complete, (await photograph(page, 'effects-again')).picture);
        assert(again < 1.5, `the picture does not come back after ${effect}: ${again}`);
      }
    }),

  'kerr: three treatments of light, chosen in the settings, kept, and none of them touches a measure': () =>
    withApp({ width: 1000, height: 700, motion: 'reduced' }, async (page) => {
      await explore(page);
      await kerrDraws(page);
      await page.evaluate(() => { window.aether.useSingularity.getState().set({ paused: true, spin: 0.9 }); window.aether.rig.jump({ azimuth: 0.55, polar: 0.45, distance: 24 }); });
      await page.evaluate(() => window.aether.useSettings.getState().set({ values: true }));
      await until(page, () => window.aether.engine().spin === 0.9, 'the rotation never settles');
      const mean = async (name) => {
        const at = await luminance(page, (await photograph(page, `light-${name}`)).picture);
        let [sum, n] = [0, 0];
        for (let x = 0; x < 1000; x += 4) for (let y = 0; y < 700; y += 4) { sum += at(x, y); n++; }
        return sum / n;
      };
      const values = () => page.locator('dl').first().textContent();
      const seen = { aether: await mean('aether') };
      const measured = await values();
      for (const [id, name, words] of [['camera', 'Photographique', 'comme un appareil photo'], ['fixed', 'Scientifique', 'Ce n’est pas ce qu’un œil verrait']]) {
        await page.getByRole('button', { name: 'Paramètres' }).click();
        const dialog = page.getByRole('dialog');
        await dialog.getByRole('radio', { name, exact: true }).click();
        await dialog.getByText(words).waitFor();
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'detached' });
        await page.waitForTimeout(8000);
        seen[id] = await mean(id);
        assert((await values()) === measured, `the values change with the light: ${await values()}`);
      }
      assert(seen.camera > 1.4 * seen.fixed && seen.aether > 1.4 * seen.fixed, `a dark disk stays dark: ${JSON.stringify(seen)}`);
      assert(JSON.parse(await page.evaluate(() => localStorage.getItem('aether.settings'))).state.light === 'fixed', 'the choice is not kept');
      await page.reload();
      await page.locator('main [aria-describedby]').waitFor();
      await explore(page);
      assert((await page.evaluate(() => window.aether.useSettings.getState().light)) === 'fixed', 'the choice is lost with the page');
      // The same control, in the visual settings of the Experiment tab.
      await page.keyboard.press('e');
      const chosen = page.locator('aside').getByRole('radio', { name: 'Scientifique', exact: true });
      assert((await chosen.getAttribute('aria-checked')) === 'true', 'the two controls disagree');
      await page.locator('aside').getByRole('radio', { name: 'AETHER', exact: true }).click();
      assert((await page.evaluate(() => window.aether.useSettings.getState().light)) === 'aether', 'the second control does nothing');
      // The console, for the diagnostic only: trust in the picture, and no treatment that does not exist.
      await kerrDraws(page);
      await page.evaluate(() => window.aether.kerr(0.9, { doubt: true }));
      await page.getByText('Confiance dans l’image').waitFor();
      const refused = await page.evaluate(() => { try { window.aether.kerr(0.9, { brightness: 'pretty' }); return ''; } catch (e) { return e.name; } });
      assert(refused === 'RangeError', 'an unknown treatment is accepted');
    }),

  'kerr: rotation on a small touch screen, and on arrival nothing asks for it': () =>
    withApp({ width: 390, height: 780, hasTouch: true, isMobile: true, motion: 'reduced' }, async (page) => {
      await explore(page);
      await kerrDraws(page);
      assert((await page.evaluate(() => window.aether.useSingularity.getState().spin)) === 0, 'the hole does not start at rest');
      await page.keyboard.press('e');
      const panel = page.locator('aside');
      const next = panel.getByRole('button', { name: 'Rotation remarquable suivante' });
      await next.scrollIntoViewIfNeeded();
      const small = await panel.getByRole('group', { name: 'Rotations remarquables' }).locator('button').evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).filter((r) => Math.min(r.width, r.height) < 40).length);
      assert(small === 0, `${small} buttons too small for a finger`);
      await next.tap();
      await next.tap();
      await until(page, () => window.aether.engine().spin === 0.9, 'a finger does not turn the hole');
      const slider = panel.getByRole('slider', { name: 'Rotation du trou noir', exact: true });
      const box = await slider.boundingBox();
      await page.touchscreen.tap(box.x + box.width / 2 + 1, box.y + box.height / 2);
      const spin = await page.evaluate(() => window.aether.useSingularity.getState().spin);
      assert(Math.abs(spin) < 0.05, `the slider does not follow the finger: ${spin}`);
      await page.screenshot({ path: `${OUTPUT}rotation-small.png` });
    }),

  'integrity: Open Knowledge opens, filters, finds, and leads back to the Atlas': () =>
    withApp({ width: 1100, height: 720, init: countGpu }, async (page) => {
      await explore(page);
      await page.waitForTimeout(1500);
      const before = await page.evaluate(() => {
        window.canvas = document.querySelector('canvas');
        return JSON.stringify([window.gpu, window.aether.rig.current]);
      });
      assert(await page.evaluate(() => window.gpu.made.Texture > 0 && window.gpu.made.Program > 0), 'nothing is counted');
      await page.keyboard.press('k');
      const room = page.getByRole('dialog', { name: 'Open Knowledge' });
      await room.waitFor();
      assert((await room.locator('li button').count()) === 6, 'six rooms expected');
      await room.getByRole('button', { name: /Références scientifiques/ }).click();
      const items = room.locator('li button');
      const total = await items.count();
      assert(total >= 34, `only ${total} references`);
      await room.getByRole('radio', { name: 'Citées, non consultées' }).click();
      const cited = await items.count();
      assert(cited > 0 && cited < total, 'the filter changes nothing');
      assert((await room.getByRole('status').first().textContent()).startsWith(String(cited)), 'the count is not announced');
      assert((await room.getByText('Document non consulté, cité par d’autres').count()) === cited, 'the filter mixes statuses');
      await room.getByRole('searchbox').fill('schwarzschild 1916');
      await room.getByRole('button', { name: /gravitational field of a mass point/ }).click();
      await room.getByRole('heading', { name: /gravitational field of a mass point/ }).waitFor();
      assert(await page.evaluate(() => document.activeElement?.tagName === 'H3'), 'the focus does not follow');
      await room.getByText('Consultée le').waitFor();
      // Three different things: the licence, the rights, and what AETHER does with it.
      for (const part of ['Licence', 'Droits', 'Utilisation par AETHER']) await room.getByRole('term').filter({ hasText: new RegExp(`^${part}$`) }).waitFor();
      await room.getByText('Licence de diffusion présumée par arXiv').waitFor();
      await room.getByText('Citée comme référence').waitFor();
      const link = room.getByRole('link', { name: /Ouvrir le document/ });
      assert((await link.getAttribute('href')) === 'https://arxiv.org/abs/physics/9905030' && (await link.getAttribute('rel')) === 'noreferrer', 'wrong link');
      const after = await page.evaluate(() => [window.canvas === document.querySelector('canvas'), JSON.stringify([window.gpu, window.aether.rig.current])]);
      assert(after[0] && after[1] === before, `the scene was touched: ${before} -> ${after[1]}`);
      // Back to what relies on it, and from there to the source again.
      await room.getByRole('button', { name: 'Trou noir', exact: true }).click();
      await room.waitFor({ state: 'detached' });
      await page.locator('aside').getByRole('heading', { name: 'Trou noir' }).waitFor();
      await page.locator('aside').getByRole('button', { name: /^S. M. Carroll/ }).first().click();
      await room.getByRole('heading', { name: 'Lecture notes on general relativity' }).waitFor();
      await page.keyboard.press('Escape');
      await room.waitFor({ state: 'detached' });
      await page.locator('aside').waitFor();
    }),

  'integrity: models, corrections, licences and methods can be read, in English too': () =>
    withApp({ width: 900, height: 640, language: 'en' }, async (page) => {
      await explore(page);
      await page.getByRole('button', { name: 'Settings' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Where this knowledge comes from' }).click();
      const room = page.getByRole('dialog', { name: 'Open Knowledge' });
      const back = () => room.getByRole('button', { name: 'Back', exact: true }).click();
      await room.getByRole('button', { name: /Models and approximations/ }).click();
      await room.getByRole('button', { name: /Temperature and brightness of the thin disk/ }).click();
      for (const part of ['Assumptions', 'Where it holds', 'Simplifications', 'What is missing', 'Artistic choices', 'Tests', 'What the tests do not say']) await room.getByRole('heading', { name: part, exact: true }).waitFor();
      await room.getByText('Theoretical model').first().waitFor();
      await room.locator('.katex math').first().waitFor();
      await back();
      await room.getByRole('button', { name: /Colour of a hot body/ }).click();
      await room.locator('.katex', { hasText: 'Planck’s law' }).first().waitFor();
      assert((await room.locator('.katex').first().textContent()).includes('0.92'), 'French decimals in English');
      await back();
      await back();
      await room.getByRole('button', { name: /Scientific corrections/ }).click();
      await room.getByRole('button', { name: /What GRAVITY measured/ }).click();
      await room.getByText('transverse Doppler effect').first().waitFor();
      await back();
      await back();
      await room.getByRole('button', { name: /Methods and transparency/ }).click();
      await room.getByRole('button', { name: /Who checked/ }).click();
      await room.getByText('No astrophysicist has reviewed them yet').waitFor();
      await back();
      await back();
      await room.getByRole('button', { name: /Licences and credits/ }).click();
      await room.getByRole('button', { name: /Poppins typeface/ }).waitFor();
      const href = await room.getByRole('link', { name: /licence notices/ }).getAttribute('href');
      const notices = await page.evaluate(async (h) => (await fetch(h)).text(), href);
      for (const part of ['HYG Database v4.1', 'CC BY-SA 4.0', 'SIL OPEN FONT LICENSE', 'Poppins', 'react-dom', 'three']) assert(notices.includes(part), `${part} is missing from the notices shipped with the build`);
      const french = await page.evaluate(() => [...document.querySelectorAll('[role=dialog] *')].filter((e) => e.children.length === 0 && /[éèàç]|\b(les|une|des)\b/.test(e.textContent)).map((e) => e.textContent));
      assert(french.length === 0, `French in the English version: ${french.slice(0, 3).join(' | ')}`);
    }),

  'integrity: equations are typeset, and fit the smallest phone': () =>
    withApp({ width: 390, height: 800, motion: 'reduced' }, async (page) => {
      const engine = [];
      page.on('request', (r) => /katex/i.test(r.url()) && engine.push(r.url()));
      await explore(page);
      await page.keyboard.press('k');
      const room = page.getByRole('dialog', { name: 'Open Knowledge' });
      await room.getByRole('button', { name: /Modèles et approximations/ }).click();
      const cards = room.locator('[data-view^="model "]');
      const ids = await cards.evaluateAll((list) => list.map((e) => e.dataset.view));
      assert(ids.length === 16, `${ids.length} models`);
      assert(engine.length === 0, 'the formula engine loads before any formula is shown');
      let equations = 0;
      for (const width of [390, 320]) {
        await page.setViewportSize({ width, height: 800 });
        for (const id of ids) {
          await room.locator(`[data-view="${id}"]`).click();
          await room.locator('h3').waitFor();
          if ((await room.getByRole('heading', { name: 'Équations', exact: true }).count()) > 0) await room.locator('.katex').first().waitFor();
          const seen = await room.evaluate((dialog) => ({
            wide: dialog.scrollWidth > dialog.clientWidth,
            lines: [...dialog.querySelectorAll('li:has(.katex)')].map((li) => ({ over: li.scrollWidth - li.clientWidth, read: !!li.querySelector('math'), hidden: li.querySelector('.katex-html')?.getAttribute('aria-hidden') === 'true', wrong: !!li.querySelector('.katex-error') })),
          }));
          assert(!seen.wide, `${id} overflows at ${width}`);
          for (const l of seen.lines) assert(l.over <= 0 && l.read && l.hidden && !l.wrong, `${id} at ${width}: ${JSON.stringify(l)}`);
          equations += seen.lines.length;
          await room.getByRole('button', { name: 'Retour', exact: true }).click();
          assert((await page.evaluate(() => document.activeElement?.dataset.view)) === id, `going back from ${id} loses the place`);
        }
      }
      assert(equations === 68, `${equations} equations seen`);
      assert(engine.length > 0, 'the engine was never asked for');
    }),

  'kerr: the rotating black hole is documented, in both languages, and is accessible': async () => {
    const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
    const say = {
      fr: { settings: 'Paramètres', from: 'D’où viennent ces connaissances', models: /Modèles et approximations/, light: /Lumière autour d’un trou noir en rotation/, back: 'Retour', sound: /Musique et ambiances/, enter: 'on peut entrer en silence', old: 'par défaut' },
      en: { settings: 'Settings', from: 'Where this knowledge comes from', models: /Models and approximations/, light: /Light around a rotating black hole/, back: 'Back', sound: /Music and ambience/, enter: 'one can enter in silence', old: 'by default' },
    };
    for (const [language, t] of Object.entries(say)) {
      await withApp({ width: language === 'fr' ? 390 : 1100, height: 780, language }, async (page) => {
        await explore(page);
        await page.getByRole('button', { name: t.settings }).first().click();
        await page.getByRole('dialog').getByRole('button', { name: t.from }).click();
        const room = page.getByRole('dialog', { name: 'Open Knowledge' });
        await room.getByRole('button', { name: t.models }).click();
        await room.getByRole('button', { name: t.light }).click();
        await room.locator('.katex math').first().waitFor();
        await steady(page, 'body');
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(wide <= 0, `the sheet overflows by ${wide} px`);
        await page.evaluate(axe);
        const faults = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => v.id));
        assert(faults.length === 0, `accessibility: ${faults.join(', ')}`);
        await room.getByRole('button', { name: t.back, exact: true }).click();
        await room.getByRole('button', { name: t.sound }).click();
        const text = await room.getByText(t.enter).first().textContent();
        assert(!text.includes(t.old), 'sound is still said to be off by default');
      });
    }
  },

  'integrity: a source that was not read says so, in both languages, and is accessible': async () => {
    const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
    const say = {
      fr: { settings: 'Paramètres', from: 'D’où viennent ces connaissances', references: /Références scientifiques/, filter: 'Citées, non consultées', mark: 'Document non consulté, cité par d’autres qui l’ont été', never: 'Jamais consultée', old: /par extraits/i },
      en: { settings: 'Settings', from: 'Where this knowledge comes from', references: /Scientific references/, filter: 'Cited, not consulted', mark: 'Document not consulted, cited by others that were', never: 'Never consulted', old: /by extracts/i },
    };
    for (const [language, t] of Object.entries(say)) {
      await withApp({ width: language === 'fr' ? 390 : 1100, height: 780, language }, async (page) => {
        await explore(page);
        await page.getByRole('button', { name: t.settings }).first().click();
        await page.getByRole('dialog').getByRole('button', { name: t.from }).click();
        const room = page.getByRole('dialog', { name: 'Open Knowledge' });
        await room.getByRole('button', { name: t.references }).click();
        assert((await room.getByText(t.old).count()) === 0, 'a source is still said to be read by extracts');
        await room.getByRole('button', { name: t.filter }).or(room.getByRole('radio', { name: t.filter })).first().click();
        const listed = room.locator('[data-view^="source"]');
        assert((await listed.count()) === 5, `${await listed.count()} sources cited without being consulted, instead of 5`);
        await room.locator('[data-view*="kerr1963"]').click();
        await room.getByText(t.mark, { exact: true }).waitFor();
        await room.getByText(t.never, { exact: true }).waitFor();
        await steady(page, 'body');
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(wide <= 0, `the sheet overflows by ${wide} px`);
        await page.screenshot({ path: `${OUTPUT}source-not-read-${language}.png` });
        await page.evaluate(axe);
        const faults = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => v.id));
        assert(faults.length === 0, `accessibility: ${faults.join(', ')}`);
      });
    }
  },

  'accretion: the inner edge changes the temperature, the efficiency and the image, and says what it assumes': async () => {
    const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
    const say = {
      fr: { tab: 'Expérimenter', note: 'il ne dit pas ce qui arrête le disque', share: 'Énergie de masse changée en lumière', heat: 'Température maximale, selon le modèle', five: '5,7', three: '3,77' },
      en: { tab: 'Experiment', note: 'it does not say what stops the disk', share: 'Rest-mass energy turned into light', heat: 'Peak temperature, according to the model', five: '5.7', three: '3.77' },
    };
    for (const [language, t] of Object.entries(say)) {
      await withApp({ width: language === 'fr' ? 390 : 1100, height: 780, language, motion: 'reduced' }, async (page) => {
        await explore(page);
        await page.keyboard.press('e');
        const panel = page.locator('aside');
        const row = (name) => panel.locator('dl > div', { hasText: name }).locator('dd').first();
        await row(t.heat).waitFor();
        assert((await panel.getByText(t.note).count()) === 0, 'the note on a truncated disk shows at the last stable orbit');
        const before = [await row(t.heat).textContent(), await row(t.share).textContent()];
        assert(before[1].includes(t.five), `efficiency at 3 r_s: ${before[1]}`);
        await page.evaluate(() => { window.aether.useSingularity.getState().set({ paused: true }); });
        const near = await photograph(page, `inner-edge-3-${language}`);
        await page.evaluate(() => { window.aether.useSingularity.getState().set({ edgeFollows: false, innerRadius: 6 }); });
        await panel.getByText(t.note).waitFor();
        const after = [await row(t.heat).textContent(), await row(t.share).textContent()];
        assert(after[1].includes(t.three), `efficiency at 6 r_s: ${after[1]}`);
        assert(after[0] !== before[0], 'the temperature does not follow the inner edge');
        await panel.getByText(t.note).scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${OUTPUT}inner-edge-${language}.png` });
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(wide <= 0, `the panel overflows by ${wide} px`);
        await page.evaluate(axe);
        const faults = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => v.id));
        assert(faults.length === 0, `accessibility: ${faults.join(', ')}`);
        const far = await photograph(page, `inner-edge-6-${language}`);
        assert(!near.picture.equals(far.picture), 'the image does not follow the inner edge');
      });
    }
  },

  'integrity: Open Knowledge is walked through with the keyboard': () =>
    withApp({ width: 1000, height: 700, motion: 'reduced' }, async (page) => {
      await explore(page);
      const room = page.getByRole('dialog', { name: 'Open Knowledge' });
      const focused = () => page.evaluate(() => { const e = document.activeElement; return e?.dataset.view ?? (e?.matches('[data-title]') ? `title ${e.textContent}` : e?.getAttribute('aria-label') ?? e?.tagName); });
      const back = room.getByRole('button', { name: 'Retour', exact: true });
      const search = room.getByRole('searchbox');
      // From a reference of the Atlas, and back to that very reference.
      await page.keyboard.press('a');
      const panel = page.locator('aside');
      await panel.getByRole('searchbox').fill('ombre');
      await panel.getByRole('button', { name: /^Ombre du trou noir/ }).click();
      const cite = panel.getByRole('button', { name: /^J. L. Synge/ }).first();
      await cite.focus();
      await page.keyboard.press('Enter');
      await room.waitFor();
      assert((await focused()).startsWith('title The escape of photons'), `opens on ${await focused()}`);
      await page.keyboard.press('Escape');
      await room.waitFor({ state: 'detached' });
      assert(await cite.evaluate((e) => e === document.activeElement), `closing gives the focus to ${await focused()}`);
      // Down two pages and back up, by keys alone.
      await page.keyboard.press('k');
      await room.waitFor();
      assert((await back.count()) === 0, 'a way back from the entrance');
      await room.locator('[data-view="room models"]').focus();
      await page.keyboard.press('Enter');
      assert((await focused()) === 'title Modèles et approximations', await focused());
      await room.locator('[data-view="model thinDisk"]').focus();
      await page.keyboard.press('Enter');
      assert((await focused()) === 'title Température et éclat du disque mince', await focused());
      await back.focus();
      await page.keyboard.press('Enter');
      assert((await focused()) === 'model thinDisk', await focused());
      await back.focus();
      await page.keyboard.press('Enter');
      assert((await focused()) === 'room models', await focused());
      // Back is a button of its own, first in order, outside the field.
      await room.locator('[data-view="room models"]').press('Enter');
      const [a, b] = [await back.boundingBox(), await search.locator('..').boundingBox()];
      assert(a.x + a.width <= b.x, 'the way back touches the search');
      // Typing, and erasing what was typed, never takes the focus away.
      await search.focus();
      await page.keyboard.type('disque');
      await room.getByRole('status').waitFor();
      for (let i = 0; i < 6; i++) await page.keyboard.press('Backspace');
      assert((await focused()) === 'Chercher une source, un modèle', `erasing gives the focus to ${await focused()}`);
      // Escape clears the search first, then closes.
      await page.keyboard.type('synge');
      await page.keyboard.press('Escape');
      assert((await search.inputValue()) === '' && (await room.count()) === 1, 'Escape does not clear the search first');
      await page.keyboard.type('synge');
      await room.getByRole('button', { name: 'Effacer la recherche' }).press('Enter');
      assert((await focused()) === 'Chercher une source, un modèle', 'clearing loses the focus');
      await page.keyboard.press('Escape');
      await room.waitFor({ state: 'detached' });
    }),

  'integrity: a report is prepared here and sent nowhere': () =>
    withApp({ width: 900, height: 700, permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true }, async (page) => {
      await explore(page);
      const requests = [];
      page.on('request', (r) => requests.push(r.url()));
      await page.keyboard.press('a');
      const panel = page.locator('aside');
      await panel.getByRole('searchbox').fill('ombre');
      await panel.getByRole('button', { name: /^Ombre du trou noir/ }).click();
      await panel.getByRole('button', { name: 'Signaler une erreur' }).click();
      const room = page.getByRole('dialog', { name: 'Open Knowledge' });
      assert((await room.getByLabel('Article ou affirmation').inputValue()) === 'Ombre du trou noir', 'the subject is not filled in');
      await room.getByText('rien n’est envoyé').waitFor();
      await room.getByLabel('Nature de l’erreur').selectOption('source');
      await room.getByLabel('Que faut-il corriger ?').fill('Une <balise> & un doute.');
      const text = await room.getByLabel('Votre signalement').inputValue();
      for (const part of ['SINGULARITY', 'Ombre du trou noir', 'Source absente ou inadaptée', 'Une <balise> & un doute.', JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')).version]) assert(text.includes(part), `${part} is missing from the report`);
      await room.getByRole('button', { name: 'Copier' }).click();
      await room.getByText('il n’a pas été envoyé').waitFor();
      assert((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r', '') === text, 'the clipboard holds something else');
      const [file] = await Promise.all([page.waitForEvent('download'), room.getByRole('button', { name: /Enregistrer/ }).click()]);
      assert(/^aether-.*\.txt$/.test(file.suggestedFilename()), 'wrong file name');
      assert(requests.every((u) => u.startsWith('blob:') || new URL(u).origin === new URL(page.url()).origin), `something was sent: ${requests.join(', ')}`);
    }),

  'integrity: preferences are reset on confirmation, and nothing else is erased': async () => {
    for (const [language, words] of [
      ['fr', { settings: 'Paramètres', reset: 'Réinitialiser les préférences', no: 'Annuler', yes: 'Oui, réinitialiser', done: 'C’est fait.' }],
      ['en', { settings: 'Settings', reset: 'Reset preferences', no: 'Cancel', yes: 'Yes, reset', done: 'Done.' }],
    ]) {
      await withApp({ width: 900, height: 640, language, locale: language }, async (page) => {
        await explore(page);
        await page.evaluate(() => {
          localStorage.setItem('another-app', 'kept');
          document.documentElement.dataset.probe = '1';
        });
        await page.getByRole('button', { name: words.settings }).click();
        const dialog = page.getByRole('dialog');
        await dialog.getByRole('switch').first().click(); // glass
        const stored = () => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
        assert(JSON.parse((await stored())['aether.settings']).state.material === 'glass', 'the change is not saved');
        await dialog.getByRole('button', { name: words.reset }).click();
        assert(await page.evaluate((no) => document.activeElement?.textContent === no, words.no), 'the safe answer does not take the focus');
        await dialog.getByRole('button', { name: words.no }).click();
        assert(JSON.parse((await stored())['aether.settings']).state.material === 'glass', 'cancelling resets');
        await dialog.getByRole('button', { name: words.reset }).click();
        await dialog.getByRole('button', { name: words.yes }).click();
        await dialog.getByText(words.done).waitFor();
        const left = await stored();
        assert(JSON.stringify(left) === JSON.stringify({ 'another-app': 'kept' }), `left in the browser: ${Object.keys(left).join(', ')}`);
        assert(await page.evaluate(() => document.documentElement.dataset.material === 'light' && document.documentElement.dataset.probe === '1'), 'the application does not follow, or was reloaded');
      });
    }
  },

  'integrity: nothing is loaded from elsewhere, even under a strict security policy': () =>
    withApp({ width: 900, height: 640, init: () => void (window.violations = []), headers: SECURITY_HEADERS }, async (page) => {
      await page.evaluate(() => document.addEventListener('securitypolicyviolation', (e) => window.violations.push(`${e.violatedDirective} ${e.blockedURI}`)));
      const seen = new Set();
      page.on('request', (r) => seen.add(r.url()));
      await page.reload();
      await page.locator('main [aria-describedby]').waitFor();
      await explore(page);
      await page.keyboard.press('s');
      await page.keyboard.press('i');
      await page.locator('aside').getByRole('radio', { name: 'Expert' }).click();
      await page.locator('aside h3 button').nth(1).click();
      await page.locator('.katex').first().waitFor();
      await page.keyboard.press('g');
      await page.getByRole('dialog', { name: 'Explorer' }).waitFor();
      await page.waitForTimeout(800);
      await page.keyboard.press('Escape');
      await page.keyboard.press('k');
      await page.getByRole('dialog', { name: 'Open Knowledge' }).waitFor();
      const outside = [...seen].filter((u) => !/^(data|blob):/.test(u) && new URL(u).origin !== new URL(BASE).origin);
      assert(outside.length === 0, `loaded from elsewhere: ${outside.join(', ')}`);
      assert((await page.evaluate(() => window.violations)).length === 0, `the policy blocks: ${(await page.evaluate(() => window.violations)).join(', ')}`);
      const kept = await page.evaluate(() => [document.cookie, Object.keys(localStorage).toSorted().join(), Object.keys(sessionStorage).join()]);
      assert(kept[0] === '' && kept[1] === 'aether.guide,aether.settings' && kept[2] === '', `stored: ${JSON.stringify(kept)}`);
      assert((await page.context().cookies()).length === 0, 'a cookie was set');
    }),

  'integrity: no accessibility fault that a machine can see': async () => {
    const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
    const faults = [];
    const states = {
      scene: async () => undefined,
      explorer: (page) => page.keyboard.press('g'),
      understand: async (page) => {
        await page.keyboard.press('i');
        await page.locator('aside h3 button').nth(1).click();
      },
      experiment: (page) => page.keyboard.press('e'),
      model: async (page) => {
        await page.keyboard.press('i');
        await page.getByRole('radio', { name: 'Modèle' }).click();
      },
      atlas: (page) => page.keyboard.press('a'),
      settings: (page) => page.getByRole('button', { name: 'Paramètres' }).click(),
      help: (page) => page.keyboard.press('?'),
      knowledge: (page) => page.keyboard.press('k'),
      model_sheet: async (page) => {
        await page.keyboard.press('k');
        await page.getByRole('dialog').locator('[data-view="room models"]').click();
        await page.getByRole('dialog').locator('[data-view="model thinDisk"]').click();
        await page.locator('[role=dialog] .katex').first().waitFor();
      },
      source_sheet: async (page) => {
        await page.keyboard.press('k');
        await page.getByRole('dialog').locator('[data-view="room references"]').click();
        await page.getByRole('dialog').locator('[data-view="source luminet1979"]').click();
      },
      report: async (page) => {
        await page.keyboard.press('k');
        await page.getByRole('dialog').getByRole('button', { name: 'Signaler une erreur' }).click();
      },
      contemplation: (page) => page.keyboard.press('c'),
    };
    await withApp({ width: 1000, height: 640, motion: 'reduced' }, async (page) => {
      await page.evaluate(axe);
      const check = async (name) => {
        const found = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => `${n.target.join(' ')} (${n.any[0]?.message ?? ''})`).join(' | ')}`));
        faults.push(...found.map((f) => `${name}: ${f}`));
      };
      await check('introduction');
      await explore(page);
      for (const [name, open] of Object.entries(states)) {
        await open(page);
        await page.waitForTimeout(500);
        // A dialog still fading in has the contrast of its veil: judge it once it is there.
        await page.waitForFunction(() => [...document.querySelectorAll('[role=dialog]')].every((d) => { for (let e = d; e; e = e.parentElement) if (getComputedStyle(e).opacity !== '1') return false; return true; }));
        await check(name);
        if (name !== 'scene') await page.keyboard.press('Escape');
        await page.waitForTimeout(350);
      }
    });
    assert(faults.length === 0, faults.join('\n'));
  },

  'integrity: many changes of mode leave nothing behind': () =>
    withApp({ width: 640, height: 400, init: countGpu }, async (page) => {
      await explore(page);
      await page.waitForTimeout(1500);
      const round = async (n) => {
        for (let i = 0; i < n; i++) {
          for (const key of ['i', 'e', 'a', 'k', 'Escape', 'g', 'Escape', 'c', 'c', 'Escape']) await page.keyboard.press(key);
          await page.waitForTimeout(60);
        }
      };
      const state = () => page.evaluate(() => ({ made: window.gpu.made.Texture, gpu: JSON.stringify(window.gpu.live), nodes: document.querySelectorAll('*').length }));
      await round(2);
      await page.waitForTimeout(1500);
      const before = await state();
      await round(15);
      // What leaves fades out first: a slow machine needs more time, a leak never comes back down.
      await page.waitForFunction((most) => document.querySelectorAll('*').length <= most, before.nodes + 5, { timeout: 30_000 }).catch(() => undefined);
      const after = await state();
      assert(before.made > 0, 'nothing is counted');
      assert(before.gpu === after.gpu, `GPU resources pile up: ${before.gpu} -> ${after.gpu}`);
      assert(after.nodes <= before.nodes + 5, `the page grows: ${before.nodes} -> ${after.nodes}`);
    }),

  'resonance: silent until asked, heard, silent at once, silent again after a reload': () =>
    withApp({ width: 640, height: 400, init: listen }, async (page) => {
      const sounds = [];
      page.on('request', (r) => /\.(webm|mp3)/.test(r.url()) && sounds.push(r.url()));
      await explore(page);
      for (const key of ['i', 'i', 'g', 'Escape', 'c', 'c']) await page.keyboard.press(key);
      await page.waitForTimeout(500);
      const untouched = () => page.evaluate(() => [window.heard.contexts.length, window.heard.media.length, window.heard.sources]);
      assert((await untouched()).join() === '0,0,0' && sounds.length === 0, `something moved before being asked: ${await untouched()} ${sounds}`);

      await page.getByRole('button', { name: 'Son', exact: true }).click();
      await page.getByRole('switch', { name: 'Son' }).click();
      await until(page, () => window.heard.level() > -60, 'nothing is heard');
      await until(page, () => window.heard.playing().join() === 'horizon-air,horizon-depth', 'the soundscape is incomplete');
      assert(sounds.length > 0 && sounds.every((u) => u.endsWith('.webm') && new URL(u).origin === new URL(BASE).origin), `wrong files: ${sounds}`);

      await page.keyboard.press('s');
      await page.waitForTimeout(700);
      const after = await page.evaluate(() => window.heard.level());
      assert(after < -75, `still heard 0.7 s after silence was asked: ${after} dB`);
      await until(page, () => window.heard.playing().length === 0 && window.heard.contexts.every((c) => c.state === 'suspended'), 'silence still works in the background');

      await page.keyboard.press('s');
      await until(page, () => window.heard.level() > -60, 'the sound does not come back');
      assert((await untouched())[0] === 1, 'a second audio context');

      sounds.length = 0;
      await page.reload();
      await page.locator('main [aria-describedby]').waitFor();
      await explore(page);
      await page.waitForTimeout(800);
      assert((await untouched()).join() === '0,0,0' && sounds.length === 0, 'a page loaded again plays by itself');
    }),

  'resonance: the build that may be shared has no music, asks for none, and says so': () =>
    withApp({ width: 900, height: 640, init: listen }, async (page) => {
      const pieces = [];
      page.on('request', (r) => /\.m4a|beyond-the-horizon|suno/i.test(r.url()) && pieces.push(r.url()));
      await explore(page);
      await page.getByRole('button', { name: 'Son', exact: true }).click();
      const card = page.getByRole('group', { name: 'Son', exact: true });
      await card.getByText('Aucun morceau dans cette version.').waitFor();
      assert((await card.getByRole('button', { name: /morceau|musique/i }).count()) === 0, 'controls for a music that is not there');
      await card.getByRole('switch', { name: 'Son' }).click();
      await until(page, () => window.heard.playing().length === 2, 'no ambience');
      assert(pieces.length === 0, `asked for ${pieces}`);
      assert((await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => !e.name.startsWith(location.origin) && !/^(blob|data):/.test(e.name)).length)) === 0, 'something comes from elsewhere');
    }),

  'resonance: entering brings the sound in, slowly, and says so before': () =>
    withApp({ width: 900, height: 640, init: listen, locale: 'fr-FR' }, async (page) => {
      const begin = page.getByRole('button', { name: 'Commencer l’exploration' });
      const nothing = async () => assert((await page.evaluate(() => [window.heard.contexts.length, window.heard.media.length].join())) === '0,0', 'sound before the visitor enters');
      const quiet = () => page.evaluate(() => JSON.parse(localStorage.getItem('aether.settings')).state.quiet);
      await page.getByText('En entrant, vous activez l’ambiance et les sons.').waitFor();
      // Whoever listens to the page rather than looks at it is told as well.
      assert((await begin.evaluate((b) => document.getElementById(b.getAttribute('aria-describedby'))?.textContent)) === 'En entrant, vous activez l’ambiance et les sons.', 'the button does not say it');
      await page.mouse.move(200, 200);
      await page.waitForTimeout(600);
      await nothing();
      await begin.click();
      await until(page, () => window.heard.playing().length === 2, 'entering brings no music');
      const first = await page.evaluate(() => new Promise((done) => setTimeout(() => done(window.heard.peak()), 150)));
      assert(first < 0.08, `it starts at ${first}: that is no fade`);
      assert((await page.evaluate(() => window.heard.sources)) === 0, 'a sign on top of the music');
      await until(page, () => window.heard.level() > -60, 'the music never comes');
      await landed(page);

      // Silence is one key away, and is remembered at the next entrance.
      await page.keyboard.press('s');
      await until(page, () => window.heard.playing().length === 0, 'silence is not obeyed');
      assert((await quiet()) === true, 'silence is not remembered');
      await page.reload();
      await page.getByText('En silence, comme la dernière fois.').waitFor();
      await nothing();
      await begin.click();
      await landed(page);
      await page.waitForTimeout(500);
      await nothing();
      assert((await quiet()) === true, 'entering forgets the silence');

      // And the way back to sound is on the same screen.
      await page.reload();
      await page.getByRole('button', { name: 'Entrer avec le son' }).click();
      await until(page, () => window.heard.playing().length === 2, 'the other way in brings no sound');
      assert((await quiet()) === false, 'the change of mind is not kept');
      await page.reload();
      await page.waitForTimeout(800);
      await nothing();
      await page.getByRole('button', { name: 'Entrer en silence' }).click();
      await landed(page);
      await nothing();
      assert((await quiet()) === true, 'entering in silence is not kept');
    }),

  'resonance: every way in keeps its promise, on a small screen and without motion': () =>
    withApp({ width: 320, height: 568, init: listen, language: 'en', motion: 'reduced', locale: 'en-GB' }, async (page) => {
      const said = page.getByText('Entering turns on ambience and sound.');
      await said.waitFor();
      const wide = await page.evaluate(() => [...document.querySelectorAll('main button, main p, main p span')].filter((e) => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.bottom > innerHeight; }).map((e) => e.textContent));
      assert(wide.length === 0, `out of the screen: ${wide.join(' | ')}`);
      // By keys alone.
      await page.getByRole('button', { name: 'Begin exploration' }).press('Enter');
      await until(page, () => window.heard.playing().length === 2, 'the keyboard brings no music');
      // The key that skips everything is no consent: it enters in silence, and changes no choice.
      await page.reload();
      await said.waitFor();
      await page.keyboard.press('Escape');
      await page.locator('header').waitFor();
      await page.waitForTimeout(500);
      assert((await page.evaluate(() => window.heard.contexts.length)) === 0, 'Escape turns the sound on');
      assert((await page.evaluate(() => JSON.parse(localStorage.getItem('aether.settings')).state.quiet)) === false, 'Escape changes the choice');
      // Skipping the introduction is entering: it follows what the screen says.
      await page.reload();
      await page.getByRole('button', { name: 'Skip introduction' }).click();
      await until(page, () => window.heard.playing().length === 2, 'skipping brings no music');
    }),

  'resonance: every family has its own volume, kept, reset, and never a barrier': () =>
    withApp({ width: 900, height: 700, init: listen, locale: 'fr-FR' }, async (page) => {
      await explore(page);
      const dialog = page.getByRole('dialog');
      const open = () => page.getByRole('button', { name: 'Paramètres' }).click();
      const slider = (name) => dialog.getByRole('slider', { name, exact: true });
      const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('aether.settings')).state);
      await open();
      await dialog.getByRole('switch', { name: /^Son/ }).click();
      await until(page, () => window.heard.playing().length === 2, 'the switch of the settings does nothing');
      // No slider for what this build does not have.
      assert((await slider('Musique').count()) === 0, 'a volume for a music that is not there');
      await slider('Ambiances').press('Home');
      await until(page, () => window.heard.playing().length === 0, 'ambience at zero still plays');
      assert((await slider('Ambiances').getAttribute('aria-valuetext')) === 'Muet', 'zero is not said');
      await slider('Sons d’interaction').press('Home');
      const quiet = await page.evaluate(() => window.heard.sources);
      for (let i = 0; i < 3; i++) await dialog.getByRole('switch', { name: /verre/ }).click();
      assert((await page.evaluate(() => window.heard.sources)) === quiet, 'a sound of the interface at zero');
      const kept = await stored();
      assert(kept.music === 0.8 && kept.ambience === 0 && kept.signs === 0 && kept.volume === 0.6, `stored: ${JSON.stringify(kept)}`);
      await page.reload();
      await page.locator('main [aria-describedby]').waitFor();
      await explore(page);
      await open();
      assert((await slider('Ambiances').getAttribute('aria-valuetext')) === 'Muet', 'volumes are not kept');
      assert((await dialog.getByRole('switch', { name: /^Son/ }).getAttribute('aria-checked')) === 'false', 'sound is on after a reload');
      await slider('Ambiances').press('End');
      await dialog.getByRole('switch', { name: /^Son/ }).click();
      await until(page, () => window.heard.playing().length === 2, 'sound does not start');
      await dialog.getByRole('button', { name: 'Réinitialiser les préférences' }).click();
      await dialog.getByRole('button', { name: 'Oui, réinitialiser' }).click();
      await dialog.getByText('C’est fait.').waitFor();
      assert((await dialog.getByRole('switch', { name: /^Son/ }).getAttribute('aria-checked')) === 'false', 'the reset leaves the sound on');
      assert((await slider('Ambiances').getAttribute('aria-valuetext')) === '70', 'the reset leaves the volumes');
      await until(page, () => window.heard.playing().length === 0, 'the reset leaves a player on');
    }),

  'resonance: a gesture has its sound, a hundred do not pile up': () =>
    withApp({ width: 640, height: 400, init: listen }, async (page) => {
      await explore(page);
      await page.evaluate(() => {
        const s = JSON.parse(localStorage.getItem('aether.settings'));
        localStorage.setItem('aether.settings', JSON.stringify({ ...s, state: { ...s.state, music: 0, ambience: 0 } }));
      });
      await page.reload();
      await page.locator('main [aria-describedby]').waitFor();
      await explore(page);
      await page.keyboard.press('s');
      // The very first sounds may still be loading: one that would come late is dropped, on purpose.
      for (let i = 0; i < 20 && (await page.evaluate(() => window.heard.sources)) === 0; i++) {
        await page.keyboard.press('i');
        await page.waitForTimeout(600);
      }
      const count = () => page.evaluate(() => window.heard.sources);
      let before = await count();
      assert(before > 0, 'opening a panel is silent');
      await page.keyboard.press('s');
      await page.waitForTimeout(1200);
      await page.keyboard.press('s');
      await until(page, (n) => window.heard.sources === n + 1, 'turning sound on is not confirmed', 10_000, before);
      await page.waitForTimeout(600);
      before = await count();
      await page.mouse.move(100, 100);
      await page.mouse.move(400, 300, { steps: 20 });
      for (const key of ['ArrowLeft', 'ArrowUp', '+']) await page.keyboard.press(key);
      assert((await count()) === before, 'moving makes a noise');
      let peak = 0;
      for (let i = 0; i < 50; i++) {
        await page.keyboard.press('i');
        peak = Math.max(peak, await page.evaluate(() => window.heard.peak()));
      }
      assert(peak < 0.2, `repeated sounds add up to ${peak}`);
      await page.waitForTimeout(1500);
      assert((await page.evaluate(() => window.heard.level())) < -70, 'something keeps sounding');
      assert((await page.evaluate(() => [window.heard.contexts.length, window.heard.media.filter((m) => m.src).length])).join() === '1,0', 'players for families at zero');
    }),

  'resonance: a hidden page is quiet, and comes back only if it was on': () =>
    withApp({ width: 480, height: 300, init: listen }, async (page) => {
      await explore(page);
      const show = (state) => page.evaluate((s) => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => s });
        document.dispatchEvent(new Event('visibilitychange'));
      }, state);
      await page.keyboard.press('s');
      await until(page, () => window.heard.playing().length === 2, 'nothing plays');
      await show('hidden');
      await until(page, () => window.heard.playing().length === 0, 'a hidden page keeps playing');
      await show('visible');
      await until(page, () => window.heard.playing().length === 2, 'the sound does not come back');
      await page.keyboard.press('s');
      await show('hidden');
      await show('visible');
      await page.waitForTimeout(1200);
      assert((await page.evaluate(() => window.heard.playing().length)) === 0, 'coming back turns on what was off');
    }),

  'resonance: the ambience comes round without a hole': () =>
    withApp({ width: 480, height: 300, init: listen }, async (page) => {
      await explore(page);
      await page.keyboard.press('s');
      await until(page, () => window.heard.playing().length === 2, 'nothing plays');
      await until(page, () => window.heard.media.filter((m) => !m.paused).every((m) => m.duration > 100), 'unknown lengths');
      const lowest = await page.evaluate(
        () =>
          new Promise((done) => {
            for (const m of window.heard.media) if (!m.paused) m.currentTime = m.duration - 10;
            let low = 0;
            const start = performance.now();
            const look = () => {
              const t = performance.now() - start;
              // The jump itself takes a moment.
              if (t > 1500) low = Math.min(low, window.heard.level());
              if (t < 14_000) setTimeout(look, 100);
              else done(low);
            };
            look();
          }),
      );
      assert(lowest > -75, `a hole at ${lowest} dB`);
      const now = await page.evaluate(() => ({ playing: window.heard.playing(), at: window.heard.media.filter((m) => !m.paused).map((m) => m.currentTime), players: window.heard.media.filter((m) => m.src).length }));
      assert(now.playing.toSorted().join() === 'horizon-air,horizon-depth' && now.at.every((t) => t < 20), `after the loop: ${JSON.stringify(now)}`);
      assert(now.players === 4, `${now.players} players`);
    }),

  'resonance: missing files never stop the rest': () =>
    withApp({ width: 900, height: 700, init: listen, tolerate: [/Failed to load resource/, /interface sounds unavailable/] }, async (page) => {
      await page.route(/horizon-air|\/open-/, (route) => route.fulfill({ status: 404, body: '' }));
      await explore(page);
      await page.getByRole('button', { name: 'Paramètres' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByRole('switch', { name: /^Son/ }).click();
      await dialog.getByText('Un son n’a pas pu être chargé').waitFor();
      await until(page, () => window.heard.playing().join() === 'horizon-depth', 'the other layer stops too');
      await page.keyboard.press('Escape');
      await page.keyboard.press('i');
      await page.locator('aside').waitFor();
    }),

  'resonance: the pace of contemplation, by hand and by keys, never hurries anything else': () =>
    withApp({ width: 900, height: 600, init: listen }, async (page) => {
      await explore(page);
      await page.keyboard.press('s');
      await until(page, () => window.heard.playing().includes('horizon-air'), 'no music');
      await page.keyboard.press('c');
      const bar = page.getByRole('group', { name: 'Commandes de contemplation' });
      const pace = bar.getByRole('slider', { name: 'Vitesse' });
      await pace.waitFor();
      assert((await pace.getAttribute('aria-valuetext')) === '1×', 'the nominal pace is not 1×');
      await pace.focus();
      await page.keyboard.press('End');
      assert((await pace.getAttribute('aria-valuetext')) === '2×', 'the highest pace is not 2×');
      await page.keyboard.press('Home');
      assert((await pace.getAttribute('aria-valuetext')) === '0,25×', 'the lowest pace is not 0,25×');
      await bar.getByRole('button', { name: /revenir à 1×/ }).click();
      assert((await pace.getAttribute('aria-valuetext')) === '1×', 'no way back to 1×');
      await pace.press('End');
      const watched = await page.evaluate(
        () =>
          new Promise((done) => {
            const { rig, useSingularity } = window.aether;
            const before = { azimuth: rig.current.azimuth, polar: rig.current.polar, state: JSON.stringify(useSingularity.getState()) };
            const since = performance.now();
            setTimeout(() => done({
              speed: (Math.hypot(rig.current.azimuth - before.azimuth, rig.current.polar - before.polar) / (performance.now() - since)) * 1000 * (180 / Math.PI),
              same: JSON.stringify(useSingularity.getState()) === before.state,
              rates: window.heard.media.map((m) => m.playbackRate),
              mode: rig.mode,
            }), 6000);
          }),
      );
      assert(watched.mode === 'tour' && watched.speed > 0 && watched.speed < 3.15, `${watched.mode} at ${watched.speed} degrees per second`);
      assert(watched.same, 'the pace changes the physics');
      assert(watched.rates.every((r) => r === 1), 'the pace changes the music');
      assert((await page.evaluate(() => JSON.parse(localStorage.getItem('aether.settings')).state.pace)) === 2, 'the pace is not kept');
      // The hand still wins, and the way out is still there.
      await page.mouse.move(300, 200);
      await page.mouse.down();
      await page.mouse.move(380, 220, { steps: 4 });
      await page.mouse.up();
      await until(page, () => window.aether.rig.mode === 'free', 'the hand does not take over');
      await page.keyboard.press('Escape');
      await page.locator('header').waitFor();
      assert((await page.evaluate(() => window.heard.playing().includes('horizon-air'))), 'leaving stops the music');
    }),

  'resonance: without motion, the pace sets how long a view stays': () =>
    withApp({ width: 640, height: 640, motion: 'reduced', language: 'en' }, async (page) => {
      await explore(page);
      await page.keyboard.press('c');
      const bar = page.getByRole('group', { name: 'Contemplation controls' });
      await bar.getByRole('button', { name: 'Next view' }).click();
      const still = await page.evaluate(() => new Promise((done) => setTimeout(() => {
        const a = JSON.stringify(window.aether.rig.current);
        setTimeout(() => done(a === JSON.stringify(window.aether.rig.current)), 1500);
      }, 2000)));
      assert(still, 'the camera moves although motion is reduced');
      const first = await orbit(page);
      await bar.getByRole('slider', { name: 'Speed' }).press('End');
      // 45 s at the nominal pace, 22.5 s at twice.
      // By the clock, not by the frames: this is what is being tested.
      await page.waitForFunction((d) => Math.abs(window.aether.rig.current.distance - d) > 0.5, first.distance, { timeout: 27_000 });
      const settings = page.getByRole('dialog');
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'Settings' }).click();
      await settings.getByText('Reduced motion: the speed changes how long each still view stays.').waitFor();
    }),
};
