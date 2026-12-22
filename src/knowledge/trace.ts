/**
 * Who relies on what. Nothing is written twice: every link is read from the texts, the formulas, the
 * units, the models and the corrections, in both directions.
 */
import { CORRECTIONS } from '@/data/corrections';
import type { Evidence, SourceId } from '@/data/sources';
import type { Localized } from '@/i18n/types';
import { ENTRIES } from './atlas';
import type { ConceptId } from './atlas/types';
import { FORMULAS, formula, type FormulaId } from './formulas';
import { MODEL_IDS, MODELS, type ModelId } from './models';
import { REFERENCES } from './references';
import { LEVELS, type Basis, type Level } from './types';
import { UNIT_IDS, UNITS, type UnitId } from './units';

/** A statement made by a module outside the Atlas: its Model tab, its presets. */
export interface Claim {
  /** Unique within the module. */
  id: string;
  evidence: Evidence;
  text: Localized<string>;
  sources: readonly SourceId[];
  basis: readonly Basis[];
}

export type Place =
  | { kind: 'entry'; id: ConceptId; level: Level; index: number; evidence: Evidence; text: Localized<string> }
  | { kind: 'unit'; id: UnitId }
  | { kind: 'formula'; id: FormulaId }
  | { kind: 'comparison'; id: string; name: Localized<string> }
  | { kind: 'model'; id: ModelId }
  | { kind: 'correction'; id: string; title: Localized<string> }
  | { kind: 'claim'; id: string; evidence: Evidence; text: Localized<string> };

interface Link {
  place: Place;
  sources: readonly SourceId[];
  basis: readonly Basis[];
}

const claimLink = (c: Claim): Link => ({ place: { kind: 'claim', id: c.id, evidence: c.evidence, text: c.text }, sources: c.sources, basis: c.basis });

let common: readonly Link[] | null = null;
/** Every link of the shared knowledge, read once. */
function links(): readonly Link[] {
  common ??= [
    ...ENTRIES.flatMap((e) =>
      LEVELS.flatMap((level) =>
        e.levels[level].flatMap((p, index): Link[] =>
          p.evidence ? [{ place: { kind: 'entry', id: e.id as ConceptId, level, index, evidence: p.evidence, text: p.text }, sources: p.sources, basis: p.basis }] : [],
        ),
      ),
    ),
    ...UNIT_IDS.map((id): Link => ({ place: { kind: 'unit', id }, sources: UNITS[id].sources, basis: [] })),
    ...(Object.keys(FORMULAS) as FormulaId[]).map((id): Link => ({ place: { kind: 'formula', id }, sources: formula(id).sources, basis: [] })),
    ...REFERENCES.map((r): Link => ({ place: { kind: 'comparison', id: r.id, name: r.name }, sources: r.sources, basis: [] })),
    ...MODEL_IDS.map((id): Link => ({ place: { kind: 'model', id }, sources: MODELS[id].sources, basis: MODELS[id].formulas.map((f) => `formula:${f}` as const) })),
    ...CORRECTIONS.map((c): Link => ({ place: { kind: 'correction', id: c.id, title: c.title }, sources: c.sources, basis: [] })),
  ];
  return common;
}

const all = (claims: readonly Claim[]): readonly Link[] => [...links(), ...claims.map(claimLink)];

/** Everything that cites a source. */
export const usesOf = (source: SourceId, claims: readonly Claim[] = []): Place[] =>
  all(claims).filter((l) => l.sources.includes(source)).map((l) => l.place);

/** Everything that rests on a model. */
export const reliesOn = (model: ModelId, claims: readonly Claim[] = []): Place[] =>
  all(claims).filter((l) => l.basis.includes(`model:${model}`)).map((l) => l.place);

/** Every statement with a status, for the checks. */
export const statements = (claims: readonly Claim[] = []): readonly Link[] =>
  all(claims).filter((l) => l.place.kind === 'entry' || l.place.kind === 'claim');
