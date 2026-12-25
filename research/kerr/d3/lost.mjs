/**
 * Pixels without an answer, and light left out of those that have one: every view, every treatment, one spin.
 * The same rays are then followed with a budget thirteen times larger: what they bring is what leaving them out cost.
 *   node research/kerr/d3/lost.mjs SPIN [QUALITY]      High when absent. Build research/accretion/compare.html first.
 */
import { keep, open, VIEWS } from './open.mjs';

const [spin, quality = 'high'] = process.argv.slice(2);
const { page, close } = await open();
const result = await page.evaluate(({ spin, quality, views }) => {
  const { stage, tally, FLAG } = window.compare;
  const show = (l, i) => { const y = l[3 * i] * 0.2126 + l[3 * i + 1] * 0.7152 + l[3 * i + 2] * 0.0722; return y / (1 + y); };
  const out = { counts: {}, left: {} };
  for (const [id, v] of Object.entries(views)) {
    const o = { ...v, inner: 3, spin, quality, width: 1720, height: 720, profile: 'kerr', halo: 0 };
    let told, drawn;
    for (const brightness of ['fixed', 'camera', 'aether']) {
      const look = { brightness, doubt: false };
      told = stage.report({ ...o, look });
      const { uGain, uCompression } = stage.kerr().material.uniforms;
      out.counts[`${id} ${brightness}`] = { ...tally(told), gain: uGain.value, compression: uCompression.value };
    }
    told = stage.report(o);
    stage.draw(o);
    drawn = [stage.light(), stage.screen()];
    const longer = { ...o, kerr: { uBudget: 4000 } };
    const better = stage.report(longer);
    stage.draw(longer);
    const [light, screen] = [stage.light(), stage.screen()];
    // One row for each pixel that lost something, small or not.
    const rows = [];
    for (let i = 0; i < told.length / 4; i++) if (told[4 * i + 1] > 0) rows.push({
      lost: told[4 * i + 1], unknown: (told[4 * i] & FLAG.unknown) > 0, edge: told[4 * i + 2], still: better[4 * i + 1],
      light: Math.abs(show(drawn[0], i) - show(light, i)), byte: Math.max(...[0, 1, 2].map((k) => Math.abs(drawn[1][4 * i + k] - screen[4 * i + k]))),
    });
    // Elsewhere, more budget must change nothing: every ray had its answer.
    // But for a neighbour of such a pixel, whose sky is blurred by the difference between the two.
    const elsewhere = { pixels: 0, light: 0 };
    for (let i = 0; i < told.length / 4; i++) if (told[4 * i + 1] === 0 && [0, 1, 2].some((k) => drawn[0][3 * i + k] !== light[3 * i + k])) { elsewhere.pixels++; elsewhere.light = Math.max(elsewhere.light, Math.abs(show(drawn[0], i) - show(light, i))); }
    out.left[id] = { rows, elsewhere, afterLonger: tally(better) };
  }
  return out;
}, { spin: Number(spin), quality, views: { ...VIEWS, contact: { polar: 90, distance: 2 }, pole: { polar: 0.5, distance: 6 } } });
keep(`lost-${quality}-${spin}`, result);
for (const [id, { rows, elsewhere, afterLonger }] of Object.entries(result.left)) {
  const c = result.counts[`${id} fixed`];
  const same = ['camera', 'aether'].every((b) => ['unknown', 'contradicted', 'undecided', 'smoothed', 'partly', 'mostLost'].every((k) => result.counts[`${id} ${b}`][k] === c[k]));
  console.log(spin.padEnd(6), id.padEnd(8), `unknown ${c.unknown} contradicted ${c.contradicted} partly ${c.partly} mostLost ${c.mostLost.toFixed(4)} same in 3 looks ${same} | light max ${Math.max(0, ...rows.map((r) => r.light)).toFixed(4)} byte ${Math.max(0, ...rows.map((r) => r.byte))} edge within ${Math.max(0, ...rows.map((r) => Math.abs(r.edge))).toFixed(2)} still ${rows.filter((r) => r.still > 0).length} | elsewhere ${elsewhere.pixels} by ${elsewhere.light.toFixed(4)} longer ${afterLonger.unknown}`);
}
await close();
