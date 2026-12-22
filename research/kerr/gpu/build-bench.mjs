/** Writes gpu/bench.html: one page, no network, to be opened on a machine with a real graphics card. */
import { readFileSync, writeFileSync } from 'node:fs';
import { ingredients, PAGE } from './scene.mjs';

const here = new URL('.', import.meta.url);
const data = await ingredients();
const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src blob: data:">
<title>AETHER, banc d’essai Kerr</title>
<style>
:root { color-scheme: dark; }
body { margin: 0; background: #0b0a10; color: #ece6dc; font: 17px/1.55 Georgia, serif; }
main { max-width: 60rem; margin: 0 auto; padding: 3rem 1.5rem; }
h1 { font-weight: 400; font-size: 2rem; margin: 0 0 .5rem; }
p { max-width: 44rem; } .soft { color: #a9a2b0; }
button { font: inherit; color: #0b0a10; background: #e8c48a; border: 0; border-radius: 999px; padding: .6rem 1.4rem; margin: .5rem .5rem .5rem 0; cursor: pointer; }
button:disabled { opacity: .45; cursor: default; } button:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
.scroll { overflow-x: auto; } table { border-collapse: collapse; width: 100%; font: 15px/1.4 system-ui, sans-serif; margin: 1rem 0; }
th, td { text-align: left; padding: .45rem .7rem; border-bottom: 1px solid #2c2936; } td:nth-child(n+4) { font-variant-numeric: tabular-nums; }
</style></head><body><main>
<h1>Banc d’essai : Schwarzschild et Kerr</h1>
<p>Cette page mesure, sur votre carte graphique, le coût du calcul actuel d’AETHER et de deux prototypes pour un trou noir en rotation. Elle dure une à deux minutes. Rien n’est envoyé : le résultat reste ici, à copier ou à enregistrer.</p>
<p class="soft">Fermez les autres applications et laissez cet onglet au premier plan. L’écran peut se figer une seconde.</p>
<p id="card" class="soft"></p>
<button id="go">Lancer la mesure</button><button id="copy" disabled>Copier le résultat</button><button id="save" disabled>Enregistrer</button>
<p id="state" role="status"></p>
<div class="scroll"><table><thead><tr><th>Méthode</th><th>Vue</th><th>Définition</th><th>Durée par image</th><th>Compilation</th></tr></thead><tbody id="rows"></tbody></table></div>
<p class="soft">Une image toutes les 16,7 ms fait 60 images par seconde. Ces durées ne comptent que le calcul de la lumière et du disque : ni le ciel étoilé, ni le halo, ni l’interface.</p>
</main>
<script>${readFileSync(new URL('runner.js', here), 'utf8')}${PAGE}</script>
<script type="application/json" id="data">${JSON.stringify(data).replaceAll('</', '<\\/')}</script>
<script>
const $ = (id) => document.getElementById(id);
const data = JSON.parse($('data').textContent);
let info, scene, result = null;
try { info = window.kerr.start(); scene = window.kerrScene(data); $('card').textContent = 'Carte : ' + info.renderer; }
catch (e) { $('card').textContent = String(e.message); $('go').disabled = true; }

const METHODS = [
  ['Actuel, lumière seule, sans disque', 'productionNoRing', () => ({ uRayStep: 0.11, uMaxSteps: 150, uRout: 3 })],
  ['Kerr sans pôle, lumière seule, pas 0,1, spin 0,9', 'mino', () => { const v = scene.kerrValues(0.9, 0.1, 160); return { ...v, uRout: v.uRin }; }],
  ['Actuel, sans l’anneau affiné', 'productionNoRing', () => ({ uRayStep: 0.11, uMaxSteps: 150 })],
  ['Actuel, complet, qualité Haute', 'production', () => ({ uRayStep: 0.11, uMaxSteps: 150 })],
  ['Kerr sans pôle, pas 0,2, spin 0,9', 'mino', () => scene.kerrValues(0.9, 0.2, 120)],
  ['Kerr sans pôle, pas 0,1, spin 0,9', 'mino', () => scene.kerrValues(0.9, 0.1, 160)],
  ['Kerr sans pôle, pas 0,05, spin 0,9', 'mino', () => scene.kerrValues(0.9, 0.05, 256)],
  ['Kerr sans pôle, pas 0,1, spin 0,998', 'mino', () => scene.kerrValues(0.998, 0.1, 160)],
  ['Kerr-Schild, pas 0,11, spin 0,9', 'schild', () => scene.kerrValues(0.9, 0.11, 150)],
];
const VIEWS = [['De face, 23 r_s', 82, 23], ['De près, 8 r_s', 82, 8]];
const quick = new URLSearchParams(location.search).has('quick');
const SIZES = quick ? [[320, 180]] : [[1920, 1080], [3440, 1440]];
const breathe = () => new Promise((r) => setTimeout(r, 30));

/** Time of one image: several identical ones, closed by reading a pixel, which waits for the card. */
async function time(made, values, to) {
  const k = window.kerr, gl = k.gl, one = new Float32Array(4);
  const run = (n) => {
    const t = performance.now();
    for (let i = 0; i < n; i++) k.draw(made, values, to);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, one);
    return performance.now() - t;
  };
  run(1);
  const first = run(1);
  if (first > 1500) return { median: first, images: 1 };
  const n = Math.max(1, Math.min(40, Math.round(120 / Math.max(first, 0.5))));
  const all = [];
  for (let i = 0; i < (quick ? 2 : 7); i++) { all.push(run(n) / n); await breathe(); }
  all.sort((a, b) => a - b);
  return { median: all[Math.floor(all.length / 2)], fastest: all[0], slowest: all.at(-1), images: n * all.length };
}

$('go').onclick = async () => {
  $('go').disabled = true;
  $('rows').replaceChildren();
  const k = window.kerr;
  result = { date: new Date().toISOString(), renderer: info.renderer, browser: navigator.userAgent, measures: [] };
  for (const size of SIZES) {
    const to = k.target(size[0], size[1], k.gl.RGBA16F);
    for (const [view, polar, distance] of VIEWS) for (const [name, shader, extra] of METHODS) {
      $('state').textContent = name + ', ' + view + ', ' + size.join(' × ') + '…';
      await breathe();
      try {
        const made = k.program(shader, data.shaders[shader]);
        const t = await time(made, { ...scene.base, ...k.view(polar * Math.PI / 180, distance, ...size), ...extra() }, to);
        result.measures.push({ name, view, size, ...t, compile: made.compile });
        const tr = document.createElement('tr');
        for (const v of [name, view, size.join(' × '), t.median.toFixed(2).replace('.', ',') + ' ms', made.compile.toFixed(0) + ' ms']) { const td = document.createElement('td'); td.textContent = v; tr.append(td); }
        $('rows').append(tr);
      } catch (e) { result.measures.push({ name, view, size, error: String(e.message) }); }
    }
    k.gl.deleteFramebuffer(to.f); k.gl.deleteTexture(to.t);
  }
  $('state').textContent = 'Terminé. Copiez le résultat et collez-le dans la conversation.';
  $('go').disabled = $('copy').disabled = $('save').disabled = false;
};
$('copy').onclick = async () => { await navigator.clipboard.writeText(JSON.stringify(result, null, 1)); $('state').textContent = 'Copié.'; };
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(result, null, 1)], { type: 'application/json' }));
  a.download = 'aether-kerr.json';
  a.click();
};
</script></body></html>
`;
writeFileSync(new URL('bench.html', here), html);
console.log('bench.html', (html.length / 1024).toFixed(0), 'kB');
