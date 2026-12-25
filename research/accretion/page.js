/** The page itself. Also driven by capture.mjs, through window.compare. */
import { around, createStage, film, FLAG, local, measure, responses, tally, whites } from './stage.js';
import { CONFIGURATIONS, SERIES } from './scenes.mjs';

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const state = { config: 0, series: 'image', show: 'new', quality: 'ultra', gain: 4, size: null };
let stage;
try {
  stage = createStage(canvas);
  $('card').textContent = `Carte utilisée : ${stage.info()}`;
} catch (error) {
  $('status').textContent = `Impossible de démarrer le rendu : ${error.message}`;
  throw error;
}
const size = () => state.size ?? [Math.round(innerWidth * devicePixelRatio), Math.round(innerHeight * devicePixelRatio)];
const options = (more = {}) => { const [width, height] = size(); const { doppler, redshift } = SERIES[state.series]; return { ...CONFIGURATIONS[state.config], doppler, redshift, quality: state.quality, width, height, ...more }; };
const overlay = $('difference');

/** Absolute difference of what the screen shows, times the gain, first row at the top. */
function difference(o, gain) {
  stage.draw({ ...o, profile: 'old' });
  const old = stage.screen();
  stage.draw({ ...o, profile: 'new' });
  const now = stage.screen();
  const image = new ImageData(o.width, o.height);
  for (let y = 0; y < o.height; y++) for (let x = 0; x < o.width; x++) {
    const [from, to] = [((o.height - 1 - y) * o.width + x) * 4, (y * o.width + x) * 4];
    for (let k = 0; k < 3; k++) image.data[to + k] = Math.abs(now[from + k] - old[from + k]) * gain;
    image.data[to + 3] = 255;
  }
  overlay.width = o.width;
  overlay.height = o.height;
  overlay.getContext('2d').putImageData(image, 0, 0);
}
function refresh() {
  const o = options();
  overlay.hidden = state.show !== 'difference';
  if (state.show === 'difference') difference(o, state.gain);
  else stage.draw({ ...o, profile: state.show });
  $('label').textContent = `${o.name}, bord à ${o.inner} r_s · ${{ old: 'ancien profil', new: 'nouveau profil', difference: `différence × ${state.gain}` }[state.show]} · ${SERIES[state.series].name} · ${o.width} × ${o.height}`;
  for (const b of document.querySelectorAll('[data-show]')) b.setAttribute('aria-pressed', String(b.dataset.show === state.show));
}
const set = (more) => { Object.assign(state, more); refresh(); };

for (const [i, c] of CONFIGURATIONS.entries()) $('config').append(new Option(`${i + 1}. ${c.name}, bord à ${c.inner} r_s`, i));
for (const [id, s] of Object.entries(SERIES)) $('series').append(new Option(s.name, id));
// With an edge at 6 r_s the difference is much smaller: more gain, and it is written.
const gainOf = (i) => (CONFIGURATIONS[i].inner === 3 ? 4 : 32);
$('config').onchange = (e) => { const config = Number(e.target.value); $('gain').value = String(gainOf(config)); set({ config, gain: gainOf(config) }); };
$('series').onchange = (e) => set({ series: e.target.value });
$('quality').onchange = (e) => set({ quality: e.target.value });
$('size').onchange = (e) => set({ size: e.target.value ? e.target.value.split('x').map(Number) : null });
$('gain').onchange = (e) => set({ gain: Number(e.target.value) });
for (const b of document.querySelectorAll('[data-show]')) b.onclick = () => set({ show: b.dataset.show });
addEventListener('keydown', (e) => {
  if (/SELECT|INPUT/.test(e.target.tagName)) return;
  const show = { 1: 'old', 2: 'new', 3: 'difference' }[e.key];
  if (show) set({ show });
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); set({ show: state.show === 'old' ? 'new' : 'old' }); }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const config = (state.config + (e.key === 'ArrowRight' ? 1 : 7)) % 8; $('config').value = String(config); $('config').onchange({ target: $('config') }); }
  if (e.key === 'h') document.body.classList.toggle('bare');
});
addEventListener('resize', () => { if (!state.size) refresh(); });
const png = (source) => new Promise((r) => { source.toBlob(r, 'image/png'); });
function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
$('save').onclick = async () => save(await png(state.show === 'difference' ? overlay : canvas), `aether-${CONFIGURATIONS[state.config].id}-${state.series}-${state.show}.png`);
$('all').onclick = async () => {
  const kept = { ...state };
  for (const [i, c] of CONFIGURATIONS.entries()) for (const show of ['old', 'new', 'difference']) {
    set({ config: i, show, gain: gainOf(i) });
    $('status').textContent = `Enregistrement de ${c.id}, ${show}…`;
    save(await png(show === 'difference' ? overlay : canvas), `aether-${c.id}-${state.series}-${show}${show === 'difference' ? `-x${state.gain}` : ''}.png`);
    await new Promise((r) => { setTimeout(r, 350); });
  }
  $('status').textContent = '24 images enregistrées. Le navigateur a pu demander l’autorisation d’en télécharger plusieurs.';
  set(kept);
};

/** Time of a whole image, old and new in turn, so that heat and clock affect both alike. */
async function time(o, rounds) {
  const run = (profile, n) => { const t = performance.now(); for (let i = 0; i < n; i++) stage.draw({ ...o, profile }); stage.finish(); return (performance.now() - t) / n; };
  run('old', 1); run('new', 1);
  const n = Math.max(1, Math.min(60, Math.round(150 / Math.max(0.5, run('new', 2)))));
  const all = { old: [], new: [] };
  for (let i = 0; i < rounds; i++) for (const p of i % 2 ? ['new', 'old'] : ['old', 'new']) { all[p].push(run(p, n)); await new Promise((r) => { setTimeout(r, 10); }); }
  const middle = (v) => v.toSorted((a, b) => a - b)[v.length >> 1];
  return { old: middle(all.old), new: middle(all.new), images: n * rounds };
}
$('time').onclick = async () => {
  const result = { card: stage.info(), browser: navigator.userAgent, quality: state.quality, sizes: {} };
  for (const [width, height] of [[1920, 1080], [3440, 1440]]) for (const i of [0, 2]) {
    $('status').textContent = `Mesure en ${width} × ${height}…`;
    await new Promise((r) => { setTimeout(r, 30); });
    result.sizes[`${width}x${height} ${CONFIGURATIONS[i].id}`] = await time({ ...options(), ...CONFIGURATIONS[i], width, height }, 11);
  }
  $('status').textContent = Object.entries(result.sizes).map(([k, t]) => `${k} : ancien ${t.old.toFixed(2)} ms, nouveau ${t.new.toFixed(2)} ms`).join(' · ');
  $('text').value = JSON.stringify(result, null, 1);
  $('text').hidden = false;
  refresh();
};
window.compare = { stage, measure, film, around, whites, responses, local, tally, FLAG, time, difference, configurations: CONFIGURATIONS, series: SERIES, overlay, canvas };
$('gain').value = '4';
if (new URLSearchParams(location.search).has('driven')) $('status').textContent = 'ready';
else refresh();
