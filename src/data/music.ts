/**
 * The compositions of AETHER: one entry per piece, and the order in which they are heard. Everything else is
 * deduced from here. The recordings go in the folder `music`, whose README says when Git may hold them;
 * `tools/music.ts` says which builds may carry them. No import, so that the build can read this file too.
 */
export interface Composition {
  id: string;
  title: string;
  /** Name in the folder `music`. */
  file: string;
  /** Media type, with its codec: the browser says from it whether it can read the file. */
  type: string;
  /** Fingerprint of the approved file: another one is refused, since the levels below would no longer be its own. */
  sha256: string;
  /** Measured by `npm run music`: length in seconds, integrated loudness in LUFS, true peak in dB. */
  seconds: number;
  loudness: number;
  peak: number;
  /** Seconds during which its end and the start of the next one are heard together. Chosen from the way it ends. */
  overlap: number;
  /** What is known of where it comes from. Null is not known: nothing is filled in by guess. */
  provenance: {
    madeWith: 'Suno';
    /** Read inside the file. Whether it is the moment of the creation or of the download is not known. */
    dated: string;
    sunoId: string;
    /** Plan of the account when it was generated: the rights depend on it. */
    plan: string | null;
    rights: 'unverified' | 'confirmed';
    /** Date and author of the permission to share it outside development. */
    distribution: string | null;
  };
}

export const COMPOSITIONS = [
  {
    id: 'aether', title: 'AETHER', file: 'AETHER.m4a', type: 'audio/mp4; codecs="opus"',
    sha256: 'f58a0c7150239cf53cea869408bf4e9e8ca58a00f996724694234775ea61d05f',
    seconds: 283.96, loudness: -13.6, peak: -0.8, overlap: 10,
    provenance: { madeWith: 'Suno', dated: '2026-12-24T17:47:50Z', sunoId: '684ee1fc-8df1-4b03-bd77-dbce51e47e2d', plan: null, rights: 'unverified', distribution: null },
  },
  {
    id: 'genesis', title: 'GENESIS', file: 'GENESIS.m4a', type: 'audio/mp4; codecs="opus"',
    sha256: 'eb33172bde521d96d899eb4624a57e9f40318d5af03c0fc617ab829f37ba879d',
    seconds: 288.4, loudness: -14.2, peak: -2.4, overlap: 8,
    provenance: { madeWith: 'Suno', dated: '2026-12-24T17:53:01Z', sunoId: 'b274869f-f42d-4ccb-93e6-6bbcbe9b0f94', plan: null, rights: 'unverified', distribution: null },
  },
] as const satisfies readonly Composition[];

export type CompositionId = (typeof COMPOSITIONS)[number]['id'];

/** Order of listening. After the last one, the first comes back. */
export const ORDER: readonly CompositionId[] = ['aether', 'genesis'];

/** May it leave the machine of its owner? Both answers are needed: what the terms allow, and who said yes. */
export const mayBeShared = ({ provenance }: Pick<Composition, 'provenance'>): boolean => provenance.rights === 'confirmed' && provenance.distribution !== null;
