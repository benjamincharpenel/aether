import { LANGUAGES, type Language } from '@/i18n/types';
import { ENTRIES } from './index';
import type { AtlasEntry } from './types';

/** Lower case, no accents, no punctuation: "Rayon de Schwarzschild, r_s" and "rs" can meet. */
export const normalise = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[_\s\-–'’.,;:()«»“”]+/g, ' ')
    .trim();
const compact = (text: string): string => normalise(text).replaceAll(' ', '');

interface Indexed {
  entry: AtlasEntry;
  symbols: readonly string[];
  title: string;
  /** Titles and synonyms, in the current language first: an English word also works in French. */
  names: readonly string[];
  text: string;
}

const index = (language: Language): Indexed[] =>
  ENTRIES.map((entry) => ({
    entry,
    symbols: LANGUAGES.flatMap((l) => (entry.symbol ? [entry.symbol[l], entry.symbol[l].replaceAll('_', '')] : [])),
    title: normalise(entry.title[language]),
    names: [language, ...LANGUAGES.filter((l) => l !== language)].flatMap((l) => [entry.title[l], ...entry.aliases[l]]).map(normalise),
    text: normalise(entry.short[language]),
  }));
const indexes: Partial<Record<Language, Indexed[]>> = {};

function score(item: Indexed, raw: string, query: string, words: readonly string[]): number {
  // Symbols are case-sensitive first: G is not g, and M is not m.
  if (item.symbols.includes(raw)) return 100;
  if (item.title === query) return 95;
  if (item.names.includes(query)) return 90;
  if (item.symbols.some((s) => compact(s) === query.replaceAll(' ', ''))) return 85;
  if (item.title.startsWith(query)) return 80;
  if (item.names.some((n) => n.startsWith(query))) return 70;
  if (words.every((w) => item.names.some((n) => n.split(' ').some((part) => part.startsWith(w))))) return 60;
  if (query.length < 3) return 0;
  if (item.names.some((n) => n.includes(query))) return 45;
  if (words.every((w) => w.length > 2 && item.text.includes(w))) return 25;
  return 0;
}

/** Entries that match a word, a synonym or a symbol, best first. Instant: a few dozen entries. */
export function search(text: string, language: Language): AtlasEntry[] {
  const raw = text.trim();
  const query = normalise(raw);
  if (!raw) return [];
  const words = query.split(' ');
  return (indexes[language] ??= index(language))
    .map((item) => ({ entry: item.entry, score: score(item, raw, query, words) }))
    .filter((r) => r.score > 0)
    .toSorted((a, b) => b.score - a.score)
    .map((r) => r.entry);
}
