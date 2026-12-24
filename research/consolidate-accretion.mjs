/** Writes docs/singularity-ii/AETHER-SINGULARITY-II-ACCRETION.md: phase C.1 in one file, documents, results and code. */
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').trim();
const lower = (text) => text.split(/(```[\s\S]*?```)/).map((part) => (part.startsWith('```') ? part : part.replace(/^(#{1,5}) /gm, '#$1 '))).join('');
const figures = (text) => text.replace(/!\[([^\]]*)\]\([^)]*figures\/([^)]+)\)/g, '*[Figure jointe à part : $1, `$2`]*');
const links = (text) => text.replace(/\[([^\]]+)\]\((?!https?:)[^)]+\)/g, '$1');
const code = (path, language) => `### \`${path}\`\n\n\`\`\`${language}\n${read(path)}\n\`\`\``;
const doc = (path) => links(figures(lower(read(path))));
const between = (text, from, to) => text.slice(text.indexOf(from), to ? text.indexOf(to, text.indexOf(from) + 1) : undefined).trim();
const physics = read('docs/singularity-ii/PHYSICS.md');
const module = 'src/modules/singularity/';
const json = (path) => `\`${path}\`\n\n\`\`\`json\n${read(path)}\n\`\`\``;

const out = `# AETHER — SINGULARITY II v0.3.0 — Phase C.1 : ACCRETION

> Dossier autonome, pour revue indépendante. Écrit par un assistant, sans relecture humaine à ce jour. Branche \`singularity-ii-v0.3.0\`, à la suite de \`fff6b02\` (phase B.1). Fichier produit par \`research/consolidate-accretion.mjs\` : corriger les documents d'origine, pas celui-ci.

## Questions posées à la revue

1. **Le bord tronqué** (partie 1, § 1 et 3) : la solution générale, avec sa constante de couple, est-elle bien établie pour tout bord au-delà de l'ISCO ? Les hypothèses supplémentaires sont-elles toutes dites ?
2. **La forme positive de l'intégrale** (partie 1, § 1, et \`pageThorne.ts\`) : la factorisation par x − q est-elle valable sur tout le domaine, spins négatifs compris ?
3. **La correction de \`lastStableOrbit\`** (annexe A) : l'identité 3 − Z₁ = (p + q)(p − q)² et le signe obtenu sont-ils exacts pour les deux sens de rotation ?
4. **Les définitions de l'énergie** (partie 1, § 2) : la luminosité comptée avant capture est-elle le bon sens à donner au réglage « part de la limite d'Eddington » ?
5. **La lumière de retour** : 17 % de l'énergie totale et 53 % pour l'anneau le plus brillant, à spin 0,998. Ces chiffres sont-ils plausibles ? Faut-il les annoncer au visiteur en phase E ?
6. **La table** (partie 1, § 6, et \`diskTable.ts\`) : un cas échappe-t-il au critère, par exemple un bord à peine plus loin que l'ISCO ?
7. **E-22** (partie 1, § 8) : les deux solutions proposées suffisent-elles ?

**Pour casser le code** : \`fluxShape(r, inner, a)\` et \`readTable(diskTable(a, inner), r)\`, à ±0,998, tout près du bord, et pour un bord à 1 + 10⁻⁶ fois l'ISCO. G = c = M = 1.

${doc('docs/singularity-ii/ACCRETION.md').replace(/^## .*/, '## Partie 1. Le modèle et ses contrôles')}

---

## Partie 2. Profil du disque : préparation et huit comparaisons

${doc('docs/DISK_PROFILE.md').replace(/^## .*\n/, '')}

---

## Partie 3. Compléments à la phase B

${links(figures(lower(between(physics, "### Le sort d'un rayon, sans le suivre", '### Deux passages'))))}

${lower(between(read('docs/CHARTER_GAPS.md'), '### E-22.', '## Les vingt'))}

---

## Partie 4. Sources et leur statut

${links(lower(between(physics, '## 8. Sources')))}

---

## Annexe A. Code de l'application, isolé

${['physics/accretion/pageThorne.ts', 'physics/accretion/disk.ts', 'rendering/diskTable.ts', 'physics/kerr/orbits.ts', 'physics/units.ts', 'physics/disk.ts'].map((f) => code(module + f, 'ts')).join('\n\n')}

---

## Annexe B. Références indépendantes

${['gold.py', 'checks.py'].map((f) => code(`research/kerr/c/${f}`, 'python')).join('\n\n')}

${['light.mjs', 'tables.mjs', 'compare.mjs', 'e17.mjs'].map((f) => code(`research/kerr/c/${f}`, 'js')).join('\n\n')}

${code('research/kerr/b/near-horizon.mjs', 'js')}

${code('research/kerr/c/disk.glsl', 'glsl')}

---

## Annexe C. Tests

${code('tests/unit/accretion.test.ts', 'ts')}

---

## Annexe D. Résultats bruts

${['gold', 'compare', 'checks', 'light', 'e17'].map((f) => json(`research/kerr/c/results/${f}.json`)).join('\n\n')}
`;
writeFileSync(new URL('docs/singularity-ii/AETHER-SINGULARITY-II-ACCRETION.md', root), out);
console.log((out.length / 1024).toFixed(0), 'kB');
