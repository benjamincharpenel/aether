/** Writes docs/singularity-ii/AETHER-SINGULARITY-II-FOUNDATIONS.md: every document of the phase, its raw results and its code. */
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').trim();
const DOCS = ['OVERVIEW', 'PHYSICS', 'CONVENTIONS', 'NUMERICAL_METHODS', 'ARCHITECTURE', 'VALIDATION', 'PERFORMANCE', 'ROADMAP'];
// One level down, so that the whole has a single outline; code blocks are left alone.
const lower = (text) => text.split(/(```[\s\S]*?```)/).map((part) => (part.startsWith('```') ? part : part.replace(/^(#{1,5}) /gm, '#$1 '))).join('');
const figures = (text) => text.replace(/!\[([^\]]*)\]\([^)]*figures\/([^)]+)\)/g, '*[Figure jointe à part : $1, `$2`]*');
const links = (text) => text.replace(/\[([^\]]+)\]\((?!https?:)[^)]+\)/g, '$1');
const code = (path, language) => `### \`${path}\`\n\n\`\`\`${language}\n${read(path)}\n\`\`\``;

const commit = process.argv[2] ?? 'à renseigner';
const out = `# AETHER — SINGULARITY II v0.3.0 — Phase A : FOUNDATIONS

> Dossier complet, pour revue scientifique et technique indépendante. Écrit par un assistant, sans relecture humaine à ce jour. Commit étudié : \`${commit}\`. Fichier produit par \`research/consolidate.mjs\` : corriger les documents d'origine, pas celui-ci.

## Ce qui est demandé à la revue

1. **La dérivation sans pôle** (partie 2, § 3) est-elle juste, et bien justifiée ? C'est la seule équation qui ne vienne pas d'une source publiée.
2. Les **conventions** (partie 3) laissent-elles une ambiguïté de signe ou de facteur deux ?
3. Le **bord tronqué** (partie 2, § 6) est-il traité honnêtement ?
4. La séparation proposée entre décalage gravitationnel et Doppler (partie 2, § 5) est-elle acceptable ?
5. Les **tolérances** (partie 6) sont-elles assez sévères ?
6. Les **décisions** à prendre par le fondateur (partie 1) sont-elles bien posées ?

${DOCS.map((name, i) => links(figures(lower(read(`docs/singularity-ii/${name}.md`)))).replace(/^## /, `## Partie ${i + 1}. `)).join('\n\n---\n\n')}

---

## Annexe A. Préparation du profil du disque (v0.2.3)

${links(lower(lower(read('docs/DISK_PROFILE.md'))).replace(/^### .*\n/, ''))}

---

## Annexe B. Résultats bruts

Comparaison des méthodes. Quatre nombres par colonne : médiane, centiles 95 et 99, maximum. \`exit\` : direction de sortie en radians ; \`first\` et \`second\` : écart relatif du premier et du deuxième passage dans le plan ; \`steps\` : pas par rayon.

\`\`\`
${read('research/kerr/results/compare.txt')}
\`\`\`

${[['Contrôles physiques', 'validate'], ['Disque et E-17', 'disk'], ['Shader en simple précision', 'gpu-accuracy'], ['Tables et nombre de pas', 'tables']].map(([title, file]) => `### ${title}\n\n\`\`\`json\n${read(`research/kerr/results/${file}.json`)}\n\`\`\``).join('\n\n')}

---

## Annexe C. Code des calculs de référence

${['symbolic.py', 'kerr.py', 'trace.py', 'elliptic.py', 'disk.py', 'candidates.py'].map((f) => code(`research/kerr/${f}`, 'python')).join('\n\n')}

${code('research/kerr/gpu/shaders.mjs', 'js')}
`;
writeFileSync(new URL('docs/singularity-ii/AETHER-SINGULARITY-II-FOUNDATIONS.md', root), out);
console.log((out.length / 1024).toFixed(0), 'kB');
