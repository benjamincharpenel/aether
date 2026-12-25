/**
 * E-27: pixels without an answer, counted by their colour (the way of phase D.2) and by the report of the engine, at
 * several gains. The budget is cut to make such pixels appear: the engine as it is leaves almost none.
 *   node research/kerr/d3/counter.mjs [PAGE]    PAGE: compare.html built from another commit, that of D.2 for "before"
 */
import { keep, open, VIEWS } from './open.mjs';

const [file] = process.argv.slice(2);
const { page, close } = await open(file && new URL(file, 'file:///').href);
const result = await page.evaluate((v) => {
  const { stage, tally } = window.compare;
  const out = {};
  for (const [name, budget] of [['court', 25], ['normal', 300]]) for (const gain of [0.25, 0.5, 1, 1.0001, 2, 5.5, 16]) {
    const o = { ...v, inner: 3, spin: 0.9, quality: 'high', width: 688, height: 288, profile: 'kerr', kerr: { uBudget: budget, uGain: gain } };
    stage.draw(o);
    const l = stage.light();
    let colour = 0;
    for (let i = 0; i < l.length; i += 3) if (l[i] === 4 && l[i + 1] === 0 && l[i + 2] === 4) colour++;
    out[`${name}, gain ${gain}`] = { colour, ...(stage.report && { report: tally(stage.report(o)).unknown }), pixels: l.length / 3 };
  }
  return out;
}, VIEWS.face);
keep(file ? 'counter-before' : 'counter-after', result);
for (const [k, r] of Object.entries(result)) console.log(k.padEnd(20), 'by colour', String(r.colour).padStart(6), ' by report', String(r.report ?? '-').padStart(6), ' of', r.pixels);
await close();
