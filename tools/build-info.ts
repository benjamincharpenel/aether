/**
 * What the application says about itself: version, commit, date and kind of build.
 *
 * Only the fields below ever reach the browser. Nothing is guessed: without Git the commit is null,
 * and the interface says that it is not available. docs/ARCHITECTURE.md gives the convention.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import type { BuildInfo } from '../src/core/version.ts';

type Env = Record<string, string | undefined>;
type Git = (...args: string[]) => string | null;

const gitIn = (root: string): Git => (...args) => {
  try {
    return execFileSync('git', ['--no-optional-locks', ...args], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};

/** Copied without its history into another repository, a folder must not borrow the commit of that one. */
const isOwn = (root: string, git: Git): boolean => {
  const top = git('rev-parse', '--show-toplevel');
  return top !== null && top !== '' && realpathSync(top) === realpathSync(root);
};

export function buildInfo(root: string, command: 'build' | 'serve', env: Env = process.env, git: Git = gitIn(root), now = Date.now()): BuildInfo {
  const { version, release } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { version: string; release: { name: string; phase: string } };
  const own = isOwn(root, git);
  // A host may build from an archive and give the commit beside it.
  const given = [env.AETHER_COMMIT, env.GITHUB_SHA].find((c) => c !== undefined && /^[0-9a-f]{7,40}$/.test(c));
  const commit = (own ? git('rev-parse', '--short=7', 'HEAD') : null) ?? given?.slice(0, 7) ?? null;
  const status = own ? git('status', '--porcelain') : null;
  // The same moment can be asked for, to make the same build twice: reproducible-builds.org.
  const epoch = Number(env.SOURCE_DATE_EPOCH);
  return {
    version,
    name: release.name,
    phase: release.phase,
    commit,
    modified: status === null ? null : status !== '',
    date: new Date(env.SOURCE_DATE_EPOCH && Number.isFinite(epoch) ? epoch * 1000 : now).toISOString(),
    kind: command === 'serve' ? 'server' : env.AETHER_BUILD === 'preview' || env.AETHER_BUILD === 'private' ? env.AETHER_BUILD : env.CI ? 'ci' : 'local',
  };
}
