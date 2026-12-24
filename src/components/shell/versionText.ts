import { channelOf, type BuildInfo } from '@/core/version';
import type { Copy } from '@/i18n';
import type { Language } from '@/i18n/types';

type Words = Copy['version'];
export interface VersionLine {
  id: 'version' | 'status' | 'name' | 'phase' | 'commit' | 'date' | 'kind';
  label: string;
  value: string;
}

/** In the clock of the reader. */
const localDate = (iso: string, lang: Language): string =>
  new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
/** The same for whoever reads the copied text, wherever they are. */
const universalDate = (iso: string): string => `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;

export function versionLines(info: BuildInfo, words: Words, date: (iso: string) => string): VersionLine[] {
  const commit = info.commit ?? words.unknown;
  return [
    { id: 'version', label: words.version, value: `v${info.version}` },
    // Where the version stands is one thing, how this copy was compiled is another.
    { id: 'status', label: words.status, value: words.statuses[channelOf(info.version)] },
    { id: 'name', label: words.name, value: info.name },
    { id: 'phase', label: words.phase, value: info.phase },
    { id: 'commit', label: words.commit, value: info.modified ? `${commit}, ${words.modified}` : commit },
    { id: 'date', label: info.kind === 'server' ? words.started : words.built, value: date(info.date) },
    { id: 'kind', label: words.kind, value: words.kinds[info.kind] },
  ];
}

export const shownLines = (info: BuildInfo, words: Words, lang: Language): VersionLine[] => versionLines(info, words, (iso) => localDate(iso, lang));

/** What is copied: one line per fact, to paste into a report or a message. */
export const versionText = (info: BuildInfo, words: Words, lang: Language): string =>
  ['AETHER', ...versionLines(info, words, universalDate).map((l) => `${l.label}${lang === 'fr' ? '\u00a0' : ''}: ${l.value}`)].join('\n');
