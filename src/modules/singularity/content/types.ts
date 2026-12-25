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
  'frameDragging',
  'progradeDisk',
  'ergosphere',
  'shiftedShadow',
  'retrogradeDisk',
] as const satisfies readonly ConceptId[];
export type PhenomenonId = (typeof PHENOMENA)[number];

/** Those that need rotation to be seen: each comes with an experiment of one gesture. See experience.ts. */
export const ROTATION_QUESTIONS = ['rotatingBlackHole', 'frameDragging', 'progradeDisk', 'ergosphere', 'shiftedShadow', 'retrogradeDisk'] as const satisfies readonly PhenomenonId[];
export type RotationQuestion = (typeof ROTATION_QUESTIONS)[number];
export const isRotationQuestion = (id: PhenomenonId): id is RotationQuestion => (ROTATION_QUESTIONS as readonly PhenomenonId[]).includes(id);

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
