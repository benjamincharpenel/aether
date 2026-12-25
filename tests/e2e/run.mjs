// End-to-end tests on the production build, with software WebGL.
//   npm run build && npm run test:e2e [-- part of a scenario name]
//   npm run build:private first as well, to play the real compositions: the `music:` scenarios need them, and are
//   reported as NOT RUN without them.
// E2E_WORKERS: how many at once, 3 by default. E2E_SHARD=2/3 runs the second third of them.
import { existsSync } from 'node:fs';
import { preview } from 'vite';
import { musicScenarios } from './music.mjs';
import { rotationScenarios } from './rotation.mjs';
import { scenarios as common } from './scenarios.mjs';

if (!existsSync(new URL('../../dist/index.html', import.meta.url))) {
  console.error('No build found: run "npm run build" first.');
  process.exit(1);
}
const WORKERS = Number(process.env.E2E_WORKERS ?? 3);
const [shard, shards] = (process.env.E2E_SHARD ?? '1/1').split('/').map(Number);
const filter = new RegExp(process.argv[2] ?? "", "i");
const withMusic = existsSync(new URL('../../dist-private/index.html', import.meta.url));
const scenarios = { ...common, ...rotationScenarios, ...musicScenarios };
const queue = Object.entries(scenarios).filter(([name], i) => i % shards === shard - 1 && filter.test(name));
const serve = (outDir, port) => preview({ build: { outDir }, preview: { port, strictPort: true }, logLevel: 'error' });
const servers = [await serve('dist', 4183)];
if (withMusic) servers.push(await serve('dist-private', 4184));
let [failures, notRun] = [0, 0];

async function worker() {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [name, run] = next;
    if (name in musicScenarios && !withMusic) {
      notRun++;
      console.log(`  NOT RUN  ${name}`);
      continue;
    }
    const start = Date.now();
    try {
      await run();
      console.log(`  pass  ${name} (${((Date.now() - start) / 1000).toFixed(1)} s)`);
    } catch (error) {
      failures++;
      console.log(`  FAIL  ${name}\n        ${error.message.replaceAll('\n', '\n        ')}`);
    }
  }
}
await Promise.all(Array.from({ length: WORKERS }, worker));
await Promise.all(servers.map((s) => s.close()));
if (notRun) console.log(`${notRun} not run: no private build here`);
console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
