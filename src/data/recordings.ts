/**
 * Every sound file the application can play. They all come from `tools/score`: the score, the
 * recordings it is made from and the commands are there; rights are in `assets.ts` and `docs/AUDIO.md`.
 * Importing this gives addresses, not sound: nothing is downloaded before the visitor turns it on.
 */
import type { Recording, Sign } from '@/core/audio/types';
import airMp3 from '@/assets/audio/horizon-air.mp3';
import airWebm from '@/assets/audio/horizon-air.webm';
import depthMp3 from '@/assets/audio/horizon-depth.mp3';
import depthWebm from '@/assets/audio/horizon-depth.webm';
// The first version, beyond-the-horizon.*, stays in the same folder to be compared; it is not shipped.
import horizonMp3 from '@/assets/audio/beyond-the-horizon-weightless.mp3';
import horizonWebm from '@/assets/audio/beyond-the-horizon-weightless.webm';

/** Opus first: about a third lighter at the same quality. MP3 for browsers that do not read it. */
const both = (webm: string, mp3: string): Recording => [
  { url: webm, type: 'audio/webm; codecs="opus"' },
  { url: mp3, type: 'audio/mpeg' },
];

export const BEYOND_THE_HORIZON = both(horizonWebm, horizonMp3);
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
