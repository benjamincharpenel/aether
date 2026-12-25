/** One file for an independent review of phase D.2. Usage: consolidate-d2.mjs OUT */
import { readFileSync, writeFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').trim();
const code = (f, lang = 'ts') => `### \`${f}\`\n\n\`\`\`${lang}\n${read(f)}\n\`\`\``;
const lower = (text) => text.replace(/^(#+) /gm, '#$1 ').replace(/!\[([^\]]*)\]\([^)]*figures\/([^)]+)\)/g, '*[Figure jointe : $1, `$2`]*').replace(/\]\((?!http)[^)]+\)/g, ']');
const round = (k, v) => (typeof v === 'number' ? Number(v.toPrecision(3)) : v);
const data = (f) => `### \`${f}.json\`\n\n\`\`\`json\n${JSON.stringify(JSON.parse(read(`research/kerr/d2/results/${f}.json`)), round)}\n\`\`\``;
const { version, release } = JSON.parse(read('package.json'));
const m = 'src/modules/singularity';
const parts = [
  `# AETHER, ${release.name}, ${release.phase}, v${version} : dossier de revue`,
  'Un seul fichier : le rapport, puis le code complet et les résultats. Les images sont jointes à part.',
  '## Partie 1. Rapport', lower(read('docs/singularity-ii/KERR_D2.md')),
  '## Partie 2. Le shader', code('src/shaders/kerr.frag.glsl', 'glsl'), code('src/shaders/kerr-rays.glsl', 'glsl'), code('src/shaders/kerr-gas.glsl', 'glsl'),
  '## Partie 3. Éclat, repli, accès', ...['rendering/brightness', 'rendering/LightMeter', 'KerrMaterial', 'rendering/kerrShader', 'diagnostic'].map((f) => code(`${m}/${f}.ts`)), code(`${m}/BlackHoleScene.tsx`, 'tsx'),
  '## Partie 4. Mesures', ...['edge', 'motion', 'pictures', 'curves'].map((f) => code(`research/kerr/d2/${f}.mjs`, 'js')), code('research/accretion/stage.js', 'js'), code('tests/unit/kerr-shader.test.ts'),
  '## Partie 5. Résultats', ...['edge-face-0', 'edge-pres-0', 'edge-face-0.9', 'edge-pres-0.9', 'edge-tranche-0.9', 'edge-pres-0.998', 'edge-pres--0.9', 'motion-approach-0', 'motion-orbit-0', 'motion-approach', 'motion-orbit', 'motion-spin', 'motion-gas', 'doubt', 'brightness-0', 'brightness-0.5', 'brightness-0.9', 'brightness-0.998', 'brightness--0.9', 'time'].map(data),
];
writeFileSync(process.argv[2], `${parts.join('\n\n')}\n`);
