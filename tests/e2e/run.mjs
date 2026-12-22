// End-to-end tests on the production build, with software WebGL.
//   npm run build && npm run test:e2e [-- part of a scenario name]
// E2E_WORKERS: how many at once, 3 by default. E2E_SHARD=2/3 runs the second third of them.
import { existsSync } from 'node:fs';
import { preview } from 'vite';
import { scenarios } from './scenarios.mjs';

if (!existsSync(new URL('../../dist/index.html', import.meta.url))) {
  console.error('No build found: run "npm run build" first.');
  process.exit(1);
}
const WORKERS = Number(process.env.E2E_WORKERS ?? 3);
const [shard, shards] = (process.env.E2E_SHARD ?? '1/1').split('/').map(Number);
const filter = new RegExp(process.argv[2] ?? "", "i");
const queue = Object.entries(scenarios).filter(([name], i) => i % shards === shard - 1 && filter.test(name));
const server = await preview({ preview: { port: 4183, strictPort: true }, logLevel: 'error' });
let failures = 0;

async function worker() {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [name, run] = next;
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
await server.close();
console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
