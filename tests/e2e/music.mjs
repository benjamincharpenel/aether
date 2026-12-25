/**
 * The playlist with the REAL compositions, decoded by a real browser, from the private build. What is measured is
 * what leaves the application. Whether it is beautiful, no test can say.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { assert, explore, landed, listen, PRIVATE_BASE as base, until, withApp } from './harness.mjs';

const player = (page) => page.evaluate(() => window.heard.media.filter((m) => m.src && !m.paused).map((m) => ({ name: /assets\/(\w+)/.exec(m.currentSrc)?.[1], at: m.currentTime, rate: m.playbackRate })));
const only = (page, name, message) => until(page, (n) => window.heard.playing().join() === n, message ?? `${name} does not play alone`, 40_000, name);
const jump = (page, name, left) => page.evaluate(([n, l]) => { const m = window.heard.media.find((x) => x.currentSrc.includes(n) && x.src); m.currentTime = m.duration - l; }, [name, left]);
const files = (page) => {
  const asked = [];
  page.on('request', (r) => /\.(m4a|webm|mp3)/.test(r.url()) && !/signs|(open|close|select|confirm|on|off|enter|leave)-/.test(r.url()) && asked.push(/assets\/([\w]+(?:-[a-z]+)?)/.exec(r.url())[1]));
  return asked;
};
const card = (page) => page.getByRole('group', { name: /^(Son|Sound)$/ });
const openCard = async (page) => { await page.getByRole('button', { name: /^(Son|Sound)$/ }).click(); await card(page).waitFor(); };
/** Level and peak of what is heard, every 50 ms for some seconds. */
const follow = (page, seconds) =>
  page.evaluate((s) => new Promise((done) => {
    const found = [];
    const start = performance.now();
    const look = () => {
      found.push({ t: (performance.now() - start) / 1000, level: window.heard.level(), peak: window.heard.peak(), playing: window.heard.playing().length });
      if (performance.now() - start < s * 1000) setTimeout(look, 50);
      else done(found);
    };
    look();
  }), seconds);

export const musicScenarios = {
  'music: entering plays AETHER from its start, slowly, alone, and only then': () =>
    withApp({ base, width: 900, height: 640, init: listen, locale: 'fr-FR' }, async (page) => {
      const asked = files(page);
      await page.getByText('En entrant, vous activez la musique et les sons.').waitFor();
      await page.mouse.move(300, 300);
      await page.waitForTimeout(500);
      assert((await page.evaluate(() => [window.heard.contexts.length, window.heard.media.length].join())) === '0,0' && asked.length === 0, 'sound before the visitor enters');
      await page.getByRole('button', { name: 'Commencer l’exploration' }).click();
      await only(page, 'AETHER');
      const first = await page.evaluate(() => window.heard.peak());
      assert(first < 0.05, `it starts at ${first}: that is no fade`);
      assert((await player(page))[0].at < 3, 'AETHER does not start from its beginning');
      await until(page, () => window.heard.level() > -45, 'the music never comes');
      await landed(page);
      // The next piece, the ambience and the first music of AETHER are left where they are.
      assert(new Set(asked).size === 1 && asked[0] === 'AETHER', `downloaded: ${[...new Set(asked)]}`);
      await openCard(page);
      await card(page).getByText('AETHER', { exact: true }).waitFor();
      await card(page).getByText('Généré avec Suno').waitFor();

      // Silence is remembered, and so is the volume.
      await card(page).getByRole('slider', { name: 'Musique' }).press('End');
      await card(page).getByRole('switch', { name: 'Son' }).click();
      await until(page, () => window.heard.playing().length === 0, 'silence is not obeyed');
      assert(await card(page).getByRole('button', { name: 'Morceau suivant' }).isDisabled(), 'pieces can be changed in silence');
      await page.reload();
      await page.getByText('En silence, comme la dernière fois.').waitFor();
      await page.getByRole('button', { name: 'Commencer l’exploration' }).click();
      await landed(page);
      assert((await page.evaluate(() => window.heard.contexts.length)) === 0, 'the silence is forgotten');
      await openCard(page);
      assert((await card(page).getByRole('slider', { name: 'Musique' }).getAttribute('aria-valuetext')) === '100', 'the volume is forgotten');
      await page.reload();
      await page.getByRole('button', { name: 'Entrer avec le son' }).click();
      await only(page, 'AETHER');
    }),

  'music: AETHER passes to GENESIS and GENESIS to AETHER, without a hole, a clash or a leftover': () =>
    withApp({ base, width: 480, height: 300, init: listen }, async (page) => {
      const asked = files(page);
      await explore(page);
      // The worst case for the peaks: everything at its highest.
      await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('aether.settings')); localStorage.setItem('aether.settings', JSON.stringify({ ...s, state: { ...s.state, volume: 1, music: 1 } })); });
      await page.reload();
      await page.locator('main [aria-describedby]').waitFor();
      await explore(page);
      await page.keyboard.press('s');
      await only(page, 'AETHER');
      await page.waitForTimeout(3000);
      const report = [];
      for (const [from, to, overlap] of [['AETHER', 'GENESIS', 10], ['GENESIS', 'AETHER', 8]]) {
        assert(!asked.includes(to) || to === 'AETHER', `${to} is downloaded too early`);
        await jump(page, from, overlap + 40);
        await until(page, (n) => window.heard.media.some((m) => m.src.includes(n) && m.paused && m.readyState >= 3), `${to} is not made ready in advance`, 40_000, to);
        await jump(page, from, overlap + 2);
        const heard = await follow(page, overlap + 6);
        const settled = heard.filter((h) => h.t > 1);
        const lowest = Math.min(...settled.map((h) => h.level));
        const peak = Math.max(...settled.map((h) => h.peak));
        report.push(`${from} > ${to}: lowest ${lowest.toFixed(1)} dB, peak ${peak.toFixed(2)}`);
        assert(heard.some((h) => h.playing === 2), `${from} and ${to} never cross`);
        assert(lowest > -32, `a hole: ${report.at(-1)}`);
        assert(peak < 0.98, `it saturates: ${report.at(-1)}`);
        await only(page, to);
        const left = await page.evaluate(() => window.heard.media.filter((m) => m.src).length);
        assert(left === 1, `${left} players still hold a file`);
      }
      console.log(`        ${report.join('\n        ')}`);
      assert((await page.evaluate(() => window.heard.media.filter((m) => m.currentSrc).length)) <= 2 && (await page.evaluate(() => window.heard.contexts.length)) === 1, 'players pile up');
      assert(!asked.some((a) => a.startsWith('horizon')), 'the ambience is downloaded under the music');
    }),

  'music: the card pauses, chooses and sets the volume, and never touches the scene': () =>
    withApp({ base, width: 1000, height: 640, init: listen }, async (page) => {
      await explore(page);
      const scene = () => page.evaluate(() => JSON.stringify(window.aether.useSingularity.getState()));
      const before = await scene();
      await page.keyboard.press('s');
      await only(page, 'AETHER');
      await openCard(page);
      const [pause, resume, next, previous] = ['Mettre la musique en pause', 'Reprendre la musique', 'Morceau suivant', 'Morceau précédent'].map((name) => card(page).getByRole('button', { name }));
      await page.waitForTimeout(1500);
      await pause.click();
      await until(page, () => !window.heard.playing().includes('AETHER') && window.heard.playing().includes('horizon-air'), 'a pause does not leave room for the ambience');
      const stopped = await page.evaluate(() => window.heard.media.find((m) => m.src.includes('AETHER')).currentTime);
      await resume.click();
      await until(page, () => window.heard.playing().includes('AETHER'), 'the music does not come back');
      const back = (await player(page)).find((m) => m.name === 'AETHER').at;
      assert(back >= stopped && back < stopped + 3, `paused at ${stopped}, back at ${back}`);
      await until(page, () => window.heard.playing().join() === 'AETHER', 'the ambience stays under the music');

      await next.click();
      await card(page).getByText('GENESIS', { exact: true }).waitFor();
      await only(page, 'GENESIS');
      assert((await player(page))[0].at < 3, 'GENESIS does not start from its beginning');
      // Fourteen clicks in a hurry: an even number away, one piece at most at any moment.
      let most = 0;
      for (let i = 0; i < 14; i++) { await (i % 3 ? next : previous).click(); most = Math.max(most, (await player(page)).length); }
      assert(most <= 1, `${most} pieces at once`);
      await only(page, 'GENESIS');
      // Choosing a piece during a pause is asking to hear it.
      await pause.click();
      await previous.click();
      await until(page, () => window.heard.playing().includes('AETHER'), 'the piece chosen during a pause stays silent');
      await pause.waitFor();

      await page.waitForTimeout(4000);
      const loud = await page.evaluate(() => window.heard.level());
      await card(page).getByRole('slider', { name: 'Musique' }).press('Home');
      await until(page, () => !window.heard.playing().includes('AETHER'), 'music at zero still plays');
      await card(page).getByRole('slider', { name: 'Musique' }).press('End');
      await until(page, () => window.heard.playing().includes('AETHER'), 'music does not come back from zero');
      assert(loud > -45, `the music is at ${loud} dB`);
      assert((await scene()) === before, 'the music changes the simulation');
      // And the other way round.
      await page.keyboard.press('Escape');
      assert((await card(page).count()) === 0, 'Escape does not close the card');
      await page.evaluate(() => document.activeElement.blur());
      await page.keyboard.press(' ');
      assert((await page.evaluate(() => window.aether.useSingularity.getState().paused)) === true, 'the simulation does not pause');
      await page.waitForTimeout(700);
      assert((await player(page)).some((m) => m.name === 'AETHER' && m.rate === 1), 'pausing the simulation pauses the music');
    }),

  'music: one piece, uninterrupted, through every mode, language, quality and full screen': () =>
    withApp({ base, width: 1000, height: 640, init: listen, motion: 'reduced' }, async (page) => {
      await explore(page);
      const asked = files(page);
      await page.keyboard.press('s');
      await only(page, 'AETHER');
      await page.evaluate(() => {
        // Whatever stops, restarts or leaps, however briefly, is written down.
        const media = window.heard.media.find((m) => m.src.includes('AETHER'));
        window.breaks = [];
        for (const e of ['pause', 'seeking', 'emptied', 'ratechange', 'ended']) media.addEventListener(e, () => window.breaks.push(e));
      });
      const requests = asked.length;
      const start = (await player(page))[0].at;
      const press = async (...keys) => { for (const k of keys) { await page.keyboard.press(k); await page.waitForTimeout(250); } };
      await press('ArrowLeft', '+', 'g', 'Escape', 'i', 'e', 'a', 'Escape', 'k', 'Escape', 'c');
      const pace = page.getByRole('slider', { name: 'Vitesse' });
      await pace.press('End');
      // Rotation, disk and light: the same black hole for the ear.
      await press('Escape', 'e');
      const panel = page.locator('aside');
      await until(page, () => window.aether.engine().drawing === 'kerr', 'the engine with rotation never draws', 90_000);
      for (const name of ['Rotation remarquable suivante', 'Rotation remarquable suivante', 'Revenir à zéro', 'Rotation remarquable précédente']) { await panel.getByRole('button', { name }).click(); await page.waitForTimeout(400); }
      await panel.getByRole('switch', { name: /Suivre la dernière orbite stable/ }).click();
      // A comparison held, one kept, dragged space, an experiment there and back.
      const other = panel.getByRole('button', { name: 'Voir sans rotation' });
      await other.hover();
      await page.mouse.down();
      await page.waitForTimeout(700);
      await page.mouse.up();
      await other.click();
      await press('z', 'z', 'z');
      await panel.getByRole('switch', { name: /^Espace entraîné/ }).click();
      await press('i');
      await page.evaluate(() => window.aether.useSingularity.getState().set({ phenomenon: 'retrogradeDisk' }));
      await panel.getByRole('button', { name: 'Faire l’expérience' }).click();
      await page.waitForTimeout(500);
      await panel.getByRole('button', { name: 'Retrouver mes réglages' }).click();
      await press('e');
      for (const name of ['Photographique', 'Scientifique', 'AETHER']) await panel.getByRole('radio', { name, exact: true }).click();
      await press('Escape', 'h', 'h', 'f');
      await page.waitForTimeout(500);
      await press('f');
      await page.getByRole('button', { name: /^FR EN/ }).click();
      await page.getByRole('button', { name: 'Settings' }).click();
      await page.getByRole('dialog').getByRole('radio', { name: 'Medium' }).click();
      await page.waitForTimeout(1500);
      await press('Escape');
      const now = await player(page);
      assert(now.length === 1 && now[0].name === 'AETHER' && now[0].at > start + 3 && now[0].rate === 1, `after the journey: ${JSON.stringify(now)}`);
      const breaks = await page.evaluate(() => window.breaks);
      assert(breaks.length === 0, `the music was interrupted: ${breaks}`);
      assert(asked.length === requests, 'the music was asked for again');
    }),

  'music: a missing file, a damaged one, then none at all: the visit goes on': async () => {
    const tolerate = [/Failed to load resource/];
    for (const answer of [{ status: 404, body: '' }, { status: 200, contentType: 'audio/mp4', body: Buffer.alloc(20_000, 7) }]) {
      await withApp({ base, width: 640, height: 400, init: listen, tolerate }, async (page) => {
        await page.route(/AETHER-/, (route) => route.fulfill(answer));
        await explore(page);
        await page.keyboard.press('s');
        await only(page, 'GENESIS', 'the next piece does not take over');
        await openCard(page);
        await card(page).getByText('GENESIS', { exact: true }).waitFor();
        await card(page).getByText('Un son n’a pas pu être chargé').waitFor();
      });
    }
    await withApp({ base, width: 640, height: 400, init: listen, tolerate }, async (page) => {
      await page.route(/(AETHER|GENESIS)-/, (route) => route.abort());
      await explore(page);
      await page.keyboard.press('s');
      await only(page, 'horizon-air,horizon-depth', 'nothing takes the place of the music');
      await openCard(page);
      await card(page).getByText('Aucun morceau dans cette version.').waitFor();
      // The network comes back: turning the sound on again is enough.
      await page.unroute(/(AETHER|GENESIS)-/);
      await page.keyboard.press('s');
      await until(page, () => window.heard.playing().length === 0, 'silence is not obeyed');
      await page.keyboard.press('s');
      await until(page, () => window.heard.playing().includes('AETHER'), 'the music is lost for the whole visit');
    });
  },

  'music: a hidden page, and a sound suspended by the system, come back where they were': () =>
    withApp({ base, width: 480, height: 300, init: listen }, async (page) => {
      await explore(page);
      const show = (state) => page.evaluate((s) => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => s }); document.dispatchEvent(new Event('visibilitychange')); }, state);
      const time = () => page.evaluate(() => window.heard.media.find((m) => m.src.includes('AETHER')).currentTime);
      await page.keyboard.press('s');
      await only(page, 'AETHER');
      await page.waitForTimeout(1500);
      await show('hidden');
      await until(page, () => window.heard.playing().length === 0 && window.heard.contexts[0].state === 'suspended', 'a hidden page keeps playing');
      const stopped = await time();
      await page.waitForTimeout(1500);
      assert((await time()) === stopped, 'time passes behind a hidden page');
      await show('visible');
      await only(page, 'AETHER');
      assert((await time()) - stopped < 2, 'the piece does not resume where it was');
      await page.evaluate(() => window.heard.contexts[0].suspend());
      await page.keyboard.press('ArrowLeft');
      await until(page, () => window.heard.contexts[0].state === 'running', 'the sound stays suspended');
      await page.waitForTimeout(1500);
      assert((await page.evaluate(() => [window.heard.contexts.length, window.heard.playing().length].join())) === '1,1', 'something doubled');
    }),

  'music: the card fits every screen, answers to keys and touch, and has no accessibility fault': async () => {
    const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
    for (const [width, height, hasTouch, language] of [[320, 568, true, 'fr'], [390, 844, true, 'en'], [740, 360, true, 'fr'], [1280, 800, false, 'en']]) {
      await withApp({ base, width, height, hasTouch, language, motion: 'reduced' }, async (page) => {
        await explore(page);
        const name = language === 'fr' ? 'Son' : 'Sound';
        const button = page.getByRole('button', { name, exact: true });
        if (hasTouch) await button.tap();
        else { await button.focus(); await page.keyboard.press('Enter'); }
        await card(page).waitFor();
        await page.waitForTimeout(400);
        const out = await card(page).evaluate((c) => [c, ...c.querySelectorAll('button, input, p')].filter((e) => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || (e === c && (r.top < 0 || r.bottom > innerHeight)); }).map((e) => e.textContent));
        assert(out.length === 0, `${width} x ${height}, out of the screen: ${out}`);
        const small = await card(page).evaluate((c) => [...c.querySelectorAll('button')].map((b) => b.getBoundingClientRect()).filter((r) => Math.min(r.width, r.height) < 24).length);
        assert(small === 0, `${small} buttons too small to touch`);
        const covered = await card(page).evaluate((c) => [...c.querySelectorAll('button, input')].filter((e) => { const r = e.getBoundingClientRect(); const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.bottom < c.getBoundingClientRect().bottom && !(e === top || e.contains(top)); }).length);
        assert(covered === 0, `${covered} controls under something else`);
        await page.evaluate(axe);
        const faults = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`));
        assert(faults.length === 0, `${width} x ${height}: ${faults.join('\n')}`);
        await button.focus();
        await page.keyboard.press('Tab');
        assert((await page.evaluate(() => document.activeElement.getAttribute('role'))) === 'switch', 'the keyboard does not enter the card');
        await page.keyboard.press('Space');
        await card(page).getByRole('switch', { checked: true }).waitFor();
        await page.keyboard.press('Escape');
        assert((await card(page).count()) === 0 && (await button.evaluate((b) => b === document.activeElement)), 'Escape does not give the focus back');
      });
    }
  },
};
