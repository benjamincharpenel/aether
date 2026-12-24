/** One file for an independent review of RESONANCE 0. Usage: consolidate-r0.mjs OUT */
import { readFileSync, writeFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').trim();
const code = (f, lang = 'ts') => `### \`${f}\`\n\n\`\`\`${lang}\n${read(f)}\n\`\`\``;
const lower = (text) => text.replace(/^(#+) /gm, '#$1 ').replace(/\]\((?!http)[^)]+\)/g, ']');
const gap = (id) => lower(new RegExp(`### ${id}\\.[\\s\\S]*?(?=\\n### |\\n## )`).exec(read('docs/CHARTER_GAPS.md'))[0]);
const { version, release } = JSON.parse(read('package.json'));
const parts = [
  `# AETHER, ${release.name}, ${release.phase}, v${version} : dossier de revue`,
  'Un seul fichier : le rapport, l’état du son, les écarts, puis le code et les résultats. Les captures sont jointes à part. **Les fichiers musicaux ne sont pas joints.**',
  '## Partie 1. Rapport', lower(read('docs/RESONANCE_0.md')),
  '## Partie 2. Le son : fichiers, playlist, mixage, transitions', lower(read('docs/AUDIO.md')),
  '## Partie 3. Écarts', ...['E-20', 'E-24', 'E-25', 'E-26'].map(gap),
  '## Partie 4. Le moteur du son', ...['data/music', 'data/recordings', 'core/audio/Playlist', 'core/audio/SoundEngine', 'core/audio/LongPlayer', 'core/audio/transport', 'core/audio/types', 'hooks/useSound'].map((f) => code(`src/${f}.ts`)),
  '## Partie 5. L’exclusion des morceaux', code('tools/music.ts'), code('vite.config.ts'), code('scripts/measure-music.mjs', 'js'), lower(read('music/README.md')),
  '## Partie 6. L’interface', code('src/components/shell/SoundPanel.tsx', 'tsx'), code('src/components/shell/sound.module.css', 'css'), code('src/components/shell/SoundSettings.tsx', 'tsx'),
  '## Partie 7. E-24', code('src/modules/singularity/physics/kerr/observer.ts'), code('tests/unit/kerr-coherence.test.ts'), code('research/kerr/d/incoherent.mjs', 'js'), code('research/kerr/d/results/incoherent-before.txt', 'text'), code('research/kerr/d/results/incoherent-after.txt', 'text'),
  '## Partie 8. Tests du son', code('tests/unit/playlist.test.ts'), code('tests/e2e/music.mjs', 'js'), code('tests/unit/resonance.test.ts'),
  '## Partie 9. Codespaces', lower(read('docs/CODESPACES.md')), code('.devcontainer/devcontainer.json', 'json'),
];
writeFileSync(process.argv[2], `${parts.join('\n\n')}\n`);
