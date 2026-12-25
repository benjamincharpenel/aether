/** Phase E: the chosen rotation against none, dragged space, and six questions with an experiment each. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { countGpu } from '../../tools/count-gpu.mjs';
import { assert, explore, OUTPUT, photograph, steady, until, withApp } from './harness.mjs';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const kerrDraws = (page) => until(page, () => window.aether.engine().drawing === 'kerr', 'the engine with rotation never draws', 90_000);
const arrives = (page, a) => until(page, (v) => window.aether.engine().spin === v, `the picture never reaches ${a}`, 60_000, a);
const set = (page, o) => page.evaluate((x) => window.aether.useSingularity.getState().set(x), o);
const params = (page) => page.evaluate(() => JSON.stringify(window.aether.useSingularity.getState()));
const seat = (page) => page.evaluate(() => JSON.stringify(Object.values(window.aether.rig.current).map((v) => v.toFixed(5))));

/** Mean difference of two pictures, over 255. */
const difference = (page, a, b) => page.evaluate(async (shots) => {
  const [x, y] = await Promise.all(shots.map(async (data) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const g = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    g.drawImage(bitmap, 0, 0);
    return g.getImageData(0, 0, bitmap.width, bitmap.height).data;
  }));
  return x.reduce((sum, v, i) => sum + Math.abs(v - y[i]), 0) / x.length;
}, [a, b].map((p) => p.toString('base64')));

const faultsOf = async (page) => {
  await page.evaluate(axe);
  return page.evaluate(async () => {
    const { violations } = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`);
  });
};

const SAY = {
  fr: { compare: 'Voir sans rotation', shown: 'Sans rotation', back: 'Revenir à +0,9', nothing: 'Choisissez d’abord une rotation', start: 'Faire l’expérience', leave: 'Retrouver mes réglages', space: /^Espace entraîné/, gas: /^Montrer aussi le gaz/, lead: 'Six questions, et une expérience pour chacune' },
  en: { compare: 'See without rotation', shown: 'Without rotation', back: 'Back to +0.9', nothing: 'Choose a rotation first', start: 'Try the experiment', leave: 'Back to my settings', space: /^Dragged space/, gas: /^Show the gas too/, lead: 'Six questions, and an experiment for each' },
};
const QUESTIONS = ['rotatingBlackHole', 'frameDragging', 'progradeDisk', 'ergosphere', 'shiftedShadow', 'retrogradeDisk'];

export const rotationScenarios = {
  'rotation: held, tapped or typed, the comparison shows the hole at rest and gives back the very same one': () =>
    withApp({ width: 1000, height: 700, init: countGpu, motion: 'full' }, async (page) => {
      const t = SAY.fr;
      await explore(page);
      await kerrDraws(page);
      // An edge that is only possible with rotation, so that both the choice and its limit are at stake.
      await set(page, { spin: 0.9, edgeFollows: false, innerRadius: 1.4, mass: 21.2, exposure: 1.2 });
      await arrives(page, 0.9);
      await page.keyboard.press('e');
      const panel = page.locator('aside');
      const button = panel.getByRole('button', { name: t.compare });
      const edge = panel.locator('dl > div', { hasText: 'Énergie de masse changée en lumière' }).locator('dd').first();
      await button.scrollIntoViewIfNeeded();
      const [settings, share] = [await params(page), await edge.textContent()];
      const place = await button.boundingBox();
      const live = () => page.evaluate(() => JSON.stringify(window.gpu.live));
      // The photographic treatment makes its light meter the first time it is used, once and for all: before the count.
      await page.evaluate(() => window.aether.useSettings.getState().set({ light: 'camera' }));
      await page.waitForTimeout(1500);
      await page.evaluate(() => window.aether.useSettings.getState().set({ light: 'aether' }));
      const resources = await live();

      // Held: for as long as it is held.
      await page.mouse.move(place.x + 60, place.y + 20);
      await page.mouse.down();
      await arrives(page, 0);
      assert((await button.getAttribute('aria-pressed')) === 'true', 'the command does not say that it is on');
      await page.locator('[class*=notice] strong', { hasText: t.shown }).waitFor();
      assert((await edge.textContent()).startsWith('5,7'), `the values are not those of the hole on screen: ${await edge.textContent()}`);
      await panel.getByText('Vous avez demandé un bord à').waitFor();
      await page.waitForTimeout(400);
      await page.mouse.up();
      await arrives(page, 0.9);
      assert((await params(page)) === settings && (await edge.textContent()) === share, 'something was not given back');
      // Another window takes the press away.
      await page.mouse.down();
      await arrives(page, 0);
      await page.evaluate(() => window.dispatchEvent(new Event('blur')));
      await arrives(page, 0.9);
      await page.mouse.up();
      assert((await button.getAttribute('aria-pressed')) === 'false', 'a press that was taken away came back');

      // Tapped: kept, whatever is done that does not touch the rotation.
      await button.click();
      await arrives(page, 0);
      await page.mouse.move(300, 300);
      const [first, still] = [(await photograph(page, 'compare-rest')).picture, await seat(page)];
      await page.waitForTimeout(1500);
      // The gas waits: grain apart, which changes with every frame, nothing moves.
      const waits = await difference(page, first, (await photograph(page, 'compare-rest-later')).picture);
      assert(waits < 2.2, `the instant is not held: ${waits}`);
      await page.evaluate(() => window.aether.useSettings.getState().set({ level: 'expert', quality: 'medium', light: 'fixed' }));
      await panel.getByText('Même exposition dans les deux images').waitFor();
      await page.evaluate(() => window.aether.useSettings.getState().set({ light: 'camera' }));
      await panel.getByText('comme sur un appareil photo').waitFor();
      await page.evaluate(() => window.aether.useSettings.getState().set({ language: 'en' }));
      await page.locator('[class*=notice] strong', { hasText: SAY.en.shown }).waitFor();
      await page.evaluate(() => window.aether.useSettings.getState().set({ language: 'fr', light: 'aether', quality: 'low', level: 'discovery' }));
      await set(page, { labels: true });
      await set(page, { labels: false });
      assert((await page.evaluate(() => window.aether.engine().spin)) === 0, 'the comparison was lost on the way');
      // The panel may close: the scene goes on saying what it shows, and offers the way back.
      await page.getByRole('button', { name: /Fermer/ }).first().click();
      await panel.waitFor({ state: 'detached' });
      await page.getByRole('button', { name: t.back }).click();
      await arrives(page, 0.9);
      assert((await params(page)) === settings && (await seat(page)) === still, 'the settings or the camera moved');

      // Typed, quickly and many times, an even number of them; then undone by Escape, which leaves the rest open.
      for (let i = 0; i < 10; i++) await page.keyboard.press('z');
      await arrives(page, 0.9);
      await page.keyboard.press('e');
      await button.focus();
      await page.keyboard.press('Enter');
      await arrives(page, 0);
      await page.keyboard.press('Escape');
      await arrives(page, 0.9);
      assert(await button.isVisible(), 'Escape closed the panel as well');
      // What hides which one is shown ends it; so does another rotation.
      await page.keyboard.press('z');
      await arrives(page, 0);
      await page.mouse.click(300, 400);
      await page.keyboard.press('h');
      await arrives(page, 0.9);
      await page.keyboard.press('h');
      await page.keyboard.press('z');
      await arrives(page, 0);
      await panel.getByRole('button', { name: 'Rotation remarquable suivante' }).click();
      await arrives(page, 0.998);
      assert((await page.evaluate(() => window.aether.useSingularity.getState().spin)) === 0.998, 'the new choice was not taken');
      // Both extremes, there and back.
      for (const a of [-0.998, 0.998]) {
        await set(page, { spin: a });
        await arrives(page, a);
        await page.keyboard.press('z');
        await arrives(page, 0);
        await page.keyboard.press('z');
        await arrives(page, a);
      }
      // At zero there is nothing to compare, and it is said.
      await set(page, { spin: 0 });
      await panel.getByText(t.nothing).waitFor();
      assert(await button.isDisabled(), 'one can compare zero with zero');
      await page.keyboard.press('z');
      assert((await page.locator('[class*=notice] strong', { hasText: t.shown }).count()) === 0, 'zero was compared with zero');
      await arrives(page, 0);
      assert((await live()) === resources, `left behind: ${resources} then ${await live()}`);
    }),

  'rotation: the comparison gives back the same picture, at the same instant, and holds the camera that turns': () =>
    withApp({ width: 760, height: 520, motion: 'reduced' }, async (page) => {
      await explore(page);
      await kerrDraws(page);
      await set(page, { spin: 0.9, paused: true, bloom: 0 });
      await arrives(page, 0.9);
      const before = (await photograph(page, 'compare-before')).picture;
      const noise = await difference(page, before, (await photograph(page, 'compare-before-again')).picture);
      await page.keyboard.press('z');
      await arrives(page, 0);
      const other = await difference(page, before, (await photograph(page, 'compare-other')).picture);
      await page.keyboard.press('z');
      await arrives(page, 0.9);
      const back = await difference(page, before, (await photograph(page, 'compare-after')).picture);
      assert(other > 5 && back < noise * 1.3 + 0.05, `noise ${noise}, without rotation ${other}, back ${back}`);
      // The automatic orbit waits, then goes on by itself.
      await page.keyboard.press('o');
      await page.waitForTimeout(1500);
      await page.keyboard.press('z');
      await arrives(page, 0);
      const held = await seat(page);
      await page.waitForTimeout(1500);
      assert((await seat(page)) === held, 'the camera went on turning');
      await page.keyboard.press('z');
      await arrives(page, 0.9);
      await until(page, (h) => JSON.stringify(Object.values(window.aether.rig.current).map((v) => v.toFixed(5))) !== h, 'the camera never turns again', 20_000, held);
      assert((await page.evaluate(() => window.aether.rig.mode)) === 'observe', 'the orbit was stopped for good');
    }),

  'rotation: a finger holds the comparison, and loses it when it slides or is called away': () =>
    withApp({ width: 390, height: 780, hasTouch: true, isMobile: true, motion: 'reduced' }, async (page) => {
      await explore(page);
      await kerrDraws(page);
      await set(page, { spin: 0.9 });
      await arrives(page, 0.9);
      await page.getByRole('button', { name: 'Expérimenter' }).first().click();
      const button = page.locator('aside').getByRole('button', { name: SAY.fr.compare });
      await button.evaluate((e) => e.scrollIntoView({ block: 'center' }));
      await steady(page, 'aside');
      const box = await button.boundingBox();
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      const cdp = await page.context().newCDPSession(page);
      const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([px, py]) => ({ x: px, y: py })) });
      await touch('touchStart', [[x, y]]);
      await arrives(page, 0);
      await page.waitForTimeout(500);
      await touch('touchEnd', []);
      await arrives(page, 0.9);
      // The finger slides: the panel scrolls, and the comparison ends without being kept.
      await touch('touchStart', [[x, y]]);
      for (let i = 1; i <= 8; i++) await touch('touchMove', [[x, y - 14 * i]]);
      await until(page, () => window.aether.engine().spin === 0.9, 'a scroll keeps the comparison', 20_000);
      await touch('touchEnd', []);
      await page.waitForTimeout(300);
      assert((await page.evaluate(() => window.aether.engine().spin)) === 0.9, 'a scroll was taken for a tap');
      await touch('touchStart', [[x, y - 112]]);
      await touch('touchCancel', []);
      await arrives(page, 0.9);
      // A tap keeps it; the way back is on the scene, clear of the hole.
      await button.evaluate((e) => e.scrollIntoView({ block: 'center' }));
      await button.tap();
      await arrives(page, 0);
      const back = page.getByRole('button', { name: SAY.fr.back });
      const [notice, view] = [await back.boundingBox(), await page.evaluate(() => ({ cy: window.aether.view.cy }))];
      assert(notice.y + notice.height < view.cy - 30 && notice.height >= 36, `the way back is on the hole: ${JSON.stringify([notice, view])}`);
      await page.screenshot({ path: `${OUTPUT}compare-phone.png` });
      await back.tap();
      await arrives(page, 0.9);
    }),

  'rotation: dragged space turns as the equation says, both ways, not at rest, and leaves when asked': () =>
    withApp({ width: 1000, height: 760, motion: 'full' }, async (page) => {
      const t = SAY.fr;
      await explore(page);
      await kerrDraws(page);
      await page.keyboard.press('e');
      const panel = page.locator('aside');
      const toggle = panel.getByRole('switch', { name: t.space });
      const figure = panel.locator('figure svg[role=img][aria-label^="Schéma"]');
      assert((await figure.count()) === 0, 'the diagram is there before it is asked for');
      await set(page, { spin: 0.9 });
      await arrives(page, 0.9);
      await toggle.click();
      await figure.waitFor();
      /** Angles of the marks, in degrees, anticlockwise, with the radius of each. */
      const marks = () => figure.evaluate((svg) => [...svg.querySelectorAll('[data-mark]')].map((m) => [Number(m.dataset.mark), -Number(/rotate\((.*)\)/.exec(m.getAttribute('transform'))[1])]));
      const law = (r, a) => (2 * a * r) / ((r * r + a * a) ** 2 - a * a * (r * r - 2 * r + a * a));
      const follows = async (a) => {
        await until(page, () => { const m = document.querySelector('aside [data-mark="6"]'); return m && Math.abs(Number(/rotate\((.*)\)/.exec(m.getAttribute('transform'))?.[1])) > 8; }, 'nothing is carried', 60_000);
        const seen = await marks();
        const [, reference] = seen.find(([r]) => r === 6);
        assert(Math.sign(reference) === Math.sign(a), `dragged the wrong way for ${a}: ${reference}`);
        for (const [r, angle] of seen) assert(Math.abs(angle / reference / (law(r, a) / law(6, a)) - 1) < 0.02, `at ${r} M: ${angle} for ${reference} at 6 M`);
        return seen.length;
      };
      const circles = await follows(0.9);
      await page.screenshot({ path: `${OUTPUT}dragging-0.9.png` });
      await set(page, { spin: -0.998 });
      await arrives(page, -0.998);
      await follows(-0.998);
      await panel.getByText('Entraînés à contresens du disque.').waitFor();
      // One more circle below the static limit, when there is room for it.
      await set(page, { spin: 0.3 });
      await arrives(page, 0.3);
      assert((await marks()).length === circles - 1, 'a circle where there is no room');
      // Nothing at rest, whatever the time.
      await set(page, { spin: 0 });
      await arrives(page, 0);
      await panel.getByText('Sans rotation, rien n’est entraîné').waitFor();
      await page.waitForTimeout(800);
      assert((await marks()).every(([, angle]) => angle === 0), 'space is dragged around a hole at rest');
      // Gas circles there all the same: it is another motion.
      await panel.getByRole('switch', { name: t.gas }).click();
      const gas = () => figure.locator('[data-gas]').first().getAttribute('transform');
      const was = await gas();
      await until(page, (w) => document.querySelector('aside [data-gas]').getAttribute('transform') !== w, 'the gas does not circle', 20_000, was);
      assert((await marks()).every(([, angle]) => angle === 0), 'the gas carries the marks');
      // The pause of the scene is its own, and a comparison shows it at rest.
      await set(page, { spin: 0.9 });
      await arrives(page, 0.9);
      await follows(0.9);
      await set(page, { paused: true });
      await page.waitForTimeout(300);
      const paused = JSON.stringify(await marks());
      await page.waitForTimeout(600);
      assert(JSON.stringify(await marks()) === paused, 'it goes on while time is paused');
      await set(page, { paused: false });
      await page.keyboard.press('z');
      await arrives(page, 0);
      await panel.getByText('Sans rotation, rien n’est entraîné').waitFor();
      await page.keyboard.press('z');
      await toggle.click();
      await figure.waitFor({ state: 'detached' });
    }),

  'rotation: without motion, dragged space is one still picture, and says of when': () =>
    withApp({ width: 390, height: 780, motion: 'reduced', language: 'en' }, async (page) => {
      await explore(page);
      await kerrDraws(page);
      await set(page, { spin: 0.9, dragging: true });
      await arrives(page, 0.9);
      await page.keyboard.press('e');
      const panel = page.locator('aside');
      await panel.getByText('Reduced motion: position of the marks after').waitFor();
      await panel.getByRole('switch', { name: SAY.en.gas }).click();
      const picture = () => panel.locator('figure svg[role=img][aria-label^="Diagram"]').evaluate((e) => e.innerHTML);
      const first = await picture();
      await page.waitForTimeout(1200);
      assert((await picture()) === first, 'something moves');
      assert(/rotate\(-[1-9]/.test(first), 'the still picture shows nothing carried');
    }),

  'rotation: six questions, each with an experiment of one gesture, and everything given back': async () => {
    for (const [language, t] of Object.entries(SAY)) {
      await withApp({ width: language === 'fr' ? 1100 : 390, height: 780, language, motion: 'reduced', init: countGpu }, async (page) => {
        await explore(page);
        await kerrDraws(page);
        await set(page, { spin: -0.4, edgeFollows: false, innerRadius: 7, lensing: false, exposure: 1.4 });
        await arrives(page, -0.4);
        await page.evaluate(() => window.aether.rig.jump({ azimuth: 0.4, polar: 1.1, distance: 33 }));
        const [settings, place] = [JSON.parse(await params(page)), await seat(page)];
        await page.keyboard.press('i');
        const panel = page.locator('aside');
        await panel.getByText(t.lead).waitFor();
        const live = () => page.evaluate(() => JSON.stringify(window.gpu.live));
        const resources = await live();
        for (const id of QUESTIONS) {
          await set(page, { phenomenon: id });
          await panel.locator('[data-open=true]').getByRole('button', { name: t.start }).click();
          await until(page, () => window.aether.engine().spin === window.aether.useSingularity.getState().spin && window.aether.engine().spin !== -0.4, `${id} never shows`, 60_000);
          const now = JSON.parse(await params(page));
          assert(now.spin === (id === 'retrogradeDisk' ? -0.998 : ['frameDragging', 'progradeDisk'].includes(id) ? 0.9 : 0.998) && now.lensing && now.edgeFollows && now.phenomenon === id, `${id}: ${JSON.stringify(now)}`);
          assert((await seat(page)) !== place, `${id}: the camera stays where it was`);
          if (id === 'frameDragging') await panel.locator('figure svg [data-line]').waitFor();
          else await until(page, () => [...document.querySelectorAll('[class*=label]')].some((e) => e.textContent && getComputedStyle(e).visibility === 'visible'), `nothing is marked for ${id}`);
          // Three depths, none of them empty, and the way to the sources.
          for (const level of ['discovery', 'enthusiast', 'expert']) {
            await page.evaluate((l) => window.aether.useSettings.getState().set({ level: l }), level);
            const open = panel.locator('[data-open=true]');
            assert((await open.locator('p').count()) > 3, `${id}, ${level}: nothing to read`);
            const wide = await page.evaluate(() => { const b = document.querySelector('aside [class*=body]'); return Math.max(b.scrollWidth - b.clientWidth, document.documentElement.scrollWidth - innerWidth); });
            assert(wide <= 0, `${id}, ${level}, ${language}: overflows by ${wide} px`);
          }
          await page.evaluate(() => window.aether.useSettings.getState().set({ level: 'discovery' }));
          await steady(page, 'body');
          const faults = await faultsOf(page);
          assert(faults.length === 0, `${id}, ${language}: ${faults.join('\n')}`);
        }
        // One way back from the last of them to where one was before the first.
        await page.getByRole('button', { name: t.leave }).first().click();
        await arrives(page, -0.4);
        const back = JSON.parse(await params(page));
        assert(JSON.stringify({ ...back, phenomenon: null }) === JSON.stringify({ ...settings, phenomenon: null }), `not given back: ${JSON.stringify(back)}`);
        await until(page, (p) => JSON.stringify(Object.values(window.aether.rig.current).map((v) => v.toFixed(5))) === p, 'the camera does not come back', 30_000, place);
        assert((await page.getByRole('button', { name: t.leave }).count()) === 0, 'there is still something to give back');
        // From the Atlas, the same question leads to the same experiment; Escape ends it.
        await page.evaluate(() => window.aether.useSettings.getState().set({ level: 'discovery' }));
        await set(page, { phenomenon: 'shiftedShadow' });
        await panel.locator('[data-open=true]').getByRole('button', { name: t.start }).click();
        await arrives(page, 0.998);
        await page.keyboard.press('Escape');
        await arrives(page, -0.4);
        assert(await panel.isVisible(), 'Escape closed the panel as well');
        const after = await live();
        assert(after === resources, `left behind: ${resources} then ${after}`);
      });
    }
  },

  'rotation: what is lent is said on every screen, over nothing that matters': async () => {
    for (const [width, height, language] of [[320, 640, 'fr'], [375, 667, 'fr'], [390, 780, 'fr'], [390, 780, 'en'], [780, 360, 'fr'], [834, 1112, 'fr'], [1366, 768, 'en'], [2560, 1080, 'fr']]) {
      await withApp({ width, height, language, motion: 'reduced' }, async (page) => {
        const t = SAY[language];
        await explore(page);
        await kerrDraws(page);
        await set(page, { spin: 0.9 });
        await arrives(page, 0.9);
        for (const [what, open] of [['kept', true], ['kept', false], ['experiment', true], ['experiment', false]]) {
          const panel = page.locator('aside');
          /** Understand opens the panel, and closes it when it is already there. */
          const show = async (wanted) => {
            if ((await panel.count() > 0) === wanted) return;
            await page.keyboard.press('i');
            await panel.waitFor({ state: wanted ? 'visible' : 'detached' });
          };
          await show(what === 'experiment' || open);
          if (what === 'kept') await page.keyboard.press('z');
          else {
            await set(page, { phenomenon: 'progradeDisk' });
            await panel.locator('[data-open=true]').getByRole('button', { name: t.start }).click();
            await show(open);
          }
          const way = page.locator('[class*=notice] button');
          await way.waitFor();
          await steady(page, 'aside, [class*=notice], [class*=dock]');
          const clash = await page.evaluate(() => {
            const box = (s) => [...document.querySelectorAll(s)].filter((e) => getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0).map((e) => e.getBoundingClientRect());
            const [n] = box('[class*=notice]');
            const over = (r) => r.left < n.right && r.right > n.left && r.top < n.bottom && r.bottom > n.top;
            const out = [];
            if (n.left < 0 || n.right > innerWidth || n.top < 0) out.push(`outside: ${JSON.stringify(n)}`);
            for (const s of ['aside', 'header button', '[class*=dock] button', '[class*=placeTitle]', '[class*=ersion] button', '[class*=ersionMark]']) if (box(s).some(over)) out.push(`over ${s}`);
            // What it holds stays in it, and is not cut.
            for (const r of box('[class*=notice] button, [class*=notice] strong')) if (r.width > 1 && (r.left < n.left || r.right > n.right || r.top < n.top || r.bottom > n.bottom)) out.push(`cut: ${JSON.stringify([r, n])}`);
            if (document.documentElement.scrollWidth > innerWidth) out.push('the page overflows');
            return out;
          });
          assert(clash.length === 0, `${width} x ${height}, ${language}, ${what}, panel ${open}: ${clash.join('; ')}`);
          await page.screenshot({ path: `${OUTPUT}notice-${width}-${language}-${what}-${open}.png` });
          await way.click();
          await arrives(page, 0.9);
        }
      });
    }
  },

  'rotation: an engine without rotation offers neither a comparison nor an experiment': () =>
    withApp({ width: 900, height: 700, motion: 'reduced' }, async (page) => {
      await explore(page);
      await kerrDraws(page);
      await set(page, { spin: 0.9 });
      await arrives(page, 0.9);
      await page.keyboard.press('z');
      await arrives(page, 0);
      // The engine is lost during a comparison.
      await page.evaluate(() => window.aether.engine('schwarzschild'));
      await page.locator('[class*=notice] strong', { hasText: SAY.fr.shown }).waitFor({ state: 'detached' });
      await page.keyboard.press('e');
      const panel = page.locator('aside');
      assert((await panel.getByRole('button', { name: SAY.fr.compare }).count()) === 0, 'a comparison with nothing to compare');
      await page.keyboard.press('z');
      await set(page, { dragging: true });
      await panel.getByText('Sans rotation, rien n’est entraîné').waitFor();
      await page.keyboard.press('i');
      await set(page, { phenomenon: 'shiftedShadow' });
      await panel.locator('[data-open=true]').waitFor();
      assert((await panel.getByRole('button', { name: SAY.fr.start }).count()) === 0, 'an experiment that would show nothing');
      await page.evaluate(() => window.aether.engine(null));
      await arrives(page, 0.9);
      assert((await page.locator('[class*=notice] strong', { hasText: SAY.fr.shown }).count()) === 0, 'an old comparison came back');
    }),
};
