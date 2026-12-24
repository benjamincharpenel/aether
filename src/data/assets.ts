/**
 * What the project contains besides its own code: where each thing comes from, under which terms, and
 * what is still unsettled. The npm packages of the build are listed in packages.json, written by
 * `npm run notices`. `docs/ASSETS.md` is written from both.
 */
import type { Localized } from '@/i18n/types';
import { COMPOSITIONS, mayBeShared } from './music';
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
  /** For what is heard: which files, how they were made, what was checked, and who still has to approve. */
  making?: {
    files: string;
    method: Localized<string>;
    tools: string;
    checked: Localized<string>;
    validation: Localized<string>;
  };
}

const t = (fr: string, en: string): Localized<string> => ({ fr, en });
const NONE = t('Aucune.', 'None.');
const OWN = t('Création du projet. Aucune licence publique choisie : tous droits réservés.', 'Made for the project. No public licence chosen: all rights reserved.');
const OFL = t('SIL Open Font License 1.1', 'SIL Open Font License 1.1');
const FONT_DUTY = t('Texte de la licence livré avec l’application. La police n’est ni vendue seule, ni renommée, ni modifiée.', 'Text of the licence shipped with the application. The font is neither sold on its own, nor renamed, nor modified.');
const SUBSET = t('Aucune ici. Fontsource distribue la police découpée par alphabets.', 'None here. Fontsource distributes the font split by alphabets.');
const AI = t('Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.', 'The status of content made with AI assistance, and what the founder can claim on it, call for legal advice.');

const CC0 = t('CC0 1.0, lue dans le fichier LICENSE du dépôt le 22 décembre 2026. L’auteur renonce à ses droits, voisins compris, autant que la loi le permet.', 'CC0 1.0, read in the LICENSE file of the repository on 22 December 2026. The author waives their rights, related ones included, as far as the law allows.');
const PLAYED = t('Notes recadrées, accordées, transposées, fondues et mélangées dans les pièces. Aucun enregistrement n’est livré seul.', 'Notes trimmed, tuned, transposed, faded and mixed into the pieces. No recording is shipped on its own.');
const CREDIT = t('Aucune obligation légale. La banque demande à être citée : c’est fait ici et dans les avis livrés.', 'No legal duty. The library asks to be credited: done here and in the shipped notices.');
const DECLARED = t('Les droits sont ceux que l’éditeur de la banque déclare. L’accord de chaque interprète n’a pas été vérifié séparément.', 'The rights are those the publisher of the library states. The agreement of each performer was not checked separately.');
const INSTRUMENTS = t('Instruments sous CC0 : voir les deux banques, citées par courtoisie. L’encodeur et les outils n’imposent rien au résultat.', 'Instruments under CC0: see the two libraries, credited out of courtesy. The encoder and the tools claim nothing on the result.');
const LIKENESS = t('Aucune recherche de ressemblance avec des œuvres existantes n’a pu être faite : à confier à une oreille musicienne avant publication.', 'No search for likeness with existing works could be made: to be entrusted to a musician’s ear before publication.');
const SOUND_TOOLS = 'Python 3, numpy 2.5.3, ffmpeg 6.1.1 (libopus, libmp3lame), tools/score';
const MEASURED = t('22 décembre 2026 : licences lues, durée, niveau, crêtes, clics et frottements d’harmonie mesurés.', '22 December 2026: licences read; length, level, peaks, clicks and harmonic clashes measured.');
const APPROVED = t('Approuvé par le fondateur après écoute, le 22 décembre 2026.', 'Approved by the founder after listening, on 22 December 2026.');

/** One sheet per composition. Nothing legal is written here that nobody has read. */
const composition = (id: 'aether' | 'genesis', length: string): Asset => {
  const piece = COMPOSITIONS.find((c) => c.id === id);
  if (!piece) throw new Error(`no composition ${id}`);
  const { dated, sunoId } = piece.provenance;
  return {
    id: `music-${id}`, kind: 'sound', shipped: mayBeShared(piece), title: t(`Musique « ${piece.title} »`, `Music, “${piece.title}”`), author: 'Suno',
    origin: t(`Morceau de ${length} généré avec Suno, un outil d’intelligence artificielle, sur une direction musicale du fondateur et de ChatGPT, puis choisi par le fondateur. Ni composé ni enregistré par des musiciens. Date et identifiant lus dans le fichier : ${dated}, ${sunoId}.`, `Piece of ${length} generated with Suno, an artificial intelligence tool, under the musical direction of the founder and ChatGPT, then chosen by the founder. Neither composed nor recorded by musicians. Date and identifier read in the file: ${dated}, ${sunoId}.`),
    version: null,
    license: t('Conditions de Suno non vérifiées. Le fondateur déclare avoir créé ce morceau, et a décidé de le garder dans le dépôt du projet. Il reste hors des versions diffusées de l’application.', 'Terms of Suno not checked. The founder states that they created this piece, and decided to keep it in the repository of the project. It stays out of the versions of the application that are shared.'),
    changes: t('Aucune : le fichier est lu tel qu’il a été fourni. Seul son niveau est abaissé à la lecture.', 'None: the file is played as it was provided. Only its level is lowered on playback.'),
    duties: [],
    open: [
      t('Conditions de Suno, et formule de l’abonnement au moment de la génération : à vérifier par le fondateur avec ChatGPT. Non renseignées ici.', 'Terms of Suno, and plan of the account at the time of the generation: to be checked by the founder with ChatGPT. Not filled in here.'),
      AI, LIKENESS,
    ],
    making: {
      files: `music/${piece.file}`,
      method: t('Généré par Suno, un service d’intelligence artificielle. Consignes et réglages non transmis au projet.', 'Generated by Suno, an artificial intelligence service. Prompts and settings not passed on to the project.'),
      tools: 'Suno', checked: t('24 décembre 2026 : format, durée, niveau, crêtes et silences mesurés. Aucune écoute par l’assistant.', '24 December 2026: format, length, level, peaks and silences measured. Not listened to by the assistant.'),
      validation: t('Approuvé par le fondateur, le 24 décembre 2026. Cette approbation est artistique, pas juridique.', 'Approved by the founder, on 24 December 2026. This approval is artistic, not legal.'),
    },
  };
};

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
    id: 'poppins', kind: 'font', shipped: true, title: t('Police Poppins', 'Poppins typeface'), author: 'The Poppins Project Authors, Indian Type Foundry',
    origin: t('Paquet @fontsource/poppins, graisses 400 et 500.', 'Package @fontsource/poppins, weights 400 and 500.'), version: '5.3.1', license: OFL, changes: SUBSET, duties: [FONT_DUTY], open: [],
  },
  {
    id: 'figures', kind: 'font', shipped: true, title: t('Chiffres et signes dérivés de Poppins', 'Figures and signs derived from Poppins'), author: 'The Poppins Project Authors ; AETHER',
    origin: t('Fabriqués depuis Poppins par scripts/build-figures-font.py : src/assets/fonts/aether-figures-400.woff2, aether-figures-500.woff2.', 'Made from Poppins by scripts/build-figures-font.py: src/assets/fonts/aether-figures-400.woff2, aether-figures-500.woff2.'), version: null, license: OFL,
    changes: t('Poppins n’a ni chiffres à largeur fixe, ni certains signes. Les dix chiffres sont replacés sur une largeur commune. Les exposants, indices et signes reprennent ses lettres réduites ou l’épaisseur de ses traits.', 'Poppins has neither figures of one width nor some of the signs. The ten figures are set on a common width. Superscripts, subscripts and signs reuse its letters, reduced, or the thickness of its strokes.'),
    duties: [
      t('Une version modifiée reste sous OFL 1.1, avec le texte de la licence et la mention de l’original : fait, dans le fichier et dans les avis livrés.', 'A modified version stays under the OFL 1.1, with the text of the licence and the notice of the original: done, in the file and in the shipped notices.'),
      t('Un nom réservé ne peut pas être repris : la licence de Poppins n’en réserve aucun, et cette police porte un autre nom.', 'A reserved name cannot be reused: the licence of Poppins reserves none, and this font bears another name.'),
    ],
    open: [],
  },
  {
    id: 'manrope', kind: 'font', shipped: true, title: t('Lettres grecques de Manrope', 'Greek letters of Manrope'), author: 'The Manrope Project Authors',
    origin: t('Paquet @fontsource-variable/manrope, seul le fichier des lettres grecques, que Poppins n’a pas.', 'Package @fontsource-variable/manrope, only the file of Greek letters, which Poppins does not have.'), version: '5.3.2', license: OFL, changes: SUBSET, duties: [FONT_DUTY], open: [],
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
  composition('aether', '4 min 44 s'),
  composition('genesis', '4 min 48 s'),
  {
    id: 'beyondTheHorizonWeightless', kind: 'sound', shipped: false, title: t('Musique « Beyond the Horizon », variation en apesanteur', 'Music, “Beyond the Horizon”, weightless variation'), author: 'AETHER',
    origin: t('Variation plus douce de la pièce originale, 6 min 32 s, écrite après la première écoute du fondateur, avec une assistance par IA. Même thème, même harmonie. Aucune mélodie, aucun arrangement ni enregistrement d’une autre œuvre n’a été utilisé.', 'Softer variation of the original piece, 6 min 32 s, written after the founder’s first listening, with AI assistance. Same theme, same harmony. No melody, arrangement or recording of another work was used.'), version: null, license: OWN, changes: NONE,
    duties: [INSTRUMENTS], open: [AI, LIKENESS],
    making: { files: 'archive/audio/beyond-the-horizon-weightless.{webm,mp3}', method: t('Partition écrite en code, jouée par des instruments enregistrés, mélangée et réverbérée par calcul. Refaite à l’identique par les commandes du dépôt.', 'Score written in code, played by recorded instruments, mixed and given its room by computation. Made again identically by the commands of the repository.'), tools: SOUND_TOOLS, checked: MEASURED, validation: t('Version choisie par le fondateur après écoute, le 22 décembre 2026. Archivée le 24 décembre 2026, quand AETHER et GENESIS l’ont remplacée.', 'Version chosen by the founder after listening, on 22 December 2026. Archived on 24 December 2026, when AETHER and GENESIS replaced it.') },
  },
  {
    id: 'beyondTheHorizon', kind: 'sound', shipped: false, title: t('Musique « Beyond the Horizon », première version', 'Music, “Beyond the Horizon”, first version'), author: 'AETHER',
    origin: t('La pièce originale, 6 min 32 s, écrite pour SINGULARITY avec une assistance par IA. Gardée telle quelle pour être comparée.', 'The original piece, 6 min 32 s, written for SINGULARITY with AI assistance. Kept as it was, to be compared.'), version: null, license: OWN, changes: NONE,
    duties: [INSTRUMENTS], open: [AI, LIKENESS],
    making: { files: 'archive/audio/beyond-the-horizon.{webm,mp3}', method: t('Partition écrite en code, jouée par des instruments enregistrés, mélangée et réverbérée par calcul.', 'Score written in code, played by recorded instruments, mixed and given its room by computation.'), tools: SOUND_TOOLS, checked: MEASURED, validation: t('Écoutée par le fondateur le 22 décembre 2026 : appréciée, mais il lui manquait de la douceur. La variation lui a été préférée.', 'Heard by the founder on 22 December 2026: liked, but missing some softness. The variation was preferred.') },
  },
  {
    id: 'ambience', kind: 'sound', shipped: true, title: t('Ambiances de SINGULARITY', 'Ambience of SINGULARITY'), author: 'AETHER',
    origin: t('Deux couches originales : l’air et les métaux frottés, 3 min 24 s ; les cordes graves et un gong ralenti, 2 min 50 s.', 'Two original layers: air and bowed metal, 3 min 24 s; low strings and a slowed gong, 2 min 50 s.'), version: null, license: OWN, changes: NONE,
    duties: [INSTRUMENTS], open: [AI],
    making: { files: 'src/assets/audio/horizon-air.{webm,mp3}, src/assets/audio/horizon-depth.{webm,mp3}', method: t('Mêmes instruments et même méthode que la musique, sur les seules notes ré, la et mi. Le souffle est du bruit filtré par calcul.', 'Same instruments and same method as the music, on the notes D, A and E alone. The breath is noise filtered by computation.'), tools: SOUND_TOOLS, checked: MEASURED, validation: APPROVED },
  },
  {
    id: 'signs', kind: 'sound', shipped: true, title: t('Huit sons d’interaction', 'Eight interaction sounds'), author: 'AETHER',
    origin: t('Une à quatre notes de harpe, de vibraphone et de carillon à main, tirées du motif de la musique.', 'One to four notes of harp, vibraphone and hand chimes, taken from the motif of the music.'), version: null, license: OWN, changes: NONE,
    duties: [INSTRUMENTS], open: [AI],
    making: { files: 'src/assets/audio/signs/*.{webm,mp3}', method: t('Même méthode que la musique.', 'Same method as the music.'), tools: SOUND_TOOLS, checked: MEASURED, validation: APPROVED },
  },
  {
    id: 'vsco', kind: 'sound', shipped: true, title: t('Instruments d’orchestre, VSCO 2 Community Edition', 'Orchestral instruments, VSCO 2 Community Edition'), author: 'Versilian Studios LLC, Sam Gossner',
    origin: t('github.com/sgossner/VSCO-2-CE, révision 4403009. Violons, altos, violoncelles, contrebasse, cor et flûte.', 'github.com/sgossner/VSCO-2-CE, revision 4403009. Violins, violas, cellos, double bass, horn and flute.'), version: '4403009',
    license: CC0, changes: PLAYED, duties: [CREDIT], open: [DECLARED],
  },
  {
    id: 'vcsl', kind: 'sound', shipped: true, title: t('Piano, harpe et percussions, Versilian Community Sample Library', 'Piano, harp and percussion, Versilian Community Sample Library'), author: 'Versilian Studios LLC, Sam Gossner',
    origin: t('github.com/sgossner/VCSL, révision c1ea7bc. Piano Steinway B, harpe de concert, vibraphone, carillon à main, verres frottés et gong.', 'github.com/sgossner/VCSL, revision c1ea7bc. Steinway B piano, concert harp, vibraphone, hand chimes, rubbed glasses and gong.'), version: 'c1ea7bc',
    license: CC0, changes: PLAYED, duties: [CREDIT], open: [DECLARED],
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
