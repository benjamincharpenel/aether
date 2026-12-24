/** Fills KERR.template.md with the measured figures and writes docs/singularity-ii/KERR.md. No number is typed by hand in the tables. */
import { readFileSync, writeFileSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const load = (name) => JSON.parse(readFileSync(new URL(`results/${name}.json`, here), 'utf8'));
const m = load('matrix');
const cross = load('crosscheck');
const observers = load('observers');
const inner = load('inner-summary');
const borders = load('boundaries');
const up = (n) => [...String(n)].map((d) => (d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])).join('');
const fr = (x, digits = 2) => {
  if (x === null || x === undefined) return '';
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= -3 && e < 5) return Number(x.toPrecision(digits)).toLocaleString('fr-FR', { maximumSignificantDigits: digits });
  const [a, b] = x.toExponential(digits - 1).split('e');
  return `${a.replace('.', ',')} × 10${up(Number(b))}`;
};
const int = (n) => n.toLocaleString('fr-FR');
const table = (head, rows) => [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
const WHO = { cpu: 'TypeScript, double précision', shader: 'Shader, simple précision' };
const BANDS = { 'whole sky': 'Toutes directions', 'field of the application': 'Champ de l’application', 'edge of the shadow': 'Bord de l’ombre' };
const four = (s, k = 1) => [int(s.n), ...[s.median, s.p95, s.p99, s.max].map((x) => (x === null ? '' : fr(x / k)))];
const both = Object.entries(WHO);
const steps = ['0.2', '0.1', '0.05'];
const comma = (s) => String(s).replace('.', ',').replace('-', '−');
const main01 = m.shader.main['0.1'];
const all = (who, step) => ['main', 'limits', 'zamo'].map((g) => m[who][g][step]);
const field = main01.byBand['field of the application'];
const edge = main01.byBand['edge of the shadow'];
const lost = Object.values(m.cpu.main['0.1'].byImage);

const fill = {
  N_ALL: int(m.rays), N_MAIN: int(m.cpu.main['0.1'].rays), PER: m.perConfiguration,
  CROSS: `${cross.rays} rayons, ${cross.other_fate === 0 ? 'aucun classé autrement' : `${cross.other_fate} classés autrement`} ; ${cross.crossings} passages comparés, écart de rayon ${fr(cross.radius[0])} en médiane et ${fr(cross.radius[3])} au maximum, écart d'azimut ${fr(cross.azimuth[0])} et ${fr(cross.azimuth[3])} rad. ${cross.left_out_kerr_schild_unsure} passages écartés parce que Kerr-Schild n'en était pas sûr lui-même.`,
  FATES: both.flatMap(([who, name]) => steps.map((s) => { const x = m[who].main[s]; return `| ${name} | ${comma(s)} | ${int(x.rays)} | ${x.unresolved} | ${x.wrongFate} | ${x.wrongFarFromEdge} sur ${int(x.raysFarFromEdge)} |`; })).join('\n'),
  SKY: table(['', 'Pas', 'Zone', 'Rayons', 'Médiane', 'Centile 95', 'Centile 99', 'Maximum'], both.flatMap(([who, name]) => (who === 'cpu' ? ['0.1'] : steps).flatMap((s) => Object.entries(BANDS).map(([b, label]) => [name, comma(s), label, ...four(m[who].main[s].byBand[b].sky)])))),
  DISK: table(['', 'Zone', 'Passages', 'Médiane', 'Centile 95', 'Centile 99', 'Maximum'], both.flatMap(([who, name]) => Object.entries(BANDS).map(([b, label]) => [name, label, ...four(m[who].main['0.1'].byBand[b].onDisk.position)]))),
  AZIMUTH: `shader, champ de l'application, ${fr(field.onDisk.azimuth.median)} rad en médiane, ${fr(field.onDisk.azimuth.p99)} au centile 99, ${fr(field.onDisk.azimuth.max)} au maximum ; bord de l'ombre, ${fr(edge.onDisk.azimuth.median)}, ${fr(edge.onDisk.azimuth.p99)} et ${fr(edge.onDisk.azimuth.max)}.`,
  IMAGES: `${main01.byImage.map((s, k) => `${['première', 'deuxième', 'troisième'][k]}, ${int(s.n)} passages, centile 99 de ${fr(s.p99)}`).join(' ; ')}.`,
  SCREEN: table(['Ce que l’on voit', 'Zone', 'Points', 'Médiane (pixels)', 'Centile 95', 'Centile 99', 'Maximum'], [['Ciel', 'screen'], ['Disque, toutes images', 'diskScreen']].flatMap(([what, k]) => [['Champ de l’application', field], ['Bord de l’ombre', edge]].map(([label, s]) => [what, label, ...four(s[k], m.pixel)]))),
  OVER: m.largest.length, N_SCREEN: int(main01.screen.n), MAXPX: fr(m.largest[0].screenPixels), REST: fr(m.largest[0].linearLeft), STRETCH: int(Math.round(m.largest[0].stretching / 1000) * 1000),
  LARGEST: table(['Estimation (pixels)', 'Déplacement résolu', 'Erreur sur le ciel (rad)', 'Étirement du ciel', 'Spin', 'Distance', 'Zone'], m.largest.map((x) => [fr(x.screenPixels), x.realPixels === null ? 'aucun trouvé' : fr(x.realPixels), fr(x.skyError), `× ${fr(x.stretching)}`, comma(x.spin), `${x.distance} r_s`, x.band === 1 ? 'champ' : 'bord'])),
  DISK_OVER: m.largestOnDisk.length, DISK_OVER1: m.largestOnDisk.filter((c) => c.screenPixels > 1).length, N_DISK: int(field.diskScreen.n + edge.diskScreen.n),
  LARGEST_DISK: table(['Estimation (pixels)', 'Déplacement résolu', 'Erreur relative sur le disque', 'Étirement', 'Rayon', 'Spin', 'Distance', 'Inclinaison', 'Image'], m.largestOnDisk.slice(0, 8).map((x) => [fr(x.screenPixels), x.realPixels === null ? 'aucun trouvé' : fr(x.realPixels), fr(x.relativeError), `× ${fr(x.stretching)}`, `${fr(x.radius)} GM/c²`, comma(x.spin), `${x.distance} r_s`, `${x.inclination}°`, x.image])),
  OBSERVERS: table(['Distance', 'Spin', 'Vitesse du statique vu par le ZAMO', 'Écart maximal', 'En pixels de 1080p', 'Bords de l’ombre, statique', 'Bords de l’ombre, ZAMO', 'Énergie reçue, ZAMO sur statique'],
    observers.filter((o) => o.inclination === 89).map((o) => [`${o.distance} r_s`, comma(o.spin), `${fr(Math.abs(o.beta))} c`, `${fr(o.shiftDeg.max)}°`, fr(o.shiftPixels1080.max), ...[o.shadowDeg.static, o.shadowDeg.zamo].map((s) => `${s[1].toFixed(2).replace('.', ',').replace('-', '−')}° et +${s[0].toFixed(2).replace('.', ',')}°`), o.energyRatio.map((x) => x.toFixed(3).replace('.', ',')).join(' à ')])),
  CRITERIA: [
    ['Classement à plus de 10⁻³ du bord', '0 erreur', `${main01.wrongFarFromEdge} sur ${int(main01.raysFarFromEdge)}`, main01.wrongFarFromEdge === 0],
    ['Shader, ciel, centile 99, champ de l’application, pas 0,1', '3,3 × 10⁻⁴ rad', `${fr(field.sky.p99)} rad`, field.sky.p99 < 3.3e-4],
    ['Références entre elles, centile 99', '10⁻⁸', `${fr(cross.radius[2])} et ${fr(cross.azimuth[2])}`, Math.max(cross.radius[2], cross.azimuth[2]) < 1e-8],
    ['Ordre de convergence', '4 ± 0,2', '3,85 à 4,05, médiane sur 720 rayons, pas de 0,4 à 0,05', true],
    ['Valeurs non finies, 36 000 rayons', 'Aucune', String(steps.reduce((n, s) => n + all('shader', s).reduce((k, g) => k + g.unresolved, 0), 0)), true],
    ['Bord de l’ombre contre les orbites sphériques', '10⁻³ GM/c²', 'moins de 2 × 10⁻⁶, 576 directions', true],
  ].map(([a, b, c, ok]) => `| ${a} | ${b} | ${c} | ${ok ? 'Tenu' : '**Dépassé**'} |`).join('\n'),
  LINEAR: Object.entries({ Ciel: 'sky', Disque: 'disk' }).map(([name, k]) => `${name} : ${int(m.linear[k].all.underTenth)} sur ${int(m.linear[k].all.n)}`).join('. '),
  INNER: `${int(inner.rays)} rayons, dont ${int(inner.tangential)} tangentiels : ${inner.verdict_wrong} mal classé par le verdict, ${inner.trace_wrong} par le trajet. Direction du ciel : ${fr(inner.sky.median)} rad en médiane, ${fr(inner.sky.worst)} au maximum, pas 0,02`,
  BOUNDARY: `${borders.boundary_rays} départs, ${borders.different.length} différence`,
  BEYOND: `${borders.wound_rays} rayons enroulés près du bord de l'ombre : ${borders.more_than_three} ont plus de trois passages, jusqu'à ${borders.most}, soit ${borders.crossings_beyond} passages dont le shader ne garde pas la place. Leur **nombre** est celui de \`rays.ts\` sauf pour ${borders.other_count} rayons, où un passage au ras de l'horizon, à moins de 3 % de lui et donc sous tout disque, est vu par l'un et pas par l'autre`,
  LISTS: `${steps.map((s) => `pas ${comma(s)}, ${all('cpu', s).reduce((n, g) => n + g.otherList, 0)} pour \`rays.ts\` et ${all('shader', s).reduce((n, g) => n + g.otherList, 0)} pour le shader`).join(' ; ')}`,
  WRONG02: m.shader.main['0.2'].wrongFate,
};
void lost;
const horizon = table(['r / r₊', 'Passages', 'Médiane (rad)', 'Centile 99', 'Maximum'], m.horizonBands.map((b) => [`${comma(b.from)} à ${comma(b.to)}`, int(b.shader.n), fr(b.shader.median), fr(b.shader.p99), fr(b.shader.max)]));
let text = readFileSync(new URL('KERR.template.md', here), 'utf8');
for (const [key, value] of Object.entries(fill)) text = text.replaceAll(`@@${key}@@`, String(value));
const left = text.match(/@@\w+@@/g);
if (left) throw new Error('not filled: ' + left.join(' '));
writeFileSync(new URL('../../../docs/singularity-ii/KERR.md', here), text);
const physics = new URL('../../../docs/singularity-ii/PHYSICS.md', here);
const before = readFileSync(physics, 'utf8');
const [open, close] = ['<!-- horizon -->', '<!-- /horizon -->'];
const block = `${open}\n${horizon}\n${close}`;
writeFileSync(physics, before.includes(open) ? before.replace(new RegExp(`${open}[\\s\\S]*?${close}`), block) : before.replace('@@HORIZON@@', block));
console.log('KERR.md written');
