/** One file for an independent review of phase D.3. Usage: consolidate-d3.mjs OUT */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').trim();
const code = (f) => `### \`${f}\`\n\n\`\`\`${{ mjs: 'js', js: 'js', glsl: 'glsl', tsx: 'tsx' }[f.split('.').at(-1)] ?? 'ts'}\n${read(f)}\n\`\`\``;
const lower = (text) => text.replace(/^(#+) /gm, '#$1 ').replace(/!\[([^\]]*)\]\([^)]*figures\/([^)]+)\)/g, '*[Figure jointe : $1, `$2`]*').replace(/\]\((?!http)[^)]+\)/g, ']');
const round = (k, v) => (typeof v === 'number' ? Number(v.toPrecision(3)) : v);
const data = (f) => `### \`${f}\`\n\n\`\`\`json\n${JSON.stringify(JSON.parse(read(f)), round)}\n\`\`\``;
const results = (kind) => readdirSync(new URL('kerr/d3/results/', import.meta.url)).filter((f) => f.startsWith(kind)).map((f) => data(`research/kerr/d3/results/${f}`));
const { version, release } = JSON.parse(read('package.json'));
const m = 'src/modules/singularity';
const parts = [
  `# AETHER, ${release.name}, ${release.phase}, v${version} : dossier de revue`,
  'Un seul fichier : le rapport, puis le code complet et les résultats. Les images sont jointes à part.',
  '## Partie 1. Rapport', lower(read('docs/singularity-ii/KERR_D3.md')),
  '## Partie 2. Le moteur', ...['src/shaders/kerr.frag.glsl', 'src/shaders/kerr-gas.glsl', 'src/shaders/kerr-rays.glsl', `${m}/KerrMaterial.ts`, `${m}/rendering/kerrView.ts`, `${m}/rendering/brightness.ts`, `${m}/BlackHoleScene.tsx`, `${m}/engine.ts`].map(code),
  '## Partie 3. E-24', ...[`${m}/physics/kerr/observer.ts`, 'tests/unit/kerr-coherence.test.ts', 'research/kerr/d/incoherent.mjs'].map(code), `### \`incoherent-after.txt\`\n\n\`\`\`\n${read('research/kerr/d/results/incoherent-after.txt')}\n\`\`\``,
  '## Partie 4. Bord du disque, mesures, repères', ...[`${m}/diskEdge.ts`, `${m}/derived.ts`, `${m}/physics/kerr/measures.ts`, `${m}/useSeen.ts`, `${m}/labels.ts`, `${m}/Annotations.tsx`, `${m}/Telemetry.tsx`, `${m}/live.ts`].map(code),
  '## Partie 5. Interface', ...[`${m}/panel/Rotation.tsx`, `${m}/panel/ExperimentTab.tsx`, `${m}/panel/ObserveTab.tsx`, 'src/components/shell/LightPicker.tsx', `${m}/content/fr.ts`].map(code),
  '## Partie 6. Mesures', ...['research/accretion/stage.js', ...['open', 'counter', 'lost', 'converge', 'flicker'].map((f) => `research/kerr/d3/${f}.mjs`), 'research/reference/kerr.mjs'].map(code),
  '## Partie 7. Tests', ...['tests/unit/kerr-measures.test.ts', 'tests/unit/labels.test.ts', 'tests/unit/kerr-shader.test.ts'].map(code),
  '## Partie 8. Résultats', ...['counter', 'converge', 'flicker'].flatMap(results), data('research/reference/kerr.json'), data('research/kerr/d3/results/lost-summary.json'),
];
writeFileSync(process.argv[2], `${parts.join('\n\n')}\n`);
