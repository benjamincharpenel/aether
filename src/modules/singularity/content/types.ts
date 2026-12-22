import type { Evidence, SourceId } from '@/data/sources';

export const PHENOMENA = ['shadow', 'ring', 'lensing', 'disk', 'doppler', 'isco', 'time'] as const;
export type PhenomenonId = (typeof PHENOMENA)[number];

/** One statement, with its status and where it comes from. */
export interface Statement {
  evidence: Evidence;
  text: string;
  sources: readonly SourceId[];
}

export interface Phenomenon {
  title: string;
  lead: string;
  statements: readonly Statement[];
}

export interface Control {
  label: string;
  hint?: string;
}
