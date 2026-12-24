/** Writes docs/singularity-ii/AETHER-SINGULARITY-II-KERR.md: phase B in one file, documents, results and code. */
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').trim();
const lower = (text) => text.split(/(```[\s\S]*?```)/).map((part) => (part.startsWith('```') ? part : part.replace(/^(#{1,5}) /gm, '#$1 '))).join('');
const figures = (text) => text.replace(/!\[([^\]]*)\]\([^)]*figures\/([^)]+)\)/g, '*[Figure jointe à part : $1, `$2`]*');
const links = (text) => text.replace(/\[([^\]]+)\]\((?!https?:)[^)]+\)/g, '$1');
const code = (path, language) => `### \`${path}\`\n\n\`\`\`${language}\n${read(path)}\n\`\`\``;
const DOCS = ['KERR_B1', 'KERR', 'PHYSICS', 'CONVENTIONS', 'NUMERICAL_METHODS', 'ARCHITECTURE', 'VALIDATION', 'PERFORMANCE', 'ROADMAP', 'KERR_MATRIX'];
const physics = 'src/modules/singularity/physics/';

const out = `# AETHER — SINGULARITY II v0.3.0 — Phase B : KERR, corrigée (B.1)

> Dossier autonome, pour revue indépendante. Écrit par un assistant, sans relecture humaine à ce jour. Branche \`singularity-ii-v0.3.0\`, partie de \`b300878\` (phase A). Fichier produit par \`research/consolidate-kerr.mjs\` : corriger les documents d'origine, pas celui-ci.

## Ce qui est demandé à cette seconde revue

La première revue a donné une validation conditionnelle. La partie 1 y répond.

1. **La barrière unique** (partie 3, § 3) : les quatre étapes de la démonstration tiennent-elles, le cas η < 0 et l'ergosphère compris ?
2. **La tolérance du verdict** (partie 3, § 3, et \`shadow.ts\`) : le raisonnement sur les deux pertes de chiffres est-il recevable, sachant qu'il est mesuré et non prouvé ?
3. **Le bord de l'ombre dans le repère principal** : reste-t-il une position hors de l'horizon où la recherche serait mal posée ?
4. **Les frontières** (partie 4) : une situation manque-t-elle au tableau ?
5. **La conversion en pixels** (partie 5) : ses limites sont-elles toutes dites ?
6. **Les statuts des sources** (annexe A, et partie 3, § 8) : la distinction entre lue, lue par extraits, citée et non consultée est-elle claire ?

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

${['gold.py', 'reference.py', 'arbitrate.py', 'crosscheck.py', 'inner.py', 'halfplanes.py', 'rounding.py'].map((f) => code(`research/kerr/b/${f}`, 'python')).join('\n\n')}

${['kerr-units', 'kerr', 'kerr-rays', 'kerr-review'].map((f) => code(`tests/unit/${f}.test.ts`, 'ts')).join('\n\n')}

---

## Annexe E. Résultats bruts

\`\`\`json
${read('research/kerr/b/results/crosscheck.json')}
\`\`\`

\`\`\`json
${read('research/kerr/b/results/arbitrate.json')}
\`\`\`

${['inner-summary', 'halfplanes', 'boundaries', 'rounding'].map((f) => `\`${f}.json\`\n\n\`\`\`json\n${read(`research/kerr/b/results/${f}.json`)}\n\`\`\``).join('\n\n')}
`;
writeFileSync(new URL('docs/singularity-ii/AETHER-SINGULARITY-II-KERR.md', root), out);
console.log((out.length / 1024).toFixed(0), 'kB');
