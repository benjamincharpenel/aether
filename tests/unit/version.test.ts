import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, describe, expect, it } from 'vitest';
import { VersionDetails, VersionMark } from '@/components/shell/VersionMark';
import { versionLines, versionText } from '@/components/shell/versionText';
import { BUILD, channelOf, VERSION, type BuildInfo } from '@/core/version';
import { en } from '@/i18n/en';
import { fr } from '@/i18n/fr';
import { next } from '../../scripts/release.mjs';
import { buildInfo } from '../../tools/build-info';

const manifest = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string; release: { name: string; phase: string } };
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8')) as { version: string; packages: Record<string, { version: string }> };
const FIELDS = ['commit', 'date', 'kind', 'modified', 'name', 'phase', 'version'];
const SAMPLE: BuildInfo = { version: '0.3.0-dev.6', name: 'SINGULARITY II', phase: 'ACCRETION C.2.1', commit: '1234567', modified: false, date: '2026-12-24T14:05:00.000Z', kind: 'local' };

/** A folder outside any repository, with the manifest and nothing else. */
const bare = mkdtempSync(join(tmpdir(), 'aether-'));
writeFileSync(join(bare, 'package.json'), JSON.stringify(manifest));
const git = (...args: string[]): string => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', '-c', 'commit.gpgsign=false', ...args], { cwd: bare, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
afterAll(() => rmSync(bare, { recursive: true }));

describe('version', () => {
  it('is written in one place, in a form that sorts', () => {
    expect(manifest.version).toMatch(/^\d+\.\d+\.\d+(-(dev|rc)\.[1-9]\d*)?$/);
    expect([lock.version, lock.packages['']?.version, VERSION]).toEqual([manifest.version, manifest.version, manifest.version]);
    expect([BUILD.name, BUILD.phase]).toEqual([manifest.release.name, manifest.release.phase]);
  });

  it('says by itself whether it is stable', () => {
    expect(['0.3.0-dev.6', '0.3.0-rc.1', '0.3.0'].map(channelOf)).toEqual(['development', 'candidate', 'stable']);
  });

  it('moves forward one step at a time, and only when asked', () => {
    expect(next('0.3.0-dev.6', 'dev')).toBe('0.3.0-dev.7');
    expect(next('0.3.0-dev.9', 'dev')).toBe('0.3.0-dev.10');
    expect(next('0.3.0-dev.7', 'rc')).toBe('0.3.0-rc.1');
    expect(next('0.3.0-rc.1', 'rc')).toBe('0.3.0-rc.2');
    expect(next('0.3.0-rc.2', 'stable')).toBe('0.3.0');
    expect(next('0.3.0', '0.4.0-dev.1')).toBe('0.4.0-dev.1');
    for (const [from, step] of [['0.3.0-dev.6', 'stable'], ['0.3.0-rc.1', 'dev'], ['0.3.0', 'dev'], ['0.3', 'dev']] as const) expect(() => next(from, step)).toThrow();
    // Nothing that runs often calls it.
    const { scripts } = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> };
    expect(Object.entries(scripts).filter(([, command]) => command.includes('release')).map(([name]) => name)).toEqual(['release']);
  });
});

describe('build information', () => {
  it('admits what it does not know, without Git', () => {
    const none = (): null => null;
    const info = buildInfo(bare, 'build', {}, none, Date.UTC(2026, 11, 24, 14, 5));
    expect(info).toEqual({ ...SAMPLE, version: manifest.version, ...manifest.release, commit: null, modified: null });
    for (const words of [fr.version, en.version]) expect(versionText(info, words, 'fr')).toContain(words.unknown);
  });

  it('takes a commit given beside an archive, if it looks like one', () => {
    const none = (): null => null;
    expect(buildInfo(bare, 'build', { GITHUB_SHA: '0123456789abcdef0123456789abcdef01234567' }, none).commit).toBe('0123456');
    expect(buildInfo(bare, 'build', { AETHER_COMMIT: '/home/someone; rm' }, none).commit).toBeNull();
  });

  it('never borrows the commit of the repository around it', () => {
    const around = (...args: string[]): string => (args.includes('--show-toplevel') ? '/' : '7654321');
    expect(buildInfo(bare, 'build', {}, around)).toMatchObject({ commit: null, modified: null });
  });

  it('reads a real repository, even cut from its history, and sees a changed file', () => {
    git('init', '-q');
    // Before the first commit there is nothing to name.
    expect(buildInfo(bare, 'build', {}).commit).toBeNull();
    git('add', '.');
    git('commit', '-qm', 'one');
    const commit = git('rev-parse', '--short=7', 'HEAD');
    expect(buildInfo(bare, 'build', {})).toMatchObject({ commit, modified: false });
    writeFileSync(join(bare, 'note.txt'), 'changed');
    expect(buildInfo(bare, 'build', {})).toMatchObject({ commit, modified: true });
    const shallow = join(bare, 'shallow');
    git('clone', '-q', '--depth', '1', `file://${bare}`, shallow);
    expect(buildInfo(shallow, 'build', {})).toMatchObject({ commit, modified: false });
  });

  it('names the kind of build, and can be made twice the same', () => {
    const kind = (command: 'build' | 'serve', env: Record<string, string>): string => buildInfo(bare, command, env, () => null).kind;
    expect([kind('serve', {}), kind('build', {}), kind('build', { CI: 'true' }), kind('build', { CI: 'true', AETHER_BUILD: 'preview' })]).toEqual(['server', 'local', 'ci', 'preview']);
    expect(buildInfo(bare, 'build', { SOURCE_DATE_EPOCH: '1766584800' }, () => null).date).toBe('2025-12-24T14:00:00.000Z');
  });

  it('gives away nothing about the machine or its user', () => {
    const secret = 'SECRET-VALUE';
    const info = buildInfo(process.cwd(), 'build', { ...process.env, API_KEY: secret, USER: secret });
    expect(Object.keys(info).toSorted()).toEqual(FIELDS);
    expect(Object.keys(BUILD).toSorted()).toEqual(FIELDS);
    const text = JSON.stringify([info, BUILD]) + versionText(info, fr.version, 'fr');
    for (const hidden of [secret, homedir(), process.cwd(), '@']) expect(text).not.toContain(hidden);
    if (info.commit !== null) expect(info.commit).toMatch(/^[0-9a-f]{7,12}$/);
  });
});

describe('version on screen', () => {
  it('says the same facts in both languages', () => {
    expect(versionText(SAMPLE, fr.version, 'fr')).toBe('AETHER\nVersion\u00a0: v0.3.0-dev.6\nStatut\u00a0: En développement\nNom\u00a0: SINGULARITY II\nPhase\u00a0: ACCRETION C.2.1\nCommit\u00a0: 1234567\nCompilée le\u00a0: 2026-12-24 14:05 UTC\nCompilation\u00a0: Compilation locale optimisée');
    expect(versionText({ ...SAMPLE, modified: true, kind: 'server' }, en.version, 'en')).toBe('AETHER\nVersion: v0.3.0-dev.6\nStatus: In development\nName: SINGULARITY II\nPhase: ACCRETION C.2.1\nCommit: 1234567, modified since\nServer started on: 2026-12-24 14:05 UTC\nBuild: Development server, not optimised');
    const ids = (words: typeof fr.version): string[] => versionLines(SAMPLE, words, String).map((l) => l.id);
    expect(ids(en.version)).toEqual(ids(fr.version));
  });

  it('is permanent before publication, and leaves a stable version in peace', () => {
    const mark = (version: string): string => renderToStaticMarkup(createElement(VersionMark, { info: { ...SAMPLE, version } }));
    expect(mark('0.3.0-dev.6')).toMatch(/Development version • <\/span>.*v0\.3\.0-dev\.6/);
    expect(mark('0.3.0-rc.1')).toContain('Release candidate • ');
    expect(mark('0.3.0')).toBe('');
    // Still found in the settings.
    const details = renderToStaticMarkup(createElement(VersionDetails, { info: { ...SAMPLE, version: '0.3.0' } }));
    expect(details).toContain('v0.3.0<');
    expect(details).toContain('Stable version');
    // An optimised build of a development version does not call itself a production.
    for (const words of [fr.version, en.version]) expect(JSON.stringify(words)).not.toMatch(/[Pp]roduction/);
    expect(details).not.toContain('evelopment');
  });
});
