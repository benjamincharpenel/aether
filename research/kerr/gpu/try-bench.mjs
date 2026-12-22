/** Opens bench.html here, small and in software: checks that the page works. Its times mean nothing for a real card. */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const here = new URL('.', import.meta.url);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
page.on('pageerror', (e) => { console.log('page:', e.message); process.exitCode = 1; });
await page.goto(new URL('bench.html?quick', here).href);
await page.click('#go');
await page.waitForFunction(() => document.querySelector('#state').textContent.startsWith('Terminé'), null, { timeout: 90_000 });
const result = await page.evaluate(() => result);
writeFileSync(new URL('../results/bench-software.json', here), JSON.stringify(result, null, 1));
for (const m of result.measures) console.log(m.error ?? `${m.name} | ${m.view} | ${m.median.toFixed(1)} ms (${m.fastest?.toFixed(1)} à ${m.slowest?.toFixed(1)})`);
if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
await browser.close();
