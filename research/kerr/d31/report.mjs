/**
 * Every number of docs/singularity-ii/KERR_D31.md that comes from a measurement, written from the raw results between two
 * marks of the document. No figure is copied by hand: that is how phase D.3 said more than its data (E-28).
 *   node research/kerr/d31/report.mjs            writes them
 *   node research/kerr/d31/report.mjs --check    fails when the document and the results differ
 */
import { readFileSync, writeFileSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const doc = new URL('../../../docs/singularity-ii/KERR_D31.md', here);
const load = (f) => JSON.parse(readFileSync(new URL(f, here), 'utf8'));
const fr = (v, n = 2) => v.toFixed(n).replace('.', ',').replace('-', '−');
const pc = (v, n = 2) => fr(100 * v, n);
const signed = (v, n = 2) => (v > 0 ? '+' : '') + pc(v, n);
const table = (head, rows) => [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');

const FILMS = { 'approche-0': 'Avance, repos', 'approche-0.9': 'Avance, 0,9', 'approche-0.998': 'Avance, 0,998', 'approche--0.998': 'Avance, −0,998', 'tour-0': 'Tour, repos', 'tour-0.9': 'Tour, 0,9', 'tour-0.998': 'Tour, 0,998', 'tour--0.998': 'Tour, −0,998', 'rotation-0-0.9': 'Rotation de 0 à 0,9', 'par-zero': 'Rotation de −0,15 à 0,15', 'extreme+': 'Rotation de 0,9 à 0,998', 'extreme-': 'Rotation de −0,9 à −0,998' };
const films = Object.entries(FILMS).map(([id, name]) => {
  const [old, now] = [load(`../d3/results/flicker-${id}.json`), load(`results/flicker-${id}.json`)];
  const p99 = (s) => now.series[s][60].reversal.p99;
  const REF = 'mean of 256';
  return {
    id, name, now: now.series, piece: now.piece,
    before: { engine: old.engine[60].reversal.p99, reference: old.mean[60].reversal.p99, gap: old.engine[60].reversal.p99 - old.mean[60].reversal.p99 },
    one: p99('one ray'), engine: p99('engine'), reference: p99(REF), gap: p99('engine') - p99(REF),
    grid: Math.max(...['mean of 64', 'mean of 64, elsewhere'].map((s) => Math.abs(p99(s) - p99(REF)))), late: p99('mean of 64, late') - p99('mean of 64'),
    against: now.series.engine[60].against, single: now.series['one ray'][60].against,
  };
});
const finer = Object.fromEntries(['approche-0', 'rotation-0-0.9', 'par-zero', 'extreme-'].map((id) => [id, load(`results/finer-${id}.json`).series]));
const SPINS = { 0: 'Repos', 0.5: '0,5', 0.9: '0,9', 0.998: '0,998', '-0.9': '−0,9', '-0.998': '−0,998' };
const VIEWS = { face: 'de face', pres: 'de près', tranche: 'tranche' };
const cases = [...['0', '0.5', '0.9', '0.998', '-0.9', '-0.998'].flatMap((s) => Object.keys(VIEWS).map((v) => [s, v])), ['0.998', 'contact'], ['-0.998', 'contact']].map(([s, v]) => {
  const d = load(`results/converge-${v}-${s}.json`), e = (g, k) => d[g][k].edge.rms;
  return {
    name: `${SPINS[s]}, ${VIEWS[v] ?? 'au contact, 2 r_s'}`, d, view: v,
    g256: e('grid', '256 against 4096'), g1024: e('grid', '1024 against 4096'), left: e('left', 'grid of 4096, from its four quarters'),
    step: e('step', '0.1 against 0.025'), half: e('step', '0.05 against 0.025'), engine: e('engine', 'against the best'), max: d.engine['against the best'].edge.max, single: e('single', 'against the best'),
  };
});
const most = (rows, k) => rows.reduce((m, r) => (Math.abs(r[k]) > Math.abs(m[k]) ? r : m));
const lost = load('../d3/results/lost-summary.json');
const straight = load('results/straight.json');
const rays = cases.reduce((a, c) => { for (const r of Object.values(c.d.rays)) { a.followed += r.followed; a.unknown += r.unknown; } return a; }, { followed: 0, unknown: 0 });
const inFilms = films.reduce((a, f) => { for (const s of Object.values(f.now)) for (const r of Object.values(s)) { a.drawings += r.states.drawings; a.unknown += r.states.unknown; a.partial += r.states.partial; } return a; }, { drawings: 0, unknown: 0, partial: 0 });
const big = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ' ');

const beyond = films.filter((f) => Math.abs(f.before.gap) > 0.005);
const REVIEWED = Object.keys(finer).map((id) => { const f = films.find((x) => x.id === id), g = finer[id]; const p = (s) => s[60].reversal.p99; return { ...f, coarse: p(f.now['mean of 64']), middle: f.reference, fine: p(g['mean of 1024']), again: p(g.engine), against: g.engine[60].against }; });
const blocks = {
  finer: table(['Séquence signalée', 'Écart en D.3', 'Référence de 64', 'de 256', '**de 1 024**', '**Moteur**', '**Écart**', 'Contraste local'], REVIEWED.map((f) => [f.name, signed(f.before.gap), pc(f.coarse), pc(f.middle), `**${pc(f.fine)}**`, `**${pc(f.again)}**`, `**${signed(f.again - f.fine)}**`, fr(f.against.detail, 3)])),
  'gaps-before': table(['Séquence', 'Moteur', 'Référence de D.3', 'Écart, en points'], films.map((f) => [f.name, pc(f.before.engine), pc(f.before.reference), Math.abs(f.before.gap) > 0.005 ? `**${signed(f.before.gap)}**` : signed(f.before.gap)]))
    + `\n\n**${beyond.length} films sur 12 dépassent un demi-point**, en gras. Le pire : ${pc(Math.abs(most(beyond.map((f) => ({ ...f, b: f.before.gap })), 'b').before.gap))} points.`,
  flicker: table(['Séquence', 'Un rayon', '**Moteur**', 'Référence, 256', '**Écart**', 'Ce que 64 images doivent à leur grille', 'Effet du défaut de synchronisme'], films.map((f) => [f.name, pc(f.one), `**${pc(f.engine)}**`, pc(f.reference), `**${signed(f.gap)}**`, `± ${pc(f.grid)}`, signed(f.late)])),
  'flicker-words': [
    `- **Écart absolu entre le moteur et la référence, au centile 99** : de ${pc(Math.min(...films.map((f) => Math.abs(f.gap))))} à ${pc(Math.max(...films.map((f) => Math.abs(f.gap))))} points. Le plus grand : ${most(films, 'gap').name.toLowerCase()}. Il dépasse un demi-point dans ${films.filter((f) => Math.abs(f.gap) > 0.005).length} films sur 12.`,
    `- **Le moteur est au-dessus de la référence dans ${films.filter((f) => f.gap > 0).length} films, au-dessous dans ${films.filter((f) => f.gap < 0).length}.**`,
    `- **Un seul rayon par pixel** est à ${pc(Math.min(...films.map((f) => f.one - f.reference)))} à ${pc(Math.max(...films.map((f) => f.one - f.reference)))} points au-dessus de la référence.`,
    `- **Une référence de 64 images, celle de D.3, est elle-même incertaine** : jusqu'à ${pc(most(films, 'grid').grid)} points selon la place de sa grille (${most(films, 'grid').name.toLowerCase()}).`,
    `- **Le gaz en retard, comme en D.3, change la référence** de ${pc(Math.min(...films.map((f) => Math.abs(f.late))))} à ${pc(Math.max(...films.map((f) => Math.abs(f.late))))} points à lui seul.`,
  ].join('\n'),
  detail: table(['Séquence', 'Écart quadratique moyen, moteur', 'Écart quadratique moyen, un rayon', 'Contraste local, moteur / référence', 'Contraste local, un rayon / référence', 'Aller-retour, moteur moins référence, au même pixel'], films.map((f) => [f.name, `${pc(f.against.rms)} %`, `${pc(f.single.rms)} %`, fr(f.against.detail, 3), fr(f.single.detail, 3), signed(f.against.pairedReversal.mean, 3)])),
  states: `${big(inFilms.drawings)} dessins pour les films : **${inFilms.unknown} rayon ou pixel sans réponse, ${inFilms.partial} partiel**. ${big(rays.followed / 1e6)} millions de rayons pour les références de convergence : **${rays.unknown} sans réponse**. Chaque état vient du même dessin que la lumière qu'il accompagne.`,
  'grid': table(['Rotation, vue', 'Grille de 256', 'Grille de 1 024', 'Ce qui reste à 4 096', 'Pas de 0,1', 'Pas de 0,05', '**Moteur temps réel**', 'Son pire pixel', 'Un rayon'], cases.map((c) => [c.name, pc(c.g256, 3), pc(c.g1024, 3), pc(c.left, 3), pc(c.step, 4), pc(c.half, 4), `**${pc(c.engine, 2)}**`, pc(c.max, 1), pc(c.single, 2)])),
  'grid-words': [
    `- **Erreur d'intégration**, pas de 0,1 contre 0,025, même grille : ${pc(most(cases, 'step').step, 3)} % au pire (${most(cases, 'step').name.toLowerCase()}).`,
    `- **Erreur d'échantillonnage spatial** d'une grille de 1 024, même pas : ${pc(most(cases, 'g1024').g1024, 3)} % au pire (${most(cases, 'g1024').name.toLowerCase()}). **D.3 annonçait 0,026 %, en mesurant le pas.**`,
    `- **De 256 à 1 024 échantillons**, l'un et l'autre comparés à la référence de 4 096, l'écart passe en moyenne de ${pc(cases.reduce((a, c) => a + c.g256, 0) / cases.length, 3)} à ${pc(cases.reduce((a, c) => a + c.g1024, 0) / cases.length, 3)} %, pour une grille quatre fois plus dense : un facteur ${fr(cases.reduce((a, c) => a + c.g256, 0) / cases.reduce((a, c) => a + c.g1024, 0), 1)}. C'est lent, sans doute parce que le bord de l'ombre empile des anneaux de plus en plus fins.`,
    `- **Incertitude résiduelle de la référence de 4 096** : ${pc(most(cases, 'left').left, 3)} % au pire (${most(cases, 'left').name.toLowerCase()}).`,
    `- **Erreur du moteur temps réel** : de ${pc(Math.min(...cases.map((c) => c.engine)))} à ${pc(Math.max(...cases.map((c) => c.engine)))} %. Elle vaut au moins ${fr(Math.min(...cases.map((c) => c.engine / c.left)), 0)} fois l'incertitude de la référence : elle ne se confond donc pas avec elle.`,
  ].join('\n'),
  lost: table(['', 'Haute, budget de D.2', 'Basse, budget de D.2', 'Haute, maintenant', 'Basse, maintenant'], [
    ['Pixels regardés', ...['before-high', 'before-low', 'high', 'low'].map((k) => big(lost[k].pixels / 3))],
    ['**Complets**', ...['before-high', 'before-low', 'high', 'low'].map((k) => big(lost[k].kinds.whole))],
    ['**Partiels**', ...['before-high', 'before-low', 'high', 'low'].map((k) => big(lost[k].kinds.partial))],
    ['dont surveillés, de 3 à 5 %', ...['before-high', 'before-low', 'high', 'low'].map((k) => lost[k].share['3 to 5 %'])],
    ['**Inconnus**, plus de 5 %', ...['before-high', 'before-low', 'high', 'low'].map((k) => lost[k].kinds.unknown)],
    ['Plus grande part écartée', ...['before-high', 'before-low', 'high', 'low'].map((k) => `${pc(lost[k].share.most, 1)} %`)],
  ]),
  unknown: table(['Rotation', 'Vue', 'Pixel, sur 1 720 × 720', 'Part sans réponse', 'Distance au bord'], lost['before-low'].unknownPixels.map((p) => [fr(p.spin, 3), { contact: 'au contact, 2 r_s', pres: 'de près, 8 r_s' }[p.id] ?? p.id, `${p.x} ; ${p.y}`, `${pc(p.lost, 1)} %`, `${fr(p.edge)} pixel`])),
  straight: table(['Écart à la droite, en pixels d\'un écran de 1 080', 'Médiane', 'Centile 99', 'Maximum'], Object.entries({ 'approximation, double precision': 'Approximation seule, double précision', 'shader, High': 'Shader, qualité Haute', 'shader, Low': 'Shader, qualité Basse' }).flatMap(([k, n]) => [['ciel', 'sky'], ['passage dans le disque', 'crossingInTheDisk']].map(([w, q]) => { const x = straight.summary[k][q]; return [`${n}, ${w}`, fr(x.median, 4), fr(x.p99, 3), `**${fr(x.max, 3)}**`]; })))
    + `\n\n${big(straight.summary['shader, High'].rays)} rayons par ligne : **${Object.values(straight.summary).reduce((a, s) => a + s.withoutAnswer, 0)} sans réponse, ${Object.values(straight.summary).reduce((a, s) => a + s.wrongSide, 0)} du mauvais côté de l'horizon.**`,
};

const marks = (id) => [`<!-- data:${id} -->`, `<!-- /data:${id} -->`];
let text = readFileSync(doc, 'utf8');
for (const [id, body] of Object.entries(blocks)) {
  const [from, to] = marks(id), [i, j] = [text.indexOf(from), text.indexOf(to)];
  if (i < 0 || j < i) throw new Error(`the document has no place for ${id}`);
  text = `${text.slice(0, i + from.length)}\n${body}\n${text.slice(j)}`;
}
if (process.argv.includes('--check')) {
  if (text !== readFileSync(doc, 'utf8')) { console.error('KERR_D31.md does not say what the results say: run node research/kerr/d31/report.mjs'); process.exit(1); }
  console.log('KERR_D31.md says what the results say');
} else { writeFileSync(doc, text); console.log(Object.keys(blocks).length, 'blocks written'); }
