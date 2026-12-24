/**
 * Gives the next version its number. Run by hand, once per delivery, never by a test, a build or a server.
 *
 *   npm run release -- dev "ACCRETION C.2.2"        0.3.0-dev.6 → 0.3.0-dev.7
 *   npm run release -- rc  "RELEASE CANDIDATE"      0.3.0-dev.7 → 0.3.0-rc.1
 *   npm run release -- stable "RELEASE"             0.3.0-rc.1  → 0.3.0
 *   npm run release -- 0.4.0-dev.1 "PHASE A" "NAME"  opens the next cycle
 *
 * Changes package.json and package-lock.json, and nothing else: no commit, no tag, no publication.
 */
import { readFileSync, writeFileSync } from 'node:fs';

export function next(version, step) {
  const m = /^(\d+\.\d+\.\d+)(?:-(dev|rc)\.(\d+))?$/.exec(version);
  if (!m) throw new Error(`Not a version of AETHER: ${version}`);
  const [, base, channel, number] = m;
  if (/^\d+\.\d+\.\d+-dev\.1$/.test(step)) return step;
  if (!channel) throw new Error(`${version} is stable: open a new cycle, for instance 0.4.0-dev.1`);
  if (step === 'stable' && channel === 'rc') return base;
  if (step === 'rc') return `${base}-rc.${channel === 'rc' ? Number(number) + 1 : 1}`;
  if (step === 'dev' && channel === 'dev') return `${base}-dev.${Number(number) + 1}`;
  throw new Error(`From ${version}, "${step}" is not a step forward`);
}

if (import.meta.main ?? process.argv[1]?.endsWith('release.mjs')) {
  const [step, phase, name] = process.argv.slice(2);
  if (!step || !phase) throw new Error('Usage: npm run release -- dev|rc|stable|X.Y.Z-dev.1 "PHASE" ["NAME"]');
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
  const from = manifest.version;
  manifest.version = next(from, step);
  manifest.release = { name: name ?? manifest.release.name, phase };
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  lock.version = lock.packages[''].version = manifest.version;
  writeFileSync('package.json', `${JSON.stringify(manifest, null, 2)}\n`);
  writeFileSync('package-lock.json', `${JSON.stringify(lock, null, 2)}\n`);
  console.log(`${from} → ${manifest.version}, ${manifest.release.name}, ${phase}`);
}
