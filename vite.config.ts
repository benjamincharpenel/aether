import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { buildInfo } from './tools/build-info.ts';
import { music, PRIVATE, PRIVATE_FOLDER } from './tools/music.ts';
import { notices } from './tools/notices.ts';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** KaTeX lists each font in three formats; every browser with WebGL 2 reads the first one. */
const katexFonts: Plugin = {
  name: 'katex-woff2-only',
  enforce: 'pre',
  transform: (code, id) =>
    id.includes('katex') && id.endsWith('.css')
      ? { code: code.replace(/,url\([^)]+\.(?:woff|ttf)\) format\("(?:woff|truetype)"\)/g, ''), map: null }
      : null,
};

/** The two files of Poppins that every screen needs, asked for with the page rather than after its style sheet. */
const preloadFonts: Plugin = {
  name: 'aether:preload-fonts',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (_, { bundle }) =>
      Object.keys(bundle ?? {})
        .filter((file) => /poppins-latin-[45]00-/.test(file))
        .map((file) => ({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: true, href: `./${file}` }, injectTo: 'head' as const })),
  },
};

const CODESPACE = { host: '127.0.0.1', strictPort: true, allowedHosts: ['.app.github.dev'] };

export default defineConfig(({ command, mode }) => ({
  define: { __BUILD__: JSON.stringify(buildInfo(import.meta.dirname, command, mode === PRIVATE ? { ...process.env, AETHER_BUILD: PRIVATE } : process.env)) },
  // Relative base: the build can be served from any sub-path or static host.
  base: './',
  plugins: [react(), music({ root: import.meta.dirname, command, mode }), notices(), katexFonts, preloadFonts],
  // In a codespace, the page comes through an address of GitHub, that Vite must be told to answer. Elsewhere nothing changes.
  ...(process.env.CODESPACES === 'true' && { server: CODESPACE, preview: CODESPACE }),
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    outDir: mode === PRIVATE ? PRIVATE_FOLDER : 'dist',
    target: 'es2023',
    // A font written inside the style sheet would be refused by the security policy, and never cached apart.
    assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
    // three.js alone is ~700 kB minified; it is isolated in its own cacheable chunk.
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[\\/](three)[\\/]/, priority: 3 },
            { name: 'r3f', test: /node_modules[\\/](@react-three|its-fine|suspend-react|react-use-measure)[\\/]/, priority: 2 },
            // Only wanted once a formula is shown.
            { name: 'katex', test: /node_modules[\\/]katex[\\/]/, priority: 4 },
            { name: 'vendor', test: /node_modules[\\/]/, priority: 1 },
          ],
        },
      },
    },
  },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
}));
