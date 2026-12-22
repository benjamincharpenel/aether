/** Everything Open Knowledge can show, as one searchable list. Built from the registries alone. */
import { ASSETS } from '@/data/assets';
import { CORRECTIONS } from '@/data/corrections';
import { METHODS } from '@/data/methods';
import { SOURCE_IDS, SOURCES, type SourceId } from '@/data/sources';
import type { Language, Localized } from '@/i18n/types';
import { normalise } from '@/knowledge/atlas/search';
import { MODEL_IDS, MODELS } from '@/knowledge/models';
import type { LibraryView, Room } from '@/stores/library';

export interface Item {
  view: LibraryView & { id: string };
  rooms: readonly Room[];
  title: Localized<string>;
  sub: Localized<string>;
  text: string;
}

const same = (s: string): Localized<string> => ({ fr: s, en: s });
const words = (...parts: (string | number | undefined | null | Localized<string>)[]): string =>
  normalise(parts.map((p) => (p && typeof p === 'object' ? `${p.fr} ${p.en}` : (p ?? ''))).join(' '));

/** Tables, catalogues and conventions, as opposed to papers. */
const isData = (id: SourceId): boolean => ['catalogue', 'dataset', 'standard'].includes(SOURCES[id].type);

export const reference = (id: SourceId): string => {
  const s = SOURCES[id];
  return [s.authors, s.year].filter(Boolean).join(', ');
};

export const ITEMS: readonly Item[] = [
  ...[...SOURCE_IDS]
    .toSorted((a, b) => (SOURCES[b].year ?? 0) - (SOURCES[a].year ?? 0) || SOURCES[a].authors.localeCompare(SOURCES[b].authors, 'en'))
    .map((id): Item => {
      const s = SOURCES[id];
      return { view: { kind: 'source', id }, rooms: isData(id) ? ['references', 'catalogues'] : ['references'], title: same(s.title), sub: same(reference(id)), text: words(id, s.title, s.authors, s.year, s.venue, s.doi, s.arxiv, ...s.check.found) };
    }),
  ...MODEL_IDS.map((id): Item => {
    const m = MODELS[id];
    return { view: { kind: 'model', id }, rooms: ['models'], title: m.title, sub: m.represents, text: words(id, m.title, m.represents, ...m.equations.map((e) => e.text), ...m.assumptions, ...m.simplifications, ...m.absent, ...m.validity) };
  }),
  ...ASSETS.map((a): Item => ({ view: { kind: 'asset', id: a.id }, rooms: a.kind === 'data' ? ['catalogues', 'credits'] : ['credits'], title: a.title, sub: a.license, text: words(a.id, a.title, a.author, a.license, a.origin) })),
  ...CORRECTIONS.map((c): Item => ({ view: { kind: 'correction', id: c.id }, rooms: ['corrections'], title: c.title, sub: same(`${c.id}, v${c.version}`), text: words(c.id, c.title, c.before, c.after, c.why, c.version) })),
  ...METHODS.map((m): Item => ({ view: { kind: 'method', id: m.id }, rooms: ['methods'], title: m.title, sub: m.paragraphs[0] ?? same(''), text: words(m.title, ...m.paragraphs) })),
];

export const itemsIn = (room: Room): readonly Item[] => ITEMS.filter((i) => i.rooms.includes(room));

/** Items holding every word, those whose title or author does first. */
export function find(query: string, lang: Language): Item[] {
  const asked = normalise(query).split(' ').filter(Boolean);
  if (asked.length === 0) return [];
  const head = (i: Item): string => normalise(`${i.view.id} ${i.title[lang]} ${i.view.kind === 'source' ? i.sub[lang] : ''}`);
  return ITEMS.filter((i) => asked.every((w) => i.text.includes(w) || head(i).includes(w)))
    .map((item) => ({ item, first: asked.every((w) => head(item).includes(w)) }))
    .toSorted((a, b) => Number(b.first) - Number(a.first))
    .map((r) => r.item);
}
