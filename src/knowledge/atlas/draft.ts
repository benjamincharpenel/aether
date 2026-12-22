import type { Evidence, SourceId } from '@/data/sources';
import type { Localized } from '@/i18n/types';
import type { FormulaId } from '../formulas';
import type { Basis, Level, Passage } from '../types';
import type { Category, EntryId } from './types';

/** How an entry is written: both languages side by side, so that they cannot drift apart. */
export interface Draft {
  category: Category;
  title: readonly [fr: string, en: string];
  aliases: readonly [fr: string, en: string];
  symbol?: string;
  short: readonly [fr: string, en: string];
  levels: Readonly<Record<Level, readonly Passage[]>>;
  main?: readonly FormulaId[];
  detailed?: readonly FormulaId[];
  related: readonly EntryId[];
}

const passage = (evidence: Evidence | null) => (sources: readonly SourceId[], fr: string, en: string, basis: readonly Basis[] = []): Passage => {
  const text: Localized<string> = { fr, en };
  return { evidence, sources, basis, text };
};

export const observed = passage('observed');
export const calculated = passage('calculated');
export const hypothesis = passage('hypothesis');
export const artistic = passage('artistic');
export const approximation = passage('approximation');
/** A definition or a convention: nothing that could be true or false. */
export const definition = (fr: string, en: string): Passage => passage(null)([], fr, en);
