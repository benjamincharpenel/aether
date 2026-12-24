/** Review of C.2.1: what happens when a place built for one spin is given to an observer of another. */
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const [o, s, m] = await Promise.all(['observer', 'shadow', 'metric'].map((n) => server.ssrLoadModule(`/src/modules/singularity/physics/kerr/${n}.ts`)));
await server.close();
const look = { right: 0.3, up: 0.2, forward: -0.9 };
const say = (name, run) => { try { console.log(name, JSON.stringify(run())); } catch (e) { console.log(name, 'refusé :', e.message); } };
const edge = (c) => { const e = s.shadowEdge(c, 0); return { r: c.r, horizon: m.horizon(c.spin), status: e.status, opening: e.opening, sky: e.sky }; };
const far = () => o.observe('zamo', o.place(2 * (1 + 1e-9), 1), 0);
const near = () => o.observe('zamo', o.place(m.horizon(0.9) * (1 + 1e-12), 1), 0.9);
say('1. lieu pour 0,998, observateur à 0', () => edge(o.observe('zamo', o.placeAbove(0.1, 0.998, 1), 0)));
say('2. lieu pour 0, observateur à 0,998', () => edge(o.observe('zamo', o.placeAbove(0.1, 0, 1), 0.998)));
say('   le même r, sans hauteur', () => edge(o.observe('zamo', o.place(2.1, 1), 0.998)));
say('3. observateur à 0 repris comme lieu à 0,998', () => edge(o.observe('zamo', far(), 0.998)));
say('4. principalObserver avec un autre spin', () => edge(o.principalObserver(o.observe('zamo', o.placeAbove(0.1, 0.998, 1), 0.998), 0)));
say('5. incertitude, avant et après une conversion', () => { const p = near(); const q = o.observe('principal', p, 0.9); const z = o.observe('zamo', p, 0.9); return [p, q, z].map((x) => x.blur ?? x.height?.blur); });
say('   bord depuis l’original, puis depuis la copie', () => [near(), o.observe('zamo', near(), 0.9)].map((c) => s.shadowEdge(c, 0.9).status));
say('6. photon d’un spin, verdict d’un autre', () => { const c = o.observe('zamo', o.place(4, 1), 0.998); const p = o.photonFrom(c, look); return [s.verdict(p, 0.998).fate, s.verdict(p, 0).fate, s.verdict(p, -0.998).fate]; });
