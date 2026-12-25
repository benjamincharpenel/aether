import type { Evidence, SourceId } from '@/data/sources';
import type { ConceptId } from '@/knowledge/atlas/types';
import type { Basis } from '@/knowledge/types';

/**
 * What can be located in the scene. Each phenomenon is an entry of the Atlas, which holds its
 * explanations: the module only adds where to look and what to measure.
 */
export const PHENOMENA = [
  'eventHorizon',
  'shadow',
  'photonSphere',
  'photonRing',
  'gravitationalLensing',
  'accretionDisk',
  'relativisticDoppler',
  'isco',
  'gravitationalRedshift',
  'timeDilation',
  'rotatingBlackHole',
] as const satisfies readonly ConceptId[];
export type PhenomenonId = (typeof PHENOMENA)[number];

/** One statement, with its status and where it comes from. */
export interface Statement {
  /** Same in every language: `exact.stars`. */
  id: string;
  evidence: Evidence;
  text: string;
  sources: readonly SourceId[];
  basis: readonly Basis[];
}

export interface Control {
  label: string;
  hint?: string;
}
