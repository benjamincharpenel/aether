import type { Language } from '@/i18n/types';

export const NATURES = ['science', 'source', 'translation', 'display', 'other'] as const;
export type Nature = (typeof NATURES)[number];

export interface Report {
  module: string;
  about: string;
  nature: Nature;
  description: string;
  reference: string;
  version: string;
  language: Language;
}

const WORDS = {
  fr: {
    title: 'Signalement pour AETHER', module: 'Module', about: 'Sujet', nature: 'Nature', version: 'Version', language: 'Langue', description: 'Description', reference: 'Référence proposée', none: 'non précisé',
    natures: { science: 'Erreur scientifique', source: 'Source absente ou inadaptée', translation: 'Texte ou traduction', display: 'Affichage ou fonctionnement', other: 'Autre' },
  },
  en: {
    title: 'Report for AETHER', module: 'Module', about: 'Subject', nature: 'Kind', version: 'Version', language: 'Language', description: 'Description', reference: 'Suggested reference', none: 'not given',
    natures: { science: 'Scientific mistake', source: 'Missing or unsuitable source', translation: 'Text or translation', display: 'Display or behaviour', other: 'Other' },
  },
} as const;

export const natureName = (nature: Nature, lang: Language): string => WORDS[lang].natures[nature];

/** The report as plain text. It is built here and stays here: nothing in AETHER sends it. */
export function writeReport(r: Report): string {
  const w = WORDS[r.language];
  const line = (name: string, value: string): string => `${name}${r.language === 'fr' ? '\u00a0:' : ':'} ${value.trim() || w.none}`;
  return [
    w.title,
    '',
    line(w.module, r.module),
    line(w.about, r.about),
    line(w.nature, w.natures[r.nature]),
    line(w.version, r.version),
    line(w.language, r.language),
    '',
    line(w.description, `\n${r.description.trim() || w.none}`).replace(': \n', ':\n'),
    '',
    line(w.reference, r.reference),
    '',
  ].join('\n');
}
