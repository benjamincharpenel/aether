import { readFileSync } from 'node:fs';
import { assert, explore, luminance, orbit, OUTPUT, until, withApp } from './harness.mjs';

export const scenarios = {
  'introduction, approach and arrival': () =>
    withApp({ width: 480, height: 300 }, async (page) => {
      const start = await orbit(page);
      await page.locator('main button', { hasText: 'Commencer' }).click();
      await page.getByText('Passer l’approche').waitFor();
      await until(page, () => window.aether.rig.current.distance < 100, 'the camera does not approach');
      await page.locator('header').waitFor();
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
      await page.getByRole('button', { name: 'Turn sound on' }).click();
      await page.getByRole('button', { name: 'Turn sound off' }).waitFor();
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
      await panel.getByRole('link', { name: /Image of a spherical black hole/ }).waitFor();
    }),

  'physics: the rendered shadow has the size predicted by general relativity': () =>
    withApp({ width: 900, height: 700, quality: 'medium' }, async (page) => {
      await explore(page);
      await page.keyboard.press('h');
      const report = [];
      for (const distance of [12, 23]) {
        await page.evaluate((d) => {
          window.aether.useSingularity.getState().set({ paused: true, bloom: 0, exposure: 2.5 });
          window.aether.rig.jump({ azimuth: 0.5, polar: 0.03, distance: d });
        }, distance);
        await page.waitForTimeout(5000);
        const { cx, cy, focal } = await page.evaluate(() => ({ ...window.aether.view }));
        const at = await luminance(page, await page.screenshot({ path: `${OUTPUT}shadow-${distance}.png` }));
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
      await page.waitForTimeout(6000);
      const { v, m } = await page.evaluate(() => ({ v: { ...window.aether.view }, m: [...window.aether.skyRotation] }));
      const at = await luminance(page, await page.screenshot({ path: `${OUTPUT}sky.png` }));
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
      await page.getByText('Lecture scientifique').tap();
      await page.locator('aside').waitFor();
      await page.waitForTimeout(2500);
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll('header *, aside *, [role=group] *')]
          .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1); })
          .map((e) => e.outerHTML.slice(0, 80)));
      await page.screenshot({ path: `${OUTPUT}mobile.png` });
      assert(overflow.length === 0, `overflow: ${overflow.join(' | ')}`);
    }),
};
