/** One file for an independent review of phase C.2.1: report, checklist, code and results. Usage: consolidate-c21.mjs OUT */
import { readFileSync, writeFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').trim();
const code = (f, lang = 'ts') => `### \`${f}\`\n\n\`\`\`${lang}\n${read(f)}\n\`\`\``;
const lower = (text) => text.replace(/^(#+) /gm, '#$1 ').replace(/\]\((?!http)[^)]+\)/g, ']');
const gap = (id) => lower(new RegExp(`### ${id}\\.[\\s\\S]*?(?=\\n### |\\n## )`).exec(read('docs/CHARTER_GAPS.md'))[0]);
const section = (f, title) => lower(new RegExp(`## ${title}[\\s\\S]*?(?=\\n## |$)`).exec(read(f))[0]);
const { version, release } = JSON.parse(read('package.json'));
const kerr = 'src/modules/singularity/physics/kerr';
const parts = [
  `# AETHER, ${release.name}, ${release.phase}, v${version} : dossier de revue`,
  'Un seul fichier : le rapport, la liste des essais matériels, les écarts, puis le code modifié et les résultats.',
  '## Partie 1. Rapport', lower(read('docs/singularity-ii/C21.md')),
  '## Partie 2. Essais matériels avant publication', section('docs/RELEASE_CHECKLIST.md', 'Essais sur les machines'),
  '## Partie 3. Version', section('docs/ARCHITECTURE.md', 'Version'),
  '## Partie 4. Écarts', gap('E-13'), gap('E-17'), gap('E-22'),
  '## Partie 5. Code scientifique modifié', ...['metric', 'observer', 'shadow'].map((f) => code(`${kerr}/${f}.ts`)),
  '## Partie 6. Référence et tests d’E-22', code('research/kerr/b/edges.py', 'python'), code('research/kerr/b/near-horizon.mjs', 'js'), code('research/kerr/b/rounding.py', 'python'), code('tests/unit/kerr-horizon.test.ts'), code('research/kerr/b/results/near-horizon.json', 'json'), code('research/kerr/b/results/rounding.json', 'json'),
  '## Partie 7. Hautes lumières, table, stabilité', code('research/accretion/highlights.py', 'python'), code('research/accretion/local.mjs', 'js'), `### Fonctions ajoutées à \`research/accretion/stage.js\`\n\n\`\`\`js\n${read('research/accretion/stage.js').split('// --- Phase C.2.1')[1].replace(/^/, '// --- Phase C.2.1')}\n\`\`\``, code('tests/unit/diskMaterial.test.ts'),
  code('research/accretion/results/highlights.json', 'json'), ...['1-face-3', '3-pres-3', '4-haut-3', '6-tranche-3'].map((v) => code(`research/accretion/results/whites-${v}.json`, 'json')), ...['gas', 'edge', 'approach', 'orbit', 'approach-fine', 'orbit-fine'].map((v) => code(`research/accretion/results/motion-${v}.json`, 'json')),
  '## Partie 8. Version affichée, code', ...['tools/build-info.ts', 'src/core/version.ts', 'src/components/shell/versionText.ts', 'tests/unit/version.test.ts'].map((f) => code(f)), code('src/components/shell/VersionMark.tsx', 'tsx'), code('scripts/release.mjs', 'js'),
];
writeFileSync(process.argv[2], `${parts.join('\n\n')}\n`);
