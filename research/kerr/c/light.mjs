/**
 * Where the light of the disk goes: swallowed by the hole, back on the disk, or away. Every ray is followed with
 * rays.ts. A photon sent by the gas with (E, p_r, p_theta, p_phi) has the path, mirrored in phi, of one received
 * with (E, -p_r, -p_theta, p_phi): the metric does not change under (t, phi) -> (-t, -phi).
 *
 * Energies at infinity, each ring weighted by its flux. Two laws of emission: even in every direction, and
 * 1 + 2 cos (Thorne 1974, 5a and 5b). "swallowed" is counted as Thorne does, the disk being transparent.
 * Writes results/light.json.
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (path) => server.ssrLoadModule(`/src/${path}.ts`);
const [{ fluxShape, brightestRing }, { lastStableOrbit, orbitalEnergy, orbitalRate, bindingEfficiency }, { metricFunctions }, { photonFrom, energyFarAway }, { trace }] = await Promise.all(['core/physics/accretion/pageThorne', 'core/physics/kerrOrbits', ...['metric', 'observer', 'rays'].map((f) => `modules/singularity/physics/kerr/${f}`)].map(load));
await server.close();

const GAUSS = [[0.0765265211334973, 0.152753387130726], [0.227785851141645, 0.149172986472604], [0.37370608871542, 0.142096109318382], [0.510867001950827, 0.131688638449177], [0.636053680726515, 0.118194531961518], [0.746331906460151, 0.10193011981724], [0.839116971822219, 0.0832767415767048], [0.912234428251326, 0.0626720483341091], [0.963971927277914, 0.0406014298003869], [0.993128599185095, 0.0176140071391521]].flatMap(([x, w]) => [[(1 - x) / 2, w / 2], [(1 + x) / 2, w / 2]]);
const [UP, AROUND] = [44, 88];

function ring(r, inner, a) {
  const { sigma, delta, bigA, omega } = metricFunctions(r, 0, a);
  const beta = ((orbitalRate(r, a) - omega) * bigA) / (sigma * Math.sqrt(delta));
  const gas = { r, cosTheta: 0, sinTheta: 1, phi: 0, frame: 'zamo', spin: a, beta };
  const sums = { even: { all: 0, swallowed: 0, back: 0, first: 0, away: 0, gap: 0 }, limb: { all: 0, swallowed: 0, back: 0, first: 0, away: 0, gap: 0 } };
  for (let i = 0; i < UP; i++) for (let j = 0; j < AROUND; j++) {
    const mu = Math.sqrt((i + 0.5) / UP); // cos to the normal, drawn as the energy of an even emitter
    const angle = ((j + 0.5) / AROUND) * 2 * Math.PI;
    const look = { up: mu, forward: Math.sqrt(1 - mu * mu) * Math.cos(angle), right: Math.sqrt(1 - mu * mu) * Math.sin(angle) };
    const energy = energyFarAway(gas, look);
    let [falls, back, gap] = [true, false, false];
    if (energy > 0) {
      const t = trace(photonFrom(gas, look), a, { step: 0.1, maxSteps: 3000 });
      if (t.fate === 'unresolved') throw new Error('unresolved');
      falls = t.fate === 'captured';
      // Li et al. (2005): what comes back inside the inner edge is lost with the falling gas, not sent on.
      const hit = t.crossings[0];
      back = t.crossings.some((c) => c.r >= inner);
      gap = hit !== undefined && hit.r < inner;
    }
    for (const [law, w] of [['even', 1], ['limb', 1 + 2 * mu]]) {
      const s = sums[law];
      s.all += w * energy;
      if (falls) s.swallowed += w * energy;
      if (gap && !falls) s.gap += w * energy;
      if (back) s.back += w * energy;
      else if (falls) s.first += w * energy;
      else s.away += w * energy;
    }
  }
  return sums;
}
const out = [];
for (const [a, k] of [[-0.998, 1], [-0.5, 1], [0, 1], [0.5, 1], [0.9, 1], [0.9978, 1], [0.998, 1], [0.9982, 1], [0.9999, 1], [0, 2], [0.998, 3]]) {
  const inner = lastStableOrbit(a) * k;
  const total = { even: { all: 0, swallowed: 0, back: 0, first: 0, away: 0, gap: 0 }, limb: { all: 0, swallowed: 0, back: 0, first: 0, away: 0, gap: 0 } };
  let power = 0;
  for (const [s, w] of GAUSS) { // r = r_in / s^2 maps the whole disk to 0 < s < 1
    const r = inner / (s * s);
    const share = 4 * Math.PI * r * fluxShape(r, inner, a) * orbitalEnergy(r, a) * ((2 * inner) / s ** 3) * w;
    power += share;
    const here = ring(r, inner, a);
    for (const law of ['even', 'limb']) for (const key of Object.keys(total[law])) total[law][key] += (share * here[law][key]) / here[law].all;
  }
  const row = { spin: a, inner, binding: bindingEfficiency(inner, a), fromFlux: power };
  for (const law of ['even', 'limb']) row[law] = { afterCapture: power - total[law].swallowed, swallowed: total[law].swallowed / power, backOnDisk: total[law].back / power, swallowedAtOnce: total[law].first / power, awayAtOnce: total[law].away / power, awayThroughTheGap: total[law].gap / power };
  // The ring that shines most, alone: the figure of 30 % given by Thorne is for the inner regions.
  const bright = ring(brightestRing(inner, a).r, inner, a).even;
  row.brightestRing = { r: brightestRing(inner, a).r, backOnDisk: bright.back / bright.all, swallowedAtOnce: bright.first / bright.all };
  out.push(row);
  console.log(a, k, inner.toFixed(3), 'liaison', row.binding.toFixed(5), 'flux', power.toFixed(5), '| égal', Object.values(row.even).map((x) => x.toFixed(4)).join(' '), '| limbe', Object.values(row.limb).map((x) => x.toFixed(4)).join(' '), '| anneau', row.brightestRing.backOnDisk.toFixed(3));
}
writeFileSync(new URL('results/light.json', import.meta.url), JSON.stringify({ raysPerRing: UP * AROUND, rings: GAUSS.length, thorne1974: { 0: [0.0572, 0.057], 0.9978: [0.318, 0.302], 0.9982: [0.324, 0.308] }, li2005: { 0: { returns: 0.017, captured: 0.0066, escapes: 0.976 }, 0.9999: { returns: 0.27, captured: 0.04, escapes: 0.69 } }, rows: out }, null, 1));
