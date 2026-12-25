/** E-24: places, observers, lines of sight and photons altered by hand, with values JavaScript would convert without a word.
 *  Before and after: results/loose-before.txt (commit e3374a7) and loose-after.txt. Run from the root of the repository. */
import { createServer } from 'vite';
const server = await createServer({ root: process.cwd(), server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const [o, s] = await Promise.all(['physics/kerr/observer', 'physics/kerr/shadow'].map((n) => server.ssrLoadModule(`/src/modules/singularity/${n}.ts`)));
await server.close();
const p = o.placeAbove(0.1, 0, 1), q = o.place(16, 1), look = { right: 0.3, up: 0.2, forward: 0.9 };
const say = (n, f) => { try { f(); console.log('ACCEPTÉ', n); } catch (e) { console.log('refusé ', n, '·', e.name, e.message.slice(0, 80)); } };
const odd = { null: null, 'texte': (x) => String(x), 'tableau': (x) => [x], 'objet Number': (x) => new Number(x), 'true': true, '[]': [], undefined: undefined };
const put = (k, x) => (typeof k === 'function' ? k(x) : k);
for (const [n, k] of Object.entries(odd)) {
  for (const f of ['above', 'blur']) say(`height.${f} ${n}`, () => o.observe('zamo', { ...p, height: { ...p.height, [f]: put(k, p.height[f]) } }, 0));
  for (const f of ['r', 'cosTheta', 'sinTheta', 'phi']) for (const [w, b] of [['hauteur', p], ['rayon', q]]) say(`${f} ${n} (lieu par ${w})`, () => o.observe('zamo', { ...b, [f]: put(k, b[f]) }, 0));
  const seen = o.observe('static', q, 0.9);
  say(`beta ${n}`, () => o.photonFrom({ ...seen, beta: put(k, seen.beta) }, look));
  for (const f of ['right', 'forward']) say(`look.${f} ${n}`, () => o.photonFrom(seen, { ...look, [f]: put(k, look[f]) }));
  const ph = o.photonFrom(seen, look);
  for (const f of ['lambda', 'loss']) say(`photon.${f} ${n}, verdict`, () => s.verdict({ ...ph, [f]: put(k, ph[f]) }));
  say(`height ${n}`, () => o.observe('zamo', { ...q, height: put(k, null) }, 0));
}
say('sinTheta négatif (hauteur)', () => o.observe('zamo', { ...p, sinTheta: -p.sinTheta }, 0));
say('sinTheta négatif (rayon)', () => o.observe('zamo', { ...q, sinTheta: -q.sinTheta }, 0));
say('cosTheta 2 (rayon)', () => o.observe('zamo', { ...q, cosTheta: 2 }, 0));
say('beta d’un autre référentiel', () => o.photonFrom({ ...o.observe('zamo', q, 0.9), beta: 0.5 }, look));
say('référentiel inconnu', () => o.observe('foo', q, 0.9));
say('référentiel renommé', () => o.photonFrom({ ...o.observe('zamo', q, 0.9), frame: 'static' }, look));
say('spin en texte', () => o.observe('zamo', q, '0.9'));
say('hauteur sous la limite vérifiée', () => o.observe('zamo', { ...o.placeAbove(1e-60, 0, 1), height: { spin: 0, above: 1e-100, blur: 0 } }, 0));
say('incertitude négative', () => o.observe('zamo', { ...p, height: { ...p.height, blur: -1 } }, 0));
say('spin de la hauteur -0 / 0', () => o.observe('zamo', { ...p, height: { ...p.height, spin: -0 } }, 0));
say('TÉMOIN hauteur infime', () => o.observe('zamo', o.placeAbove(1e-79, 0.998, 1), 0.998));
say('TÉMOIN pôles', () => { for (const t of [0, Math.PI]) o.observe('static', o.place(16, t), 0.9); });
