/** Families of sound, each with its own volume. A narration would be a fourth: see docs/AUDIO.md. */
export const BUSES = ['music', 'ambience', 'interface'] as const;
export type Bus = (typeof BUSES)[number];

/** One recording in several formats, the lightest first: the browser takes the first it can read. */
export type Recording = readonly { url: string; type: string }[];

/** One composition of the playlist, as the engine needs it. */
export interface Track {
  id: string;
  recording: Recording;
  /** Brings every piece to the same loudness: the files stay as they were delivered. */
  gain: number;
  /** Seconds during which its end and the start of the next one are heard together. */
  overlap: number;
}

/**
 * What a destination sounds like when no music plays. Declared by its module; nothing is downloaded until it is
 * wanted. The music belongs to the whole of AETHER: it does not change with the place.
 */
export interface Soundscape {
  ambience: readonly {
    recording: Recording;
    /** Seconds during which the end and the start overlap. */
    overlap: number;
    /** Level from 0 to 1 in free exploration, and in contemplation. */
    explore: number;
    contemplate: number;
  }[];
}

/** Sounds of the interface. */
export const SIGNS = ['open', 'close', 'select', 'confirm', 'on', 'off', 'enter', 'leave'] as const;
export type Sign = (typeof SIGNS)[number];
