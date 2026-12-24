/** Writes docs/singularity-ii/AETHER-SINGULARITY-II-ACCRETION-VISUAL.md: phase C.2 in one file. */
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').trim();
const lower = (text) => text.split(/(```[\s\S]*?```)/).map((part) => (part.startsWith('```') ? part : part.replace(/^(#{1,5}) /gm, '#$1 '))).join('');
const figures = (text) => text.replace(/!\[([^\]]*)\]\([^)]*figures\/([^)]+)\)/g, '*[Figure jointe à part : $1, `$2`]*');
const links = (text) => text.replace(/\[([^\]]+)\]\((?!https?:)[^)]+\)/g, '$1');
const code = (path, language) => `### \`${path}\`\n\n\`\`\`${language}\n${read(path)}\n\`\`\``;
const between = (text, from, to) => text.slice(text.indexOf(from), to ? text.indexOf(to, text.indexOf(from) + 1) : undefined).trim();
const gaps = read('docs/CHARTER_GAPS.md');
const shader = read('src/shaders/blackhole.frag.glsl');
const measures = ['1-face-3', '2-face-6', '3-pres-3', '4-haut-3', '5-haut-6', '6-tranche-3', '7-pres-6', '8-tranche-6'].flatMap((id) => ['image', 'thermal'].map((series) => JSON.parse(read(`research/accretion/results/${id}-${series}.json`))));

const out = `# AETHER — SINGULARITY II v0.3.0 — Phase C.2 : le disque relativiste à l'image

> Dossier autonome, pour revue indépendante. Écrit par un assistant, sans relecture humaine à ce jour. Branche \`singularity-ii-v0.3.0\`, à la suite de \`fbd6b0f\` (phase C.1). Fichier produit par \`research/consolidate-accretion-visual.mjs\` : corriger les documents d'origine, pas celui-ci.

## Questions posées à la revue

1. **Le shader** (annexe A, \`diskFlux\`) : cette lecture de la table peut-elle échouer sur une vraie carte, par exemple si \`int(place)\` arrondit autrement au dernier intervalle ?
2. **La preuve d'isolement** (partie 1, § 4 et 9) : l'ancien profil remis dans le shader redonne les 19 images au bit près. Reste-t-il un changement involontaire que cette méthode ne verrait pas ?
3. **La normalisation** : l'éclat maximal vaut 1 quel que soit le bord, comme avant. Un disque tronqué paraît donc aussi lumineux qu'un disque complet. Faut-il le dire au visiteur ?
4. **La lumière de retour** (partie 1, § 8) : notre explication des 2,4 points manquants à spin 0,9999 est-elle la bonne ?
5. **Les textes** (annexe B) : une phrase promet-elle plus que le modèle ?
6. **Les images** : le blanc du côté qui s'approche vient-il encore du modèle, ou déjà de la compression des tons ?

${links(figures(lower(read('docs/singularity-ii/ACCRETION_VISUAL.md')))).replace(/\*\[Figure jointe à part : ([^,]*), `([^`]*)`\]\*/g, '*[$1 : `$2`]*').replace(/!\[([^\]]*)\]\([^)]*\/([^)/]+)\)/g, '*[Figure jointe : $1, `$2`]*').replace(/^## .*/, '## Partie 1. Résultats')}

---

## Partie 2. État des écarts

${links(lower(between(gaps, '### E-17.', '### E-18.')))}

${links(lower(between(gaps, '### E-22.', '## Les vingt')))}

---

## Annexe A. Code

### Dans \`blackhole.frag.glsl\`

\`\`\`glsl
${between(shader, '// Flux of the disk over', '// Turbulent pattern')}

// … dans crossDisk()
${between(shader, '  // Frequency ratio observed', '  float absorbed')}
\`\`\`

${['src/modules/singularity/rendering/diskTable.ts', 'src/modules/singularity/BlackHoleMaterial.ts', 'src/modules/singularity/derived.ts', 'src/core/physics/accretion/pageThorne.ts', 'src/core/physics/accretion/disk.ts', 'src/core/physics/kerrOrbits.ts'].map((f) => code(f, 'ts')).join('\n\n')}

${['newtonian.mjs', 'stage.js', 'flux.mjs'].map((f) => code(`research/accretion/${f}`, 'js')).join('\n\n')}

${['diskMaterial', 'newtonianDisk'].map((f) => code(`tests/unit/${f}${f === 'diskMaterial' ? '.test' : ''}.ts`, 'ts')).join('\n\n')}

---

## Annexe B. Textes, français et anglais

### Fiche du modèle

\`\`\`ts
${between(read('src/knowledge/models.ts'), '  thinDisk: {', '  diskLayer: {')}
\`\`\`

### Atlas, disque d'accrétion

\`\`\`ts
${between(read('src/knowledge/atlas/blackHoles.ts'), '  accretionDisk: {')}
\`\`\`

### Formules

\`\`\`ts
${read('src/knowledge/formulas.ts').split('\n').filter((l) => /^ {2}(efficiency|accretionRate|diskTemperature|relativity|lambdaEdd|eta|Mdot): /.test(l)).join('\n')}
\`\`\`

### Expérimenter et onglet Modèle

\`\`\`ts
${['fr', 'en'].flatMap((l) => [`// ${l}`, ...read(`src/modules/singularity/content/${l}.ts`).split('\n').filter((x) => /exact\.disk|approximated\.edge|edgeNote|computedNote|efficiency:|luminosity:/.test(x)).map((x) => x.trim())]).join('\n')}
\`\`\`

### Correction

\`\`\`ts
${between(read('src/data/corrections.ts'), "    id: 'SC-009'")}
\`\`\`

---

## Annexe C. Mesures brutes

\`research/accretion/results/flux.json\`

\`\`\`json
${read('research/accretion/results/flux.json')}
\`\`\`

Les seize comparaisons, une par ligne :

\`\`\`json
${measures.map((m) => JSON.stringify({ id: m.configuration.id, series: m.series, gain: m.gain, disk: m.disk, sum: m.sum, screenSum: m.screenSum, bright: m.bright, screenTop: m.screenTop, brightest: m.brightest, screenStep: m.screenStep, elsewhere: m.elsewhere, geometry: m.geometry, notFinite: m.notFinite, negative: m.negative, rings: m.rings.map((r) => [r.from, r.pixels, Number(r.ratio.toFixed(4))]) })).join('\n')}
\`\`\`
`;
writeFileSync(new URL('docs/singularity-ii/AETHER-SINGULARITY-II-ACCRETION-VISUAL.md', root), out);
console.log((out.length / 1024).toFixed(0), 'kB');
