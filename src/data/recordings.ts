/**
 * Every sound file the application can play. Ambience and signs come from `tools/score`: the score, the
 * recordings it is made from and the commands are there. The music is described in `music.ts`, and only here if
 * this build may carry it. Rights are in `assets.ts` and `docs/AUDIO.md`.
 * Importing this gives addresses, not sound: nothing is downloaded before the visitor turns it on.
 */
import files from 'virtual:aether-music';
import type { Recording, Sign, Track } from '@/core/audio/types';
import airMp3 from '@/assets/audio/horizon-air.mp3';
import airWebm from '@/assets/audio/horizon-air.webm';
import depthMp3 from '@/assets/audio/horizon-depth.mp3';
import depthWebm from '@/assets/audio/horizon-depth.webm';
import { COMPOSITIONS, ORDER } from './music';

/** Opus first: about a third lighter at the same quality. MP3 for browsers that do not read it. */
const both = (webm: string, mp3: string): Recording => [
  { url: webm, type: 'audio/webm; codecs="opus"' },
  { url: mp3, type: 'audio/mpeg' },
];

export const HORIZON_AIR = both(airWebm, airMp3);
export const HORIZON_DEPTH = both(depthWebm, depthMp3);

const signs = import.meta.glob<string>('@/assets/audio/signs/*.{webm,mp3}', { eager: true, query: '?url&no-inline', import: 'default' });
const sign = (name: Sign): Recording => {
  const of = (extension: string): string => Object.entries(signs).find(([path]) => path.endsWith(`/${name}.${extension}`))?.[1] ?? '';
  return both(of('webm'), of('mp3'));
};

export const SIGN_RECORDINGS: Readonly<Record<Sign, Recording>> = {
  open: sign('open'), close: sign('close'), select: sign('select'), confirm: sign('confirm'),
  on: sign('on'), off: sign('off'), enter: sign('enter'), leave: sign('leave'),
};

/** Loudness every piece is played at, in LUFS: that of the first music of AETHER, whose balance with the rest was approved. */
export const LOUDNESS = -20;

/** The compositions this build carries, in their order. Often none: see `tools/music.ts`. */
export const PLAYLIST: readonly Track[] = ORDER.flatMap((id) => {
  const piece = COMPOSITIONS.find((c) => c.id === id);
  const url = files[id];
  return piece && url !== undefined ? [{ id, recording: [{ url, type: piece.type }], gain: 10 ** ((LOUDNESS - piece.loudness) / 20), overlap: piece.overlap }] : [];
});
/** What the interface may promise. */
export const HAS_MUSIC = PLAYLIST.length > 0;
export const titleOf = (id: string | null): string | null => COMPOSITIONS.find((c) => c.id === id)?.title ?? null;
