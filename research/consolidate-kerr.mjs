/** Writes docs/singularity-ii/AETHER-SINGULARITY-II-KERR.md: phase B in one file, documents, results and code. */
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').trim();
const lower = (text) => text.split(/(```[\s\S]*?```)/).map((part) => (part.startsWith('```') ? part : part.replace(/^(#{1,5}) /gm, '#$1 '))).join('');
const figures = (text) => text.replace(/!\[([^\]]*)\]\([^)]*figures\/([^)]+)\)/g, '*[Figure jointe à part : $1, `$2`]*');
const links = (text) => text.replace(/\[([^\]]+)\]\((?!https?:)[^)]+\)/g, '$1');
const code = (path, language) => `### \`${path}\`\n\n\`\`\`${language}\n${read(path)}\n\`\`\``;
const DOCS = ['KERR', 'PHYSICS', 'CONVENTIONS', 'NUMERICAL_METHODS', 'ARCHITECTURE', 'VALIDATION', 'PERFORMANCE', 'ROADMAP', 'KERR_MATRIX'];
const physics = 'src/modules/singularity/physics/';

const out = `# AETHER — SINGULARITY II v0.3.0 — Phase B : KERR

> Dossier autonome, pour revue indépendante. Écrit par un assistant, sans relecture humaine à ce jour. Branche \`singularity-ii-v0.3.0\`, partie de \`b300878\` (phase A). Fichier produit par \`research/consolidate-kerr.mjs\` : corriger les documents d'origine, pas celui-ci.

## Ce qui est demandé à la revue

1. **Conditions initiales, signes et sens d'intégration** (partie 2, § 3) : une ambiguïté subsiste-t-elle ?
2. **L'observateur statique** (partie 1, et \`observer.ts\`) : la poussée depuis le ZAMO et la forme régulière sur l'axe sont-elles justes ?
3. **Le verdict sans suivre le rayon** (partie 2, § 3, et \`shadow.ts\`) : le raisonnement sur le minimum du potentiel couvre-t-il tous les cas utiles, rayons sortants compris ?
4. **L'ordre des événements** (partie 1, et \`rays.ts\`) : un cas échappe-t-il encore ?
5. **La démonstration par Sturm** qu'un pas ne contient jamais deux passages (partie 2, § 3) tient-elle ?
6. **La rectification des affirmations de précision** (partie 4) est-elle complète ?
7. **La fiche affichée au public** (annexe A) : distingue-t-elle bien le publié du dérivé, et le préparé du disponible ?

${DOCS.map((name, i) => links(figures(lower(read(`docs/singularity-ii/${name}.md`)))).replace(/^## /, `## Partie ${i + 1}. `)).join('\n\n---\n\n')}

---

## Annexe A. Les trois fiches affichées dans Open Knowledge

Texte français, tel que produit depuis le registre. La version anglaise dit la même chose, ce qu'un test vérifie.

${lower(read('docs/MODELS.md').split(/(?=^## )/m).filter((s) => /\(`kerr/.test(s)).join('').trim())}

---

## Annexe B. Code de l'application

${['units.ts', 'kerr/metric.ts', 'kerr/orbits.ts', 'kerr/observer.ts', 'kerr/rays.ts', 'kerr/shadow.ts'].map((f) => code(physics + f, 'ts')).join('\n\n')}

---

## Annexe C. Shader de diagnostic

${code('research/kerr/b/diagnostic.glsl', 'glsl')}

---

## Annexe D. Références indépendantes et tests

${['gold.py', 'reference.py', 'arbitrate.py', 'crosscheck.py'].map((f) => code(`research/kerr/b/${f}`, 'python')).join('\n\n')}

${['kerr-units', 'kerr', 'kerr-rays'].map((f) => code(`tests/unit/${f}.test.ts`, 'ts')).join('\n\n')}

---

## Annexe E. Résultats bruts

\`\`\`json
${read('research/kerr/b/results/crosscheck.json')}
\`\`\`

\`\`\`json
${read('research/kerr/b/results/arbitrate.json')}
\`\`\`
`;
writeFileSync(new URL('docs/singularity-ii/AETHER-SINGULARITY-II-KERR.md', root), out);
console.log((out.length / 1024).toFixed(0), 'kB');
