import type { Localized } from '@/i18n/types';
import type { SourceId } from '@/data/sources';
import type { FormulaId } from '../formulas';
import type { Level, Passage } from '../types';
import type { UnitId } from '../units';

export const CATEGORIES = ['blackHoles', 'relativity', 'light', 'astrophysics', 'astronomy', 'units', 'mathematics'] as const;
export type Category = (typeof CATEGORIES)[number];

/** Entries other than units, which come from the unit registry. */
export const CONCEPT_IDS = [
  'blackHole', 'eventHorizon', 'shadow', 'photonSphere', 'photonRing', 'isco', 'singularity', 'hawkingRadiation', 'rotatingBlackHole', 'ergosphere', 'frameDragging', 'progradeDisk', 'retrogradeDisk', 'shiftedShadow',
  'generalRelativity', 'spacetime', 'schwarzschildMetric', 'geodesic', 'gravitationalLensing', 'timeDilation', 'gravitationalRedshift', 'tidalForces', 'freeFall',
  'light', 'photon', 'electromagneticSpectrum', 'blackbody', 'relativisticDoppler',
  'accretionDisk', 'returningLight', 'eddingtonLimit', 'eventHorizonTelescope', 'angularMomentum',
  'star', 'milkyWay', 'sagittariusA', 'messier87', 'cygnusX1',
  'orderOfMagnitude', 'apparentSize', 'inverseProportion', 'logarithmicScale', 'numericalIntegration', 'modelAndApproximation',
] as const;
export type ConceptId = (typeof CONCEPT_IDS)[number];
export type EntryId = ConceptId | UnitId;

export interface AtlasEntry {
  id: EntryId;
  category: Category;
  title: Localized<string>;
  /** Synonyms and other spellings, for the search. */
  aliases: Localized<readonly string[]>;
  /** Symbol shown beside the title. */
  symbol?: Localized<string>;
  /** One or two plain sentences, for tooltips and lists. */
  short: Localized<string>;
  levels: Readonly<Record<Level, readonly Passage[]>>;
  /** `main` from the enthusiast level on, `detailed` for experts. */
  formulas: { main: readonly FormulaId[]; detailed: readonly FormulaId[] };
  related: readonly EntryId[];
  sources: readonly SourceId[];
}
