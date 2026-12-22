/**
 * What the project contains besides its own code: where each thing comes from, under which terms, and
 * what is still unsettled. The npm packages of the build are listed in packages.json, written by
 * `npm run notices`. `docs/ASSETS.md` is written from both.
 */
import type { Localized } from '@/i18n/types';
import type { SourceId } from './sources';

export type AssetKind = 'data' | 'font' | 'image' | 'code' | 'sound' | 'text' | 'test';

export interface Asset {
  id: string;
  kind: AssetKind;
  title: Localized<string>;
  author: string;
  origin: Localized<string>;
  version: string | null;
  license: Localized<string>;
  changes: Localized<string>;
  /** What the terms ask for, and how it is met. */
  duties: readonly Localized<string>[];
  /** Points no one here can settle: they need the founder or a lawyer. */
  open: readonly Localized<string>[];
  /** False for what only serves development and never reaches the build. */
  shipped: boolean;
  source?: SourceId;
}

const t = (fr: string, en: string): Localized<string> => ({ fr, en });
const NONE = t('Aucune.', 'None.');
const OWN = t('Création du projet. Aucune licence publique choisie : tous droits réservés.', 'Made for the project. No public licence chosen: all rights reserved.');
const OFL = t('SIL Open Font License 1.1', 'SIL Open Font License 1.1');
const FONT_DUTY = t('Texte de la licence livré avec l’application. La police n’est ni vendue seule, ni renommée, ni modifiée.', 'Text of the licence shipped with the application. The font is neither sold on its own, nor renamed, nor modified.');
const SUBSET = t('Aucune ici. Fontsource distribue la police découpée par alphabets.', 'None here. Fontsource distributes the font split by alphabets.');
const AI = t('Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.', 'The status of content made with AI assistance, and what the founder can claim on it, call for legal advice.');

export const ASSETS: readonly Asset[] = [
  {
    id: 'stars', kind: 'data', source: 'hyg', shipped: true,
    title: t('Catalogue d’étoiles, stars.txt', 'Star catalogue, stars.txt'),
    author: 'David Nash (astronexus)',
    origin: t('HYG Database v4.1, fichier hygdata_v41.csv, transformé par scripts/build-star-catalog.mjs.', 'HYG Database v4.1, file hygdata_v41.csv, turned by scripts/build-star-catalog.mjs.'),
    version: '4.1',
    license: t('CC BY-SA 4.0, pour le catalogue comme pour le fichier transformé.', 'CC BY-SA 4.0, for the catalogue and for the transformed file alike.'),
    changes: t('41 487 étoiles retenues jusqu’à la magnitude 8, Soleil retiré, coordonnées changées en directions, cinq valeurs par étoile, couleur solaire donnée aux 112 étoiles qui n’en ont pas.', '41,487 stars kept down to magnitude 8, Sun removed, coordinates turned into directions, five values per star, solar colour given to the 112 stars that have none.'),
    duties: [
      t('Citer l’auteur, la licence et les modifications : fait ici, dans les crédits et dans les avis livrés.', 'Name the author, the licence and the changes: done here, in the credits and in the shipped notices.'),
      t('Partager le fichier transformé aux mêmes conditions : fait, il est annoncé sous CC BY-SA 4.0.', 'Share the transformed file under the same terms: done, it is stated to be under CC BY-SA 4.0.'),
    ],
    open: [
      t('Les images et les captures où ce ciel apparaît sont-elles une adaptation du catalogue ? La réponse n’est pas établie.', 'Are images and captures showing this sky an adaptation of the catalogue? The answer is not settled.'),
      t('Rien n’indique que la licence s’étende au code d’AETHER, qui lit le fichier sans l’incorporer ; à confirmer par un juriste avant publication.', 'Nothing suggests that the licence extends to the code of AETHER, which reads the file without merging with it; to be confirmed by a lawyer before publication.'),
    ],
  },
  {
    id: 'newsreader', kind: 'font', shipped: true, title: t('Police Newsreader', 'Newsreader typeface'), author: 'The Newsreader Project Authors, Production Type',
    origin: t('Paquet @fontsource-variable/newsreader.', 'Package @fontsource-variable/newsreader.'), version: '5.3.1', license: OFL, changes: SUBSET, duties: [FONT_DUTY], open: [],
  },
  {
    id: 'hankenGrotesk', kind: 'font', shipped: true, title: t('Police Hanken Grotesk', 'Hanken Grotesk typeface'), author: 'The Hanken Grotesk Project Authors',
    origin: t('Paquet @fontsource-variable/hanken-grotesk.', 'Package @fontsource-variable/hanken-grotesk.'), version: '5.3.1', license: OFL, changes: SUBSET, duties: [FONT_DUTY], open: [],
  },
  {
    id: 'plexMono', kind: 'font', shipped: true, title: t('Police IBM Plex Mono', 'IBM Plex Mono typeface'), author: 'IBM Corp.',
    origin: t('Paquet @fontsource/ibm-plex-mono.', 'Package @fontsource/ibm-plex-mono.'), version: '5.3.2', license: OFL, changes: SUBSET, duties: [FONT_DUTY], open: [],
  },
  {
    id: 'katexFonts', kind: 'font', shipped: true, title: t('Polices mathématiques de KaTeX', 'KaTeX mathematical fonts'), author: 'Design Science, Inc. ; Khan Academy',
    origin: t('Paquet katex. La licence est écrite dans les fichiers eux-mêmes.', 'Package katex. The licence is written in the files themselves.'), version: '0.19.1',
    license: t('SIL Open Font License 1.1, alors que le paquet annonce MIT pour l’ensemble.', 'SIL Open Font License 1.1, while the package states MIT for the whole.'),
    changes: NONE, duties: [FONT_DUTY], open: [],
  },
  {
    id: 'captures', kind: 'image', shipped: true, title: t('Vues de SINGULARITY dans Explorer', 'Views of SINGULARITY in Explore'), author: 'AETHER',
    origin: t('Huit captures du moteur, faites par scripts/capture-destinations.mjs.', 'Eight captures of the engine, made by scripts/capture-destinations.mjs.'), version: null, license: OWN, changes: NONE, duties: [],
    open: [t('Le ciel de ces images vient du catalogue HYG : même question que pour stars.txt.', 'The sky in these images comes from the HYG catalogue: same question as for stars.txt.')],
  },
  {
    id: 'drawings', kind: 'image', shipped: true, title: t('Dessins des voyages à venir, logo et figures', 'Drawings of the journeys to come, logo and figures'), author: 'AETHER',
    origin: t('Tracés dans le code, avec une assistance par IA. Aucune image extérieure.', 'Drawn in code, with AI assistance. No outside image.'), version: null, license: OWN, changes: NONE, duties: [], open: [AI],
  },
  {
    id: 'shaders', kind: 'code', shipped: true, title: t('Shaders, moteur et interface', 'Shaders, engine and interface'), author: 'AETHER',
    origin: t('Écrits pour le projet avec une assistance par IA. Aucun code tiers copié n’est signalé dans le dépôt.', 'Written for the project with AI assistance. No copied third-party code is reported in the repository.'), version: null, license: OWN, changes: NONE, duties: [], open: [AI],
  },
  {
    id: 'ambience', kind: 'sound', shipped: true, title: t('Ambiance sonore', 'Sound ambience'), author: 'AETHER',
    origin: t('Calculée dans le navigateur. Aucun enregistrement, aucune banque de sons.', 'Computed in the browser. No recording, no sound library.'), version: null, license: OWN, changes: NONE, duties: [], open: [],
  },
  {
    id: 'texts', kind: 'text', shipped: true, title: t('Textes, Atlas et traductions', 'Texts, Atlas and translations'), author: 'AETHER',
    origin: t('Rédigés pour le projet avec une assistance par IA, sous la direction du fondateur.', 'Written for the project with AI assistance, under the direction of the founder.'), version: null, license: OWN, changes: NONE,
    duties: [], open: [AI, t('Aucun spécialiste extérieur ne les a relus.', 'No outside specialist has reviewed them.')],
  },
  {
    id: 'cieTable', kind: 'test', source: 'cie1931', shipped: false, title: t('Extrait de la table CIE 1931', 'Extract of the CIE 1931 table'), author: 'Colour Developers',
    origin: t('colour-science/colour, valeurs tous les 20 nm, dans tests/unit/cie1931.ts.', 'colour-science/colour, values every 20 nm, in tests/unit/cie1931.ts.'), version: null,
    license: t('BSD 3-Clause pour la bibliothèque.', 'BSD 3-Clause for the library.'), changes: t('Une valeur sur vingt.', 'One value in twenty.'),
    duties: [t('Mention de l’origine et de la licence dans le fichier de test. Non distribué avec l’application.', 'Origin and licence stated in the test file. Not distributed with the application.')], open: [],
  },
];
