/** One file for an independent review of phase E. Usage: consolidate-e.mjs OUT */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').trim();
const code = (f) => `### \`${f}\`\n\n\`\`\`${{ mjs: 'js', js: 'js', glsl: 'glsl', tsx: 'tsx' }[f.split('.').at(-1)] ?? 'ts'}\n${read(f)}\n\`\`\``;
const lower = (text) => text.replace(/^(#+) /gm, '#$1 ').replace(/!\[([^\]]*)\]\([^)]*figures\/([^)]+)\)/g, '*[Figure jointe : $1, `$2`]*').replace(/\]\((?!http)[^)]+\)/g, ']');
const round = (k, v) => (typeof v === 'number' ? Number(v.toPrecision(3)) : v);
const data = (f) => `### \`${f}\`\n\n\`\`\`json\n${JSON.stringify(JSON.parse(read(f)), round)}\n\`\`\``;
const { version, release } = JSON.parse(read('package.json'));
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const branch = 'singularity-ii-v0.3.0';
const remote = Object.fromEntries(git('ls-remote', 'origin', branch, 'main').split('\n').map((l) => l.split('\t').toReversed()));
const m = 'src/modules/singularity';
const parts = [
  `# AETHER, ${release.name}, ${release.phase}, v${version} : dossier de revue`,
  'Un seul fichier : le rapport, puis le code scientifique complet, les scripts et les données. Les images sont jointes à part.',
  '## Version et commits',
  `| | |\n| --- | --- |\n| Version | v${version} |\n| Branche | \`${branch}\` |\n| Commit local | \`${git('rev-parse', 'HEAD')}\` |\n| Commit distant, lu sur GitHub | \`${remote[`refs/heads/${branch}`]}\` |\n| \`main\`, sur GitHub, inchangée | \`${remote['refs/heads/main']}\` |\n\n**Depuis D.3.1 :**\n\n\`\`\`\n${git('log', '--oneline', '311eeca..HEAD')}\n\`\`\``,
  '## Partie 1. Rapport', lower(lower(read('docs/singularity-ii/KERR_E.md'))),
  '## Partie 2. Composants scientifiques nouveaux ou modifiés, complets', ...[`${m}/physics/kerr/dragging.ts`, `${m}/panel/draggingShapes.ts`, `${m}/panel/Dragging.tsx`, `${m}/panel/dragging.module.css`, `${m}/compare.ts`, `${m}/panel/Compare.tsx`, `${m}/experience.ts`, `${m}/Notice.tsx`, `${m}/store.ts`, `${m}/engine.ts`, `${m}/BlackHoleScene.tsx`, `${m}/KerrMaterial.ts`, `${m}/live.ts`, `${m}/viewpoints.ts`, `${m}/labels.ts`, `${m}/panel/ObserveTab.tsx`, `${m}/physics/kerr/metric.ts`].map(code),
  '## Partie 3. Scripts de mesure et de capture', ...['cost', 'captures', 'film'].map((f) => code(`research/kerr/e/${f}.mjs`)),
  '## Partie 4. Tests', ...['tests/unit/dragging.test.ts', 'tests/e2e/rotation.mjs'].map(code),
  '## Partie 5. Textes et sources', ...['src/knowledge/atlas/blackHoles.ts', `${m}/content/fr.ts`, `${m}/content/en.ts`].map(code),
  code('src/data/sources.ts'),
  '## Partie 6. Obtenir cette version dans Codespaces', lower(lower(read('docs/CODESPACES.md'))),
  '## Partie 7. Données', data('research/kerr/e/results/cost.json'), data('research/kerr/e/results/dragging.json'), data('research/kerr/e/results/exposure.json'),
];
writeFileSync(process.argv[2], `${parts.join('\n\n')}\n`);
