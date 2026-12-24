import type { Soundscape } from '@/core/audio/types';
import { HORIZON_AIR, HORIZON_DEPTH } from '@/data/recordings';

/** ARTISTIC: composed to be listened to, not measured. Heard when no music plays. */
export const SOUNDSCAPE: Soundscape = {
  ambience: [
    { recording: HORIZON_AIR, overlap: 9, explore: 1, contemplate: 0.85 },
    // The low strings stay behind while one reads, and come forward to contemplate.
    { recording: HORIZON_DEPTH, overlap: 9, explore: 0.5, contemplate: 1 },
  ],
};
