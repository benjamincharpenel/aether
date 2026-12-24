// Compositions of the folder `music`: are they there, are they the approved ones, and what do they measure?
//
//   npm run music                  state of the catalogue
//   npm run music -- FILE.m4a      measures a file and writes its entry for src/data/music.ts. Needs ffmpeg.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { COMPOSITIONS, mayBeShared } from '../src/data/music.ts';

const folder = new URL('../music/', import.meta.url).pathname;
const sha = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
const [asked] = process.argv.slice(2);

if (!asked) {
  let missing = 0;
  for (const piece of COMPOSITIONS) {
    const path = join(folder, piece.file);
    const state = !existsSync(path) ? 'absent' : sha(path) === piece.sha256 ? 'présent et conforme' : 'présent, mais ce n’est pas le fichier approuvé';
    if (state !== 'présent et conforme') missing++;
    console.log(`${piece.title.padEnd(12)} music/${piece.file.padEnd(16)} ${state} ; diffusion ${mayBeShared(piece) ? 'autorisée' : 'non autorisée'}`);
  }
  process.exit(missing ? 1 : 0);
}

const path = existsSync(asked) ? asked : join(folder, asked);
const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', path], { encoding: 'utf8' }));
const stream = probe.streams.find((s) => s.codec_type === 'audio');
const heard = (filter) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', path, '-af', filter, '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1e9 }).stderr;
const loud = heard('ebur128=peak=true').split('Summary:').at(-1);
const read = (pattern, text = loud) => Number(pattern.exec(text)?.[1]);
const still = heard('silencedetect=n=-60dB:d=0.1');
const seconds = Number(stream.duration);
const starts = [...still.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
const ends = [...still.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
// Level of each second, by itself: how the piece comes in and how it goes.
const levels = [...heard('asetnsamples=48000,astats=metadata=1:reset=1:measure_perchannel=none,ametadata=print:key=lavfi.astats.Overall.RMS_level').matchAll(/RMS_level=(-?[\d.]+|-inf)/g)].map((m) => Math.round(Math.max(-99, Number(m[1].replace('-inf', '-99')))));
const comment = probe.format.tags?.comment ?? '';
const found = {
  poids: `${(statSync(path).size / 1e6).toFixed(2)} Mo`, format: `${probe.format.format_name}, ${stream.codec_name}`, 'échantillonnage': `${stream.sample_rate} Hz`, canaux: stream.channels,
  'débit': `${Math.round(stream.bit_rate / 1000)} kbit/s`, 'durée': `${seconds} s`, 'niveau intégré': `${read(/I:\s+(-?[\d.]+) LUFS/)} LUFS`, 'écart de dynamique': `${read(/LRA:\s+([\d.]+) LU/)} LU`,
  'crête réelle': `${read(/True peak:\s+Peak:\s+(-?[\d.]+)/)} dBFS`, 'silence au début': `${starts[0] === 0 ? ends[0]?.toFixed(2) : 0} s`, 'silence à la fin': `${ends.length && ends.at(-1) > seconds - 0.1 ? (seconds - starts.at(-1)).toFixed(2) : 0} s`,
  'dix premières secondes, dB': levels.slice(0, 10).join(' '), 'douze dernières secondes, dB': levels.slice(-12).join(' '), 'mention dans le fichier': comment || 'aucune',
};
for (const [name, value] of Object.entries(found)) console.log(`${name.padEnd(30)} ${value}`);
const file = basename(path);
const title = file.replace(/\.\w+$/, '');
console.log(`
  {
    id: '${title.toLowerCase()}', title: '${title}', file: '${file}', type: 'audio/${/mp4|m4a/.test(probe.format.format_name) ? 'mp4' : 'VERIFIER'}; codecs="${stream.codec_name}"',
    sha256: '${sha(path)}',
    seconds: ${seconds}, loudness: ${read(/I:\s+(-?[\d.]+) LUFS/)}, peak: ${read(/True peak:\s+Peak:\s+(-?[\d.]+)/)}, overlap: 8, // à choisir
    provenance: { madeWith: 'Suno', dated: '${/created=([^;]+)/.exec(comment)?.[1] ?? ''}', sunoId: '${/id=([\w-]+)/.exec(comment)?.[1] ?? ''}', plan: null, rights: 'unverified', distribution: null },
  },`);
