/** Raw pictures for the figures: production, and the Kerr prototype. Writes results/pictures-*.bin (float32 rgb). */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { ingredients, PAGE } from './scene.mjs';

const here = new URL('.', import.meta.url);
const data = await ingredients();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('page:', e.message));
await page.addScriptTag({ content: readFileSync(new URL('runner.js', here), 'utf8') + PAGE });
await page.evaluate((d) => { window.kerr.start(); window.s = window.kerrScene(d); window.d = d; }, data);
const size = [480, 300];
const list = [
  ['production', 0, 82, {}], ['mino', 0, 82, {}], ['schild', 0.9, 82, {}], ['mino', 0.5, 82, {}], ['mino', 0.9, 82, {}], ['mino', 0.998, 82, {}], ['mino', -0.9, 82, {}],
  ['mino', 0, 60, { uGrid: 1, uDisk: 0 }], ['mino', 0.998, 90, { uGrid: 1, uDisk: 0 }],
];
const index = [];
for (const [name, a, polar, more] of list) {
  const t = Date.now();
  const pixels = await page.evaluate(([name, a, polar, more, size]) => {
    const k = window.kerr, s = window.s;
    const v = k.view((polar * Math.PI) / 180, 23, ...size);
    const to = k.target(...size);
    const extra = name === 'production' ? { uRayStep: 0.08, uMaxSteps: 220 } : name === 'mino' ? s.kerrValues(a, 0.05, 256) : s.kerrValues(a, 0.05, 256);
    k.draw(k.program(name, window.d.shaders[name]), { ...s.base, ...v, ...extra, ...more }, to);
    const px = k.read(to);
    let text = '';
    const bytes = new Uint8Array(px.buffer);
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(text);
  }, [name, a, polar, more, size]);
  const file = `picture-${index.length}.bin`;
  writeFileSync(new URL('../results/' + file, here), Buffer.from(pixels, 'base64'));
  index.push({ file, name, a, polar, ...more, size });
  console.log(name, a, polar, ((Date.now() - t) / 1000).toFixed(1) + ' s');
}
writeFileSync(new URL('../results/pictures.json', here), JSON.stringify(index));
await browser.close();
