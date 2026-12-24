/**
 * Licence notices of what the build really ships.
 *
 * Every npm package whose code, style or font enters the bundle is listed from the bundle itself, not
 * from package.json. The result is kept in the repository (THIRD_PARTY_NOTICES) and copied into the
 * build. When a dependency changes, the build fails until `npm run notices` has been run and the new
 * licence read: a notice is never missing by accident.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import type { Plugin } from 'vite';

const FILE = 'THIRD_PARTY_NOTICES';
const LIST = 'src/data/packages.json';
/** Tools that write a few lines of their own into the bundle. */
const RUNTIMES = ['node_modules/vite', 'node_modules/rolldown'];

interface Manifest {
  name: string;
  version: string;
  license?: string;
  author?: string | { name?: string };
  homepage?: string;
  repository?: string | { url?: string };
}

const packageOf = (id: string): string | null => {
  const at = id.lastIndexOf('node_modules/');
  if (at < 0) return null;
  const [scope = '', name = ''] = id.slice(at + 13).split('/');
  return id.slice(0, at + 13) + (scope.startsWith('@') ? `${scope}/${name}` : scope);
};

function read(folder: string) {
  const m = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')) as Manifest;
  const own = readdirSync(folder).find((f) => /^(licen[cs]e|copying)/i.test(f));
  // Some packages forget their licence file: it was then copied from their official repository.
  const kept = join(import.meta.dirname, 'licenses', `${m.name.replace('/', '__')}.txt`);
  const file = own ? join(folder, own) : existsSync(kept) ? kept : null;
  // Vite appends the licences of its own tools, none of which is shipped.
  const text = file ? (readFileSync(file, 'utf8').split('# Licenses of bundled dependencies')[0] ?? '').trim() : '';
  const repository = typeof m.repository === 'string' ? m.repository : (m.repository?.url ?? '');
  const url = m.homepage ?? repository;
  return {
    name: m.name,
    version: m.version,
    license: m.license ?? 'UNKNOWN',
    copyright: /^.*copyright.*\d{4}.*$/im.exec(text)?.[0].trim() ?? '',
    url: url.replace(/^git\+/, '').replace(/\.git$/, ''),
    text,
  };
}

export function notices(): Plugin {
  let root = '';
  return {
    name: 'aether:notices',
    apply: 'build',
    configResolved: (config) => void (root = config.root),
    generateBundle(_, bundle) {
      // Only what is left after tree shaking, and style sheets, which bring the fonts.
      const shipped = Object.values(bundle).flatMap((o) => (o.type === 'chunk' ? Object.entries(o.modules).filter(([, m]) => m.renderedLength > 0).map(([id]) => id) : []));
      const styles = [...this.getModuleIds()].filter((id) => /\.css(\?|$)/.test(id));
      // Fonts taken file by file from a package leave no other trace than their origin.
      const files = Object.values(bundle).flatMap((o) => (o.type === 'asset' ? o.originalFileNames : []));
      const folders = new Set([...shipped, ...styles, ...files.map((f) => join(root, f))].map((id) => packageOf(id.split('?')[0] ?? '')).filter((f) => f !== null));
      for (const r of RUNTIMES) if (existsSync(join(root, r))) folders.add(join(root, r));
      const packages = [...folders].filter((f) => existsSync(join(f, 'package.json'))).map(read).toSorted((a, b) => a.name.localeCompare(b.name, 'en'));
      const silent = packages.filter((p) => !p.text);
      const text = [
        'THIRD-PARTY NOTICES',
        '',
        'AETHER includes the works below. Each stays under its own licence, reproduced in full.',
        'This file does not grant any right on AETHER itself: all rights reserved until its founder decides otherwise.',
        '',
        '='.repeat(80),
        'HYG Database v4.1',
        'David Nash (astronexus), https://codeberg.org/astronexus/hyg',
        'Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)',
        'https://creativecommons.org/licenses/by-sa/4.0/legalcode',
        '',
        'Changes made: stars down to magnitude 8 were selected, the Sun removed, right ascension and',
        'declination turned into unit vectors, five values kept per star, a solar colour index given to the 112',
        'stars that have none, and the whole packed as base64 text.',
        'The adapted file, assets/stars.txt, is offered under the same licence, CC BY-SA 4.0.',
        '',
        '='.repeat(80),
        'Recorded instruments: VSCO 2 Community Edition and Versilian Community Sample Library (VCSL)',
        'Versilian Studios LLC, Sam Gossner, https://github.com/sgossner/VSCO-2-CE and https://github.com/sgossner/VCSL',
        'CC0 1.0 Universal, https://creativecommons.org/publicdomain/zero/1.0/legalcode',
        'No notice is required. They are credited because their authors ask for it. Notes were trimmed, tuned,',
        'transposed and mixed into the music, the ambience and the interface sounds of AETHER.',
        '',
        '='.repeat(80),
        'AETHER Figures, derived from Poppins',
        'https://github.com/itfoundry/Poppins',
        'License: SIL OFL 1.1, whose text is given below with Poppins.',
        'Changes made: figures set on one width; superscripts, subscripts and signs drawn from its glyphs.',
        '',
        '='.repeat(80),
        'KaTeX fonts',
        'https://github.com/KaTeX/katex-fonts',
        'License: SIL OFL 1.1, as written inside the font files; the package that carries them is under MIT.',
        '',
        readFileSync(join(import.meta.dirname, 'licenses/katex-fonts.txt'), 'utf8').trim(),
        '',
        ...packages.flatMap((p) => ['='.repeat(80), `${p.name} ${p.version}`, p.url, `License: ${p.license}`, '', p.text || 'No licence file in the package.', '']),
      ].join('\n');
      const list = `${JSON.stringify(packages.map(({ name, version, license, copyright, url }) => ({ name, version, license, copyright, url })), null, 2)}\n`;
      const [file, json] = [join(root, FILE), join(root, LIST)];
      if (process.env.UPDATE_NOTICES) {
        writeFileSync(file, text);
        writeFileSync(json, list);
        this.warn(`${packages.length} packages written to ${relative(dirname(file), file)}; without a licence file: ${silent.map((p) => p.name).join(', ') || 'none'}`);
      } else if (!existsSync(file) || readFileSync(file, 'utf8') !== text || readFileSync(json, 'utf8') !== list) {
        this.error('THIRD_PARTY_NOTICES no longer matches what is bundled. Run "npm run notices", then read the difference.');
      }
      this.emitFile({ type: 'asset', fileName: `${FILE}.txt`, source: text });
    },
  };
}
