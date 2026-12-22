/** How AETHER works with knowledge, in plain words. Shown by Open Knowledge under Methods. */
import type { Localized } from '@/i18n/types';

export interface Method {
  id: string;
  title: Localized<string>;
  paragraphs: readonly Localized<string>[];
}

const t = (fr: string, en: string): Localized<string> => ({ fr, en });

export const METHODS: readonly Method[] = [
  {
    id: 'labels', title: t('Cinq étiquettes', 'Five labels'),
    paragraphs: [
      t('Observé : mesuré ou détecté, avec une source. Calculé : découle d’équations établies. Hypothèse : repose sur un modèle non confirmé ou incomplet.', 'Observed: measured or detected, with a source. Calculated: follows from established equations. Hypothesis: rests on an unconfirmed or incomplete model.'),
      t('Approximation : une simplification connue. Artistique : un choix visuel ou sonore, sans valeur physique.', 'Approximation: a known simplification. Artistic: a visual or sound choice, without physical value.'),
      t('Une définition ou une convention ne porte pas d’étiquette : elle n’est ni vraie ni fausse.', 'A definition or a convention bears no label: it is neither true nor false.'),
      t('Une fiche de modèle dit autre chose : ce qu’est le modèle. Un modèle théorique repose sur des hypothèses, listées à part, mais ce n’est pas une simple hypothèse. Ce qu’il donne est calculé ; seule une mesure est observée.', 'A model sheet tells something else: what the model is. A theoretical model rests on assumptions, listed apart, but it is not a mere hypothesis. What it gives is calculated; only a measurement is observed.'),
    ],
  },
  {
    id: 'sources', title: t('Ce que veut dire « vérifiée »', 'What “checked” means'),
    paragraphs: [
      t('Vérifiée : le document, ou sa prépublication, a été ouvert, et ce que l’on en tire y a été retrouvé. Partielle : seulement une partie. Par extraits : le document n’a jamais été ouvert ; un moteur de recherche ou un autre document le cite.', 'Checked: the document, or its preprint, was opened, and what is taken from it was found in it. Partial: only some of it. Extracts: the document was never opened; a search engine or another document quotes it.'),
      t('Cela ne dit pas que l’on a tout compris, ni que l’article a raison. Chaque fiche précise ce qui a été contrôlé.', 'It does not say that everything was understood, nor that the paper is right. Each sheet tells what was controlled.'),
    ],
  },
  {
    id: 'numbers', title: t('Comment les nombres sont contrôlés', 'How numbers are checked'),
    paragraphs: [
      t('Chaque formule affichée est recalculée par un test, comparée au calcul qui dessine la scène, et ses unités doivent être les mêmes des deux côtés.', 'Each formula displayed is recomputed by a test, compared with the computation that draws the scene, and its units must be the same on both sides.'),
      t('Un test dit que le calcul suit l’équation. Il ne dit pas que l’équation décrit la nature.', 'A test says that the computation follows the equation. It does not say that the equation describes nature.'),
    ],
  },
  {
    id: 'people', title: t('Qui a vérifié', 'Who checked'),
    paragraphs: [
      t('Les textes, le code et ces vérifications ont été faits avec des assistants d’intelligence artificielle, sous la direction du fondateur.', 'The texts, the code and these checks were made with artificial intelligence assistants, under the direction of the founder.'),
      t('Aucun astrophysicien ne les a encore relus. Des erreurs sont possibles. Signalez-les : c’est ainsi qu’AETHER s’améliore.', 'No astrophysicist has reviewed them yet. Mistakes are possible. Report them: this is how AETHER gets better.'),
    ],
  },
  {
    id: 'privacy', title: t('Ce qu’AETHER garde de vous', 'What AETHER keeps about you'),
    paragraphs: [
      t('Vos réglages et l’avancement de la prise en main, dans ce navigateur seulement. Ni compte, ni cookie, ni mesure d’audience, ni envoi.', 'Your settings and your progress in the first steps, in this browser only. No account, no cookie, no audience measurement, nothing sent.'),
      t('Tout s’efface dans Paramètres, « Réinitialiser les préférences ». L’hébergeur de la page peut, lui, tenir ses propres journaux.', 'Everything can be erased in Settings, “Reset preferences”. The host of the page may keep logs of its own.'),
    ],
  },
  {
    id: 'disclaimer', title: t('Ce qu’AETHER n’est pas', 'What AETHER is not'),
    paragraphs: [
      t('Ni un instrument de mesure, ni un logiciel de recherche, ni une source à citer : remontez aux références.', 'Neither a measuring instrument, nor research software, nor a source to cite: go back to the references.'),
      t('La scène est calculée. Aucune image n’est une photographie d’un trou noir.', 'The scene is computed. No image is a photograph of a black hole.'),
    ],
  },
];
