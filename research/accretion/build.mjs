/** Writes compare.html: one file, no network, no installation. Built from the code of the application. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const here = new URL('.', import.meta.url);
const { output } = (await build({
  configFile: false, logLevel: 'error', root: fileURLToPath(new URL('../../', here)), publicDir: false,
  resolve: { alias: { '@': fileURLToPath(new URL('../../src', here)) } },
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { write: false, target: 'es2023', lib: { entry: fileURLToPath(new URL('page.js', here)), formats: ['iife'], name: 'aether' } },
}))[0];
const code = output.find((o) => o.type === 'chunk').code.replaceAll('</script', '<\\/script');
const html = readFileSync(new URL('page.html', here), 'utf8').replace('<!--script-->', () => `<script>${code}</script>`);
writeFileSync(new URL('compare.html', here), html);
console.log('compare.html', (html.length / 1024).toFixed(0), 'kB');
