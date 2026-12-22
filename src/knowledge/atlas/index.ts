/** The Atlas: every concept and every unit as entries of one shape, linked to one another. */
import type { Localized } from '@/i18n/types';
import { frenchSpacing } from '@/i18n/typography';
import { LEVELS, type Level, type Passage } from '../types';
import { UNIT_IDS, UNITS, type UnitDefinition, type UnitId } from '../units';
import { BLACK_HOLES } from './blackHoles';
import { COSMOS } from './cosmos';
import type { Draft } from './draft';
import { MATHEMATICS } from './mathematics';
import { RELATIVITY } from './relativity';
import { CONCEPT_IDS, type AtlasEntry, type Category, type ConceptId, type EntryId } from './types';

const DRAFTS: Readonly<Record<ConceptId, Draft>> = { ...BLACK_HOLES, ...RELATIVITY, ...COSMOS, ...MATHEMATICS };

const both = ([fr, en]: readonly [string, string]): Localized<string> => ({ fr: frenchSpacing(fr), en });
const list = ([fr, en]: readonly [string, string]): Localized<readonly string[]> => ({ fr: fr.split(', '), en: en.split(', ') });
const passageOf = (p: Passage): Passage => ({ ...p, text: { fr: frenchSpacing(p.text.fr), en: p.text.en } });

function fromDraft(id: ConceptId, d: Draft): AtlasEntry {
  const levels = Object.fromEntries(LEVELS.map((l) => [l, d.levels[l].map(passageOf)])) as Record<Level, Passage[]>;
  const formulas = { main: d.main ?? [], detailed: d.detailed ?? [] };
  return {
    id,
    category: d.category,
    title: both(d.title),
    aliases: list(d.aliases),
    ...(d.symbol && { symbol: { fr: d.symbol, en: d.symbol } }),
    short: both(d.short),
    levels,
    formulas,
    related: d.related,
    sources: [...new Set(LEVELS.flatMap((l) => levels[l].flatMap((p) => p.sources)))],
  };
}

/** Units that belong together, and the concepts that use them. */
const RELATED: Partial<Record<UnitId, readonly EntryId[]>> = {
  kilogram: ['solarMass', 'earthMass'],
  solarMass: ['kilogram', 'blackHole', 'star'],
  earthMass: ['solarMass', 'kilogram'],
  metre: ['kilometre', 'speedOfLight'],
  kilometre: ['metre', 'astronomicalUnit'],
  nanometre: ['electromagneticSpectrum', 'metre'],
  astronomicalUnit: ['lightYear', 'kilometre'],
  lightYear: ['parsec', 'light', 'astronomicalUnit'],
  parsec: ['lightYear', 'apparentSize'],
  schwarzschildRadius: ['eventHorizon', 'schwarzschildMetric', 'solarMass'],
  speedOfLight: ['light', 'kilometrePerSecond', 'lightYear'],
  kilometrePerSecond: ['speedOfLight'],
  standardGravity: ['tidalForces'],
  kelvin: ['blackbody', 'boltzmannConstant'],
  hertz: ['light', 'second'],
  degree: ['radian', 'apparentSize'],
  radian: ['degree', 'apparentSize'],
  microarcsecond: ['degree', 'eventHorizonTelescope'],
  watt: ['solarLuminosity'],
  solarLuminosity: ['watt', 'eddingtonLimit'],
  percent: ['ratio'],
  ratio: ['percent', 'timeDilation', 'inverseProportion'],
  powerOfTen: ['orderOfMagnitude', 'logarithmicScale'],
  magnitude: ['star', 'logarithmicScale'],
  gravitationalConstant: ['generalRelativity', 'schwarzschildRadius'],
  planckConstant: ['photon', 'hawkingRadiation'],
  boltzmannConstant: ['kelvin', 'hawkingRadiation'],
  stefanBoltzmannConstant: ['blackbody', 'accretionDisk'],
  thomsonCrossSection: ['eddingtonLimit'],
  protonMass: ['eddingtonLimit', 'kilogram'],
  wienConstant: ['electromagneticSpectrum', 'blackbody'],
};
const TIME_UNITS: readonly UnitId[] = ['millisecond', 'second', 'minute', 'hour', 'day', 'year'];

function fromUnit(unit: UnitDefinition): AtlasEntry {
  const definition = (text: Localized<string>): Passage => ({ evidence: null, sources: unit.sources, basis: [], text });
  const plain = (text: Localized<string>): Passage => ({ evidence: null, sources: [], basis: [], text });
  const examples = unit.examples.map(plain);
  return {
    id: unit.id,
    category: 'units',
    title: unit.name,
    aliases: { fr: unit.aliases, en: unit.aliases },
    symbol: unit.symbol,
    short: unit.simple,
    levels: {
      discovery: [definition(unit.simple), ...examples],
      enthusiast: [plain(unit.simple), definition(unit.scientific), ...examples],
      expert: [definition(unit.scientific)],
    },
    formulas: { main: unit.id === 'schwarzschildRadius' ? ['schwarzschildRadius'] : [], detailed: unit.id === 'magnitude' ? ['magnitude'] : [] },
    related: RELATED[unit.id] ?? TIME_UNITS.filter((id) => id !== unit.id),
    sources: unit.sources,
  };
}

export const ATLAS: Readonly<Record<EntryId, AtlasEntry>> = Object.fromEntries([
  ...CONCEPT_IDS.map((id) => [id, fromDraft(id, DRAFTS[id])] as const),
  ...UNIT_IDS.map((id) => [id, fromUnit(UNITS[id])] as const),
]) as Record<EntryId, AtlasEntry>;

export const ENTRIES: readonly AtlasEntry[] = Object.values(ATLAS);
export const isEntryId = (id: string): id is EntryId => Object.hasOwn(ATLAS, id);
export const isUnitId = (id: EntryId): id is UnitId => Object.hasOwn(UNITS, id);
export const entriesIn = (category: Category): readonly AtlasEntry[] => ENTRIES.filter((e) => e.category === category);

/** What a tooltip says: the plain sentence for beginners, the first paragraph of the level otherwise. */
export function explanation(entry: AtlasEntry, level: Level): Localized<string> {
  if (level === 'discovery') return entry.short;
  if (isUnitId(entry.id)) return UNITS[entry.id].scientific;
  return entry.levels[level][0]?.text ?? entry.short;
}
