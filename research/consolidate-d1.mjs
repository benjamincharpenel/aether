/** One file for an independent review of phase D.1: report, gaps, code and results. Usage: consolidate-d1.mjs OUT */
import { readFileSync, writeFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').trim();
const code = (f, lang = 'ts') => `### \`${f}\`\n\n\`\`\`${lang}\n${read(f)}\n\`\`\``;
const lower = (text) => text.replace(/^(#+) /gm, '#$1 ').replace(/!\[([^\]]*)\]\([^)]*figures\/([^)]+)\)/g, '*[Figure jointe : $1, `$2`]*').replace(/\]\((?!http)[^)]+\)/g, ']');
const gap = (id) => lower(new RegExp(`### ${id}\\.[\\s\\S]*?(?=\\n### |\\n## )`).exec(read('docs/CHARTER_GAPS.md'))[0]);
const { version, release } = JSON.parse(read('package.json'));
const module = 'src/modules/singularity';
const results = JSON.parse(read('research/kerr/d/results/matrix.json'));
// The whole matrix weighs a megabyte: what is summed up, the largest errors, and one line per configuration.
const short = { pixelRad: results.pixel, verdict: results.verdict, shader: results.shader, cpu: { main: results.cpu.main }, horizonBands: results.horizonBands, largest: results.largest, largestOnDisk: results.largestOnDisk };
const round = (k, v) => (typeof v === 'number' ? Number(v.toPrecision(4)) : v);
const parts = [
  `# AETHER, ${release.name}, ${release.phase}, v${version} : dossier de revue`,
  'Un seul fichier : le rapport, les écarts, les conventions, puis le code complet et les résultats. Les figures sont jointes à part.',
  '## Partie 1. Rapport', lower(read('docs/singularity-ii/KERR_D1.md')),
  '## Partie 2. Écarts', gap('E-17'), gap('E-22'), gap('E-23'),
  '## Partie 3. Conventions', lower(read('docs/singularity-ii/CONVENTIONS.md')),
  '## Partie 4. Le shader', code('src/shaders/kerr-rays.glsl', 'glsl'), code('src/shaders/kerr-gas.glsl', 'glsl'), code('src/shaders/kerr.frag.glsl', 'glsl'),
  '## Partie 5. Ce que le processeur prépare', ...['rendering/kerrView', 'rendering/kerrShader', 'KerrMaterial', 'diagnostic', 'rendering/diskTable'].map((f) => code(`${module}/${f}.ts`)),
  '## Partie 6. Le double en TypeScript', ...['metric', 'observer', 'rays', 'shadow'].map((f) => code(`${module}/physics/kerr/${f}.ts`)), code('src/core/physics/kerrOrbits.ts'),
  '## Partie 7. E-23 : reproduction et tests', code('research/kerr/d/mismatch.mjs', 'js'), code('research/kerr/d/results/mismatch-before.txt', 'text'), code('research/kerr/d/results/mismatch-after.txt', 'text'), code('tests/unit/kerr-spin.test.ts'),
  '## Partie 8. Validation', code('research/kerr/d/validate.glsl', 'glsl'), code('research/kerr/d/shade.mjs', 'js'), code('research/kerr/d/checks.mjs', 'js'), code('research/kerr/d/fresh.py', 'python'), code('research/kerr/b/reference.py', 'python'), code('research/kerr/d/spin0.mjs', 'js'), code('tests/unit/kerr-shader.test.ts'),
  '## Partie 9. Résultats', `### Matrice, 36 000 rayons\n\n\`\`\`json\n${JSON.stringify(short, round, 1)}\n\`\`\``, lower(read('research/kerr/d/results/matrix.md')),
  ...['checks', 'spin0', 'time', 'motion-gas', 'motion-spin', 'motion-orbit-0', 'motion-approach-0'].map((f) => `### \`${f}.json\`\n\n\`\`\`json\n${JSON.stringify(JSON.parse(read(`research/kerr/d/results/${f}.json`)), round, 1)}\n\`\`\``),
];
writeFileSync(process.argv[2], `${parts.join('\n\n')}\n`);
