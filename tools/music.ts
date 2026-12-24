/**
 * Which compositions a build may carry.
 *
 *   npm run dev              what is in the folder `music`, on this machine only
 *   npm run build            only what may be shared, that is nothing as long as the rights are not confirmed
 *   npm run build:private    everything, in `dist-private`, which says so and must not be published
 *
 * The default is the safe one, and it is checked twice: what is not listed is not asked for, and a file that
 * would get in by another road is recognised by its fingerprint and stops the build.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { COMPOSITIONS, mayBeShared, type Composition } from '../src/data/music.ts';

const NAME = 'virtual:aether-music';
export const PRIVATE = 'private';
export const PRIVATE_FOLDER = 'dist-private';

const fingerprint = (data: Uint8Array): string => createHash('sha256').update(data).digest('hex');

export interface Choice {
  root: string;
  command: 'build' | 'serve';
  mode: string;
  env?: Record<string, string | undefined>;
}

/** Compositions to include, and why others are left out. */
export function choose({ root, command, mode, env = process.env }: Choice, all: readonly Composition[] = COMPOSITIONS): { files: { id: string; path: string }[]; left: string[] } {
  if (mode === PRIVATE && (env.CI || env.AETHER_BUILD)) throw new Error('A private build carries music that may not be shared: it is made by hand, never by a service nor for a preview.');
  const files: { id: string; path: string }[] = [];
  const left: string[] = [];
  for (const piece of all) {
    const path = join(root, 'music', piece.file);
    if (command === 'build' && mode !== PRIVATE && !mayBeShared(piece)) left.push(`${piece.title}: rights not confirmed`);
    else if (!existsSync(path)) left.push(`${piece.title}: music/${piece.file} is not there`);
    else if (fingerprint(readFileSync(path)) !== piece.sha256) left.push(`${piece.title}: music/${piece.file} is not the approved file, see music/README.md`);
    else files.push({ id: piece.id, path });
  }
  return { files, left };
}

/** Names of the emitted files that are compositions nobody may share. */
export const smuggled = (files: readonly { fileName: string; source: string | Uint8Array }[], all: readonly Composition[] = COMPOSITIONS): string[] => {
  const forbidden = new Set(all.filter((p) => !mayBeShared(p)).map((p) => p.sha256));
  return files.filter((f) => typeof f.source !== 'string' && forbidden.has(fingerprint(f.source))).map((f) => f.fileName);
};

export function music(choice: Choice): Plugin {
  const { files, left } = choose(choice);
  return {
    name: 'aether:music',
    resolveId: (id) => (id === NAME ? `\0${NAME}` : null),
    load: (id) =>
      id === `\0${NAME}`
        ? [...files.map((f, i) => `import u${i} from ${JSON.stringify(`${f.path.replaceAll('\\', '/')}?url&no-inline`)};`), `export default { ${files.map((f, i) => `${JSON.stringify(f.id)}: u${i}`).join(', ')} };`].join('\n')
        : null,
    buildStart() {
      if (!process.env.VITEST) for (const why of left) this.info(`left out, ${why}`);
    },
    generateBundle(_, bundle) {
      if (choice.mode === PRIVATE) return;
      const found = smuggled(Object.values(bundle).filter((o) => o.type === 'asset'));
      if (found.length > 0) this.error(`music that may not be shared is in this build: ${found.join(', ')}`);
    },
  };
}
