/** Families of sound, each with its own volume. A narration would be a fourth: see docs/AUDIO.md. */
export const BUSES = ['music', 'ambience', 'interface'] as const;
export type Bus = (typeof BUSES)[number];

/** One recording in several formats, the lightest first: the browser takes the first it can read. */
export type Recording = readonly { url: string; type: string }[];

/** What a destination sounds like. Declared by its module; nothing is downloaded until sound is on. */
export interface Soundscape {
  music?: {
    recording: Recording;
    /** Seconds of ambience alone before the piece comes back. */
    rest: number;
  };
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
