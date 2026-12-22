import type { Soundscape } from '@/core/audio/types';
import { BEYOND_THE_HORIZON, HORIZON_AIR, HORIZON_DEPTH } from '@/data/recordings';

/**
 * ARTISTIC: composed to be listened to, not measured. The piece takes ten bars per view at the
 * nominal pace of contemplation, then leaves a minute to the ambience alone.
 */
export const SOUNDSCAPE: Soundscape = {
  music: { recording: BEYOND_THE_HORIZON, rest: 63 },
  ambience: [
    { recording: HORIZON_AIR, overlap: 9, explore: 1, contemplate: 0.85 },
    // The low strings stay behind while one reads, and come forward to contemplate.
    { recording: HORIZON_DEPTH, overlap: 9, explore: 0.5, contemplate: 1 },
  ],
};
