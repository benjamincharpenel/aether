/** Review of D.1: places whose radius, height or numbers do not go together. Run before and after the correction. */
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const [o, s, view] = await Promise.all(['physics/kerr/observer', 'physics/kerr/shadow', 'rendering/kerrView'].map((n) => server.ssrLoadModule(`/src/modules/singularity/${n}.ts`)));
await server.close();
const look = { right: 0.3, up: 0.2, forward: 0.9 };
const shown = (_, v) => (typeof v === 'number' && !Number.isFinite(v) ? String(v) : v);
const say = (name, run) => { try { console.log(`accepté  ${name} :`, JSON.stringify(run(), shown)); } catch (e) { console.log(`refusé   ${name} : ${e.name}, ${e.message}`); } };
const brief = (c) => { const e = s.shadowEdge(c, 0); return { r: c.r, above: c.height.above, bord: e.status, opening: e.opening }; };
const low = () => o.placeAbove(0.1, 0, 1);
const seen = () => o.observe('static', o.place(16, 1), 0.9);

say('1. contre-exemple 3.1, rayon remplacé', () => brief(o.observe('zamo', { ...low(), r: 1.5 }, 0)));
say('2. le même, par principalObserver', () => brief(o.principalObserver({ ...low(), r: 1.5 }, 0)));
say('3. rayon remplacé, hors de l’horizon', () => brief(o.observe('static', { ...low(), r: 30 }, 0)));
say('4. rayon modifié sur place', () => { const p = low(); p.r = 1.5; return brief(o.observe('zamo', p, 0)); });
say('5. hauteur remplacée', () => brief(o.observe('zamo', { ...low(), height: { spin: 0, above: 5, blur: 0 } }, 0)));
say('6. contre-exemple 3.2, hauteur infinie', () => o.observe('zamo', o.placeAbove(Infinity, 0, 1), 0));
say('7. rayon infini, puis non numérique', () => [Infinity, NaN].map((r) => o.observe('zamo', o.place(r, 1), 0).height.above));
say('8. rayon infini, observateur immobile', () => o.observe('static', o.place(Infinity, 1), 0.9).beta);
say('9. rayon si grand que son carré déborde', () => o.photonFrom(o.observe('zamo', o.place(1e160, 1), 0.9), look));
say('10. observateur copié, rayon remplacé, puis un photon', () => { const { lambda, eta, w } = o.photonFrom({ ...seen(), r: 1.5 }, look); return { lambda, eta, w }; });
say('11. observateur copié, spin remplacé, puis un photon', () => { const { spin, lambda, eta } = o.photonFrom({ ...seen(), spin: 0 }, look); return { spin, lambda, eta }; });
say('12. le même, pour le shader', () => view.kerrView({ ...seen(), r: 1.5 }).uFar);
say('13. inclinaison impossible, cos = 2', () => { const { lambda, eta } = o.photonFrom({ ...seen(), cosTheta: 2 }, look); return { lambda, eta }; });
say('14. vitesse impossible, beta = 1,5', () => { const { lambda, eta } = o.photonFrom({ ...seen(), beta: 1.5 }, look); return { lambda, eta }; });
say('15. direction infinie', () => o.photonFrom(seen(), { right: Infinity, up: 0, forward: 1 }).lambda);
say('16. photon aux constantes non finies, verdict', () => s.verdict({ ...o.photonFrom(seen(), look), lambda: NaN }).fate);
say('17. azimut remplacé par NaN', () => o.photonFrom({ ...seen(), phi: NaN }, look).n);
say('20. revue de RESONANCE 0 : rayon un arrondi sous l’horizon', () => brief(o.observe('zamo', { ...o.placeAbove(1e-60, 0, 1), r: 1.9999999999999998 }, 0)));
say('21. revue de RESONANCE 0 : incertitude infinie', () => { const p = o.placeAbove(0.1, 0, 1); return brief(o.observe('zamo', { ...p, height: { ...p.height, blur: Infinity } }, 0)); });
say('18. témoin : hauteur infime, r confondu avec l’horizon', () => brief(o.observe('zamo', o.placeAbove(1e-60, 0.998, 1), 0.998)));
say('19. témoin : incertitude gardée', () => { const p = o.observe('zamo', o.place(1.4358898943540674 * (1 + 1e-12), 1), 0.9); return [p, o.observe('principal', p, 0.9), o.observe('zamo', p, 0.9)].map((x) => x.height.blur); });
