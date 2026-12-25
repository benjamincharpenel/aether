/** One file for an independent review of phase D.3.1. Usage: consolidate-d31.mjs OUT */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').trim();
const code = (f) => `### \`${f}\`\n\n\`\`\`${{ mjs: 'js', js: 'js', glsl: 'glsl', tsx: 'tsx' }[f.split('.').at(-1)] ?? 'ts'}\n${read(f)}\n\`\`\``;
const lower = (text) => text.replace(/^(#+) /gm, '#$1 ').replace(/!\[([^\]]*)\]\([^)]*figures\/([^)]+)\)/g, '*[Figure jointe : $1, `$2`]*').replace(/\]\((?!http)[^)]+\)/g, ']');
const round = (k, v) => (typeof v === 'number' ? Number(v.toPrecision(3)) : v);
const data = (f) => `### \`${f}\`\n\n\`\`\`json\n${JSON.stringify(JSON.parse(read(f)), round)}\n\`\`\``;
const results = (kind) => readdirSync(new URL('kerr/d31/results/', import.meta.url)).filter((f) => f.startsWith(kind) && f.endsWith('.json')).map((f) => data(`research/kerr/d31/results/${f}`));
const text = (f) => `### \`${f}\`\n\n\`\`\`\n${read(f)}\n\`\`\``;
const { version, release } = JSON.parse(read('package.json'));
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const branch = 'singularity-ii-v0.3.0';
const remote = Object.fromEntries(git('ls-remote', 'origin', branch, 'main').split('\n').map((l) => l.split('\t').toReversed()));
const m = 'src/modules/singularity';
const parts = [
  `# AETHER, ${release.name}, ${release.phase}, v${version} : dossier de revue`,
  'Un seul fichier : le rapport, puis le code scientifique complet, les scripts et les données. Les images sont jointes à part.',
  '## Version et commits',
  `| | |\n| --- | --- |\n| Version | v${version} |\n| Branche | \`${branch}\` |\n| Commit local | \`${git('rev-parse', 'HEAD')}\` |\n| Commit distant, lu sur GitHub | \`${remote[`refs/heads/${branch}`]}\` |\n| \`main\`, sur GitHub, inchangée | \`${remote['refs/heads/main']}\` |\n\n**Depuis D.3 :**\n\n\`\`\`\n${git('log', '--oneline', 'e3374a7..HEAD')}\n\`\`\``,
  '## Partie 1. Rapport', lower(lower(read('docs/singularity-ii/KERR_D31.md').replace(/<!-- \/?data:[\w-]+ -->\n?/g, ''))),
  '## Partie 2. Fichiers scientifiques modifiés, complets', ...['src/shaders/kerr.frag.glsl', `${m}/physics/kerr/observer.ts`, `${m}/physics/kerr/shadow.ts`, `${m}/KerrMaterial.ts`, `${m}/rendering/kerrShader.ts`, `${m}/labels.ts`].map(code),
  '## Partie 3. Scripts de mesure', ...['research/accretion/stage.js', ...['converge', 'flicker', 'straight', 'loose', 'report'].map((f) => `research/kerr/d31/${f}.mjs`), 'research/kerr/d3/lost.mjs', 'research/kerr/d3/summary.mjs'].map(code),
  '## Partie 4. Tests', ...['tests/unit/kerr-coherence.test.ts', 'tests/unit/kerr-measures.test.ts', 'tests/unit/kerr-shader.test.ts'].map(code),
  '## Partie 5. Textes', ...['src/knowledge/atlas/blackHoles.ts', 'src/knowledge/atlas/cosmos.ts', 'src/knowledge/atlas/relativity.ts', `${m}/content/fr.ts`, `${m}/content/en.ts`].map(code),
  '## Partie 6. Obtenir cette version dans Codespaces', lower(lower(read('docs/CODESPACES.md'))),
  '## Partie 7. Données brutes', ...results('flicker'), ...results('finer'), ...results('converge'), ...results('straight'), data('research/kerr/d3/results/lost-summary.json'), '### Scintillement de D.3, données d\'origine', ...readdirSync(new URL('kerr/d3/results/', import.meta.url)).filter((f) => f.startsWith('flicker-')).map((f) => data(`research/kerr/d3/results/${f}`)), text('research/kerr/d31/results/loose-before.txt'), text('research/kerr/d31/results/loose-after.txt'),
];
writeFileSync(process.argv[2], `${parts.join('\n\n')}\n`);
