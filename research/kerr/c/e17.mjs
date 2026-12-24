/** Gap E-17, with the code of the application as it is today against the new model. Writes results/e17.json. */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (path) => server.ssrLoadModule(path === 'newton' ? '/tests/unit/newtonianDisk.ts' : `/src/${path}.ts`);
const [today, { thinDisk, hottestRing }, { ISCO_EFFICIENCY }, { fluxShape, brightestRing }] = await Promise.all(['newton', 'core/physics/accretion/disk', 'newton', 'core/physics/accretion/pageThorne'].map(load));
await server.close();
const settings = { mass: 4.3e6, spin: 0, eddington: 0.1 };
const rows = [3, 3.5, 4, 4.5, 5, 6, 9].map((rs) => {
  const disk = thinDisk({ ...settings, inner: 2 * rs });
  const ring = hottestRing(disk);
  const shown = today.diskPeakTemperature(settings.mass, settings.eddington, rs);
  // The same Newtonian profile, fed first with the right accretion rate, then with the power it really radiates.
  const rate = shown * (ISCO_EFFICIENCY / disk.efficiency) ** 0.25;
  const newton = 1 / (4 * rs);
  const power = shown * (ISCO_EFFICIENCY / newton) ** 0.25;
  return {
    inner: rs, shown, relativistic: ring.temperature, peakToday: today.PEAK_RADIUS * rs, peak: ring.r / 2, efficiency: disk.efficiency, efficiencyToday: ISCO_EFFICIENCY, efficiencyOfNewton: newton,
    ratio: { shown: shown / ring.temperature, sameRate: rate / ring.temperature, samePower: power / ring.temperature },
    // shown / relativistic = profile x accretion rate
    causes: { profile: rate / ring.temperature, accretionRate: (disk.efficiency / ISCO_EFFICIENCY) ** 0.25 },
  };
});
// Where the error changes sign.
let [lo, hi] = [4, 5];
const gap = (rs) => today.diskPeakTemperature(settings.mass, settings.eddington, rs) / hottestRing(thinDisk({ ...settings, inner: 2 * rs })).temperature - 1;
for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (gap(mid) > 0) lo = mid; else hi = mid; }
// The light of the image: same greatest temperature on screen, profile changed (brightness goes as the flux).
const image = [3, 6].map((rs) => ({ inner: rs, rows: [1.03, 1.1, 1.2, 1.36, 1.6, 2, 3, 5].map((k) => ({ r: rs * k, newOverOld: fluxShape(2 * rs * k, 2 * rs, 0) / brightestRing(2 * rs, 0).shape / today.temperatureProfile(rs * k, rs) ** 4 })) }));
const out = { settings, historical: { sameRate3: 0.230002, samePower3: 0.119523, shown9: -0.165971 }, rows, signChange: lo, image };
writeFileSync(new URL('results/e17.json', import.meta.url), JSON.stringify(out, null, 1));
console.table(rows.map((r) => ({ bord: r.inner, 'affichée K': Math.round(r.shown), 'relativiste K': Math.round(r.relativistic), affiché: r.ratio.shown.toFixed(6), débit: r.ratio.sameRate.toFixed(6), puissance: r.ratio.samePower.toFixed(6), 'cause débit': r.causes.accretionRate.toFixed(4), pic: r.peak.toFixed(4) })));
console.log('signe', lo, JSON.stringify(image));
