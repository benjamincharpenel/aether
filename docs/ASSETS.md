# Ressources

> Écrit à partir de `src/data/assets.ts et src/data/packages.json` par `npm run docs`. Ne pas modifier à la main : corriger le registre.

Les obligations et les questions juridiques sont dans [LICENSES.md](LICENSES.md).

## Catalogue d’étoiles, stars.txt

- **Auteur** : David Nash (astronexus) ; **version** : 4.1 ; **livrée** : oui
- **Origine** : HYG Database v4.1, fichier hygdata_v41.csv, transformé par scripts/build-star-catalog.mjs.
- **Licence** : CC BY-SA 4.0, pour le catalogue comme pour le fichier transformé.
- **Modifications** : 41 487 étoiles retenues jusqu’à la magnitude 8, Soleil retiré, coordonnées changées en directions, cinq valeurs par étoile, couleur solaire donnée aux 112 étoiles qui n’en ont pas.
- **Obligations**
  - Citer l’auteur, la licence et les modifications : fait ici, dans les crédits et dans les avis livrés.
  - Partager le fichier transformé aux mêmes conditions : fait, il est annoncé sous CC BY-SA 4.0.
- **Questions ouvertes**
  - Les images et les captures où ce ciel apparaît sont-elles une adaptation du catalogue ? La réponse n’est pas établie.
  - Rien n’indique que la licence s’étende au code d’AETHER, qui lit le fichier sans l’incorporer ; à confirmer par un juriste avant publication.

## Police Poppins

- **Auteur** : The Poppins Project Authors, Indian Type Foundry ; **version** : 5.3.1 ; **livrée** : oui
- **Origine** : Paquet @fontsource/poppins, graisses 400 et 500.
- **Licence** : SIL Open Font License 1.1
- **Modifications** : Aucune ici. Fontsource distribue la police découpée par alphabets.
- **Obligations**
  - Texte de la licence livré avec l’application. La police n’est ni vendue seule, ni renommée, ni modifiée.

## Chiffres et signes dérivés de Poppins

- **Auteur** : The Poppins Project Authors ; AETHER ; **version** : non renseignée ; **livrée** : oui
- **Origine** : Fabriqués depuis Poppins par scripts/build-figures-font.py : src/assets/fonts/aether-figures-400.woff2, aether-figures-500.woff2.
- **Licence** : SIL Open Font License 1.1
- **Modifications** : Poppins n’a ni chiffres à largeur fixe, ni certains signes. Les dix chiffres sont replacés sur une largeur commune. Les exposants, indices et signes reprennent ses lettres réduites ou l’épaisseur de ses traits.
- **Obligations**
  - Une version modifiée reste sous OFL 1.1, avec le texte de la licence et la mention de l’original : fait, dans le fichier et dans les avis livrés.
  - Un nom réservé ne peut pas être repris : la licence de Poppins n’en réserve aucun, et cette police porte un autre nom.

## Lettres grecques de Manrope

- **Auteur** : The Manrope Project Authors ; **version** : 5.3.2 ; **livrée** : oui
- **Origine** : Paquet @fontsource-variable/manrope, seul le fichier des lettres grecques, que Poppins n’a pas.
- **Licence** : SIL Open Font License 1.1
- **Modifications** : Aucune ici. Fontsource distribue la police découpée par alphabets.
- **Obligations**
  - Texte de la licence livré avec l’application. La police n’est ni vendue seule, ni renommée, ni modifiée.

## Polices mathématiques de KaTeX

- **Auteur** : Design Science, Inc. ; Khan Academy ; **version** : 0.19.1 ; **livrée** : oui
- **Origine** : Paquet katex. La licence est écrite dans les fichiers eux-mêmes.
- **Licence** : SIL Open Font License 1.1, alors que le paquet annonce MIT pour l’ensemble.
- **Modifications** : Aucune.
- **Obligations**
  - Texte de la licence livré avec l’application. La police n’est ni vendue seule, ni renommée, ni modifiée.

## Vues de SINGULARITY dans Explorer

- **Auteur** : AETHER ; **version** : celle de l’application ; **livrée** : oui
- **Origine** : Huit captures du moteur, faites par scripts/capture-destinations.mjs.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.
- **Questions ouvertes**
  - Le ciel de ces images vient du catalogue HYG : même question que pour stars.txt.

## Dessins des voyages à venir, logo et figures

- **Auteur** : AETHER ; **version** : celle de l’application ; **livrée** : oui
- **Origine** : Tracés dans le code, avec une assistance par IA. Aucune image extérieure.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.
- **Questions ouvertes**
  - Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.

## Shaders, moteur et interface

- **Auteur** : AETHER ; **version** : celle de l’application ; **livrée** : oui
- **Origine** : Écrits pour le projet avec une assistance par IA. Aucun code tiers copié n’est signalé dans le dépôt.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.
- **Questions ouvertes**
  - Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.

## Musique « AETHER »

- **Auteur** : Suno ; **version** : non renseignée ; **livrée** : non, gardée dans le projet
- **Origine** : Morceau de 4 min 44 s généré avec Suno, un outil d’intelligence artificielle, sur une direction musicale du fondateur et de ChatGPT, puis choisi par le fondateur. Ni composé ni enregistré par des musiciens. Date et identifiant lus dans le fichier : 2026-12-24T17:47:50Z, 684ee1fc-8df1-4b03-bd77-dbce51e47e2d.
- **Licence** : Conditions de Suno non vérifiées. Le fondateur déclare avoir créé ce morceau, et a décidé de le garder dans le dépôt du projet. Il reste hors des versions diffusées de l’application.
- **Modifications** : Aucune : le fichier est lu tel qu’il a été fourni. Seul son niveau est abaissé à la lecture.
- **Fichiers** : `music/AETHER.m4a`
- **Fabrication** : Généré par Suno, un service d’intelligence artificielle. Consignes et réglages non transmis au projet.
- **Outils** : Suno
- **Vérification** : 24 décembre 2026 : format, durée, niveau, crêtes et silences mesurés. Aucune écoute par l’assistant.
- **Validation artistique** : Approuvé par le fondateur, le 24 décembre 2026. Cette approbation est artistique, pas juridique.
- **Questions ouvertes**
  - Conditions de Suno, et formule de l’abonnement au moment de la génération : à vérifier par le fondateur avec ChatGPT. Non renseignées ici.
  - Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.
  - Aucune recherche de ressemblance avec des œuvres existantes n’a pu être faite : à confier à une oreille musicienne avant publication.

## Musique « GENESIS »

- **Auteur** : Suno ; **version** : non renseignée ; **livrée** : non, gardée dans le projet
- **Origine** : Morceau de 4 min 48 s généré avec Suno, un outil d’intelligence artificielle, sur une direction musicale du fondateur et de ChatGPT, puis choisi par le fondateur. Ni composé ni enregistré par des musiciens. Date et identifiant lus dans le fichier : 2026-12-24T17:53:01Z, b274869f-f42d-4ccb-93e6-6bbcbe9b0f94.
- **Licence** : Conditions de Suno non vérifiées. Le fondateur déclare avoir créé ce morceau, et a décidé de le garder dans le dépôt du projet. Il reste hors des versions diffusées de l’application.
- **Modifications** : Aucune : le fichier est lu tel qu’il a été fourni. Seul son niveau est abaissé à la lecture.
- **Fichiers** : `music/GENESIS.m4a`
- **Fabrication** : Généré par Suno, un service d’intelligence artificielle. Consignes et réglages non transmis au projet.
- **Outils** : Suno
- **Vérification** : 24 décembre 2026 : format, durée, niveau, crêtes et silences mesurés. Aucune écoute par l’assistant.
- **Validation artistique** : Approuvé par le fondateur, le 24 décembre 2026. Cette approbation est artistique, pas juridique.
- **Questions ouvertes**
  - Conditions de Suno, et formule de l’abonnement au moment de la génération : à vérifier par le fondateur avec ChatGPT. Non renseignées ici.
  - Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.
  - Aucune recherche de ressemblance avec des œuvres existantes n’a pu être faite : à confier à une oreille musicienne avant publication.

## Musique « Beyond the Horizon », variation en apesanteur

- **Auteur** : AETHER ; **version** : celle de l’application ; **livrée** : non, gardée dans le projet
- **Origine** : Variation plus douce de la pièce originale, 6 min 32 s, écrite après la première écoute du fondateur, avec une assistance par IA. Même thème, même harmonie. Aucune mélodie, aucun arrangement ni enregistrement d’une autre œuvre n’a été utilisé.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.
- **Fichiers** : `archive/audio/beyond-the-horizon-weightless.{webm,mp3}`
- **Fabrication** : Partition écrite en code, jouée par des instruments enregistrés, mélangée et réverbérée par calcul. Refaite à l’identique par les commandes du dépôt.
- **Outils** : Python 3, numpy 2.5.3, ffmpeg 6.1.1 (libopus, libmp3lame), tools/score
- **Vérification** : 22 décembre 2026 : licences lues, durée, niveau, crêtes, clics et frottements d’harmonie mesurés.
- **Validation artistique** : Version choisie par le fondateur après écoute, le 22 décembre 2026. Archivée le 24 décembre 2026, quand AETHER et GENESIS l’ont remplacée.
- **Obligations**
  - Instruments sous CC0 : voir les deux banques, citées par courtoisie. L’encodeur et les outils n’imposent rien au résultat.
- **Questions ouvertes**
  - Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.
  - Aucune recherche de ressemblance avec des œuvres existantes n’a pu être faite : à confier à une oreille musicienne avant publication.

## Musique « Beyond the Horizon », première version

- **Auteur** : AETHER ; **version** : celle de l’application ; **livrée** : non, gardée dans le projet
- **Origine** : La pièce originale, 6 min 32 s, écrite pour SINGULARITY avec une assistance par IA. Gardée telle quelle pour être comparée.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.
- **Fichiers** : `archive/audio/beyond-the-horizon.{webm,mp3}`
- **Fabrication** : Partition écrite en code, jouée par des instruments enregistrés, mélangée et réverbérée par calcul.
- **Outils** : Python 3, numpy 2.5.3, ffmpeg 6.1.1 (libopus, libmp3lame), tools/score
- **Vérification** : 22 décembre 2026 : licences lues, durée, niveau, crêtes, clics et frottements d’harmonie mesurés.
- **Validation artistique** : Écoutée par le fondateur le 22 décembre 2026 : appréciée, mais il lui manquait de la douceur. La variation lui a été préférée.
- **Obligations**
  - Instruments sous CC0 : voir les deux banques, citées par courtoisie. L’encodeur et les outils n’imposent rien au résultat.
- **Questions ouvertes**
  - Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.
  - Aucune recherche de ressemblance avec des œuvres existantes n’a pu être faite : à confier à une oreille musicienne avant publication.

## Ambiances de SINGULARITY

- **Auteur** : AETHER ; **version** : celle de l’application ; **livrée** : oui
- **Origine** : Deux couches originales : l’air et les métaux frottés, 3 min 24 s ; les cordes graves et un gong ralenti, 2 min 50 s.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.
- **Fichiers** : `src/assets/audio/horizon-air.{webm,mp3}, src/assets/audio/horizon-depth.{webm,mp3}`
- **Fabrication** : Mêmes instruments et même méthode que la musique, sur les seules notes ré, la et mi. Le souffle est du bruit filtré par calcul.
- **Outils** : Python 3, numpy 2.5.3, ffmpeg 6.1.1 (libopus, libmp3lame), tools/score
- **Vérification** : 22 décembre 2026 : licences lues, durée, niveau, crêtes, clics et frottements d’harmonie mesurés.
- **Validation artistique** : Approuvé par le fondateur après écoute, le 22 décembre 2026.
- **Obligations**
  - Instruments sous CC0 : voir les deux banques, citées par courtoisie. L’encodeur et les outils n’imposent rien au résultat.
- **Questions ouvertes**
  - Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.

## Huit sons d’interaction

- **Auteur** : AETHER ; **version** : celle de l’application ; **livrée** : oui
- **Origine** : Une à quatre notes de harpe, de vibraphone et de carillon à main, tirées du motif de la musique.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.
- **Fichiers** : `src/assets/audio/signs/*.{webm,mp3}`
- **Fabrication** : Même méthode que la musique.
- **Outils** : Python 3, numpy 2.5.3, ffmpeg 6.1.1 (libopus, libmp3lame), tools/score
- **Vérification** : 22 décembre 2026 : licences lues, durée, niveau, crêtes, clics et frottements d’harmonie mesurés.
- **Validation artistique** : Approuvé par le fondateur après écoute, le 22 décembre 2026.
- **Obligations**
  - Instruments sous CC0 : voir les deux banques, citées par courtoisie. L’encodeur et les outils n’imposent rien au résultat.
- **Questions ouvertes**
  - Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.

## Instruments d’orchestre, VSCO 2 Community Edition

- **Auteur** : Versilian Studios LLC, Sam Gossner ; **version** : 4403009 ; **livrée** : oui
- **Origine** : github.com/sgossner/VSCO-2-CE, révision 4403009. Violons, altos, violoncelles, contrebasse, cor et flûte.
- **Licence** : CC0 1.0, lue dans le fichier LICENSE du dépôt le 22 décembre 2026. L’auteur renonce à ses droits, voisins compris, autant que la loi le permet.
- **Modifications** : Notes recadrées, accordées, transposées, fondues et mélangées dans les pièces. Aucun enregistrement n’est livré seul.
- **Obligations**
  - Aucune obligation légale. La banque demande à être citée : c’est fait ici et dans les avis livrés.
- **Questions ouvertes**
  - Les droits sont ceux que l’éditeur de la banque déclare. L’accord de chaque interprète n’a pas été vérifié séparément.

## Piano, harpe et percussions, Versilian Community Sample Library

- **Auteur** : Versilian Studios LLC, Sam Gossner ; **version** : c1ea7bc ; **livrée** : oui
- **Origine** : github.com/sgossner/VCSL, révision c1ea7bc. Piano Steinway B, harpe de concert, vibraphone, carillon à main, verres frottés et gong.
- **Licence** : CC0 1.0, lue dans le fichier LICENSE du dépôt le 22 décembre 2026. L’auteur renonce à ses droits, voisins compris, autant que la loi le permet.
- **Modifications** : Notes recadrées, accordées, transposées, fondues et mélangées dans les pièces. Aucun enregistrement n’est livré seul.
- **Obligations**
  - Aucune obligation légale. La banque demande à être citée : c’est fait ici et dans les avis livrés.
- **Questions ouvertes**
  - Les droits sont ceux que l’éditeur de la banque déclare. L’accord de chaque interprète n’a pas été vérifié séparément.

## Textes, Atlas et traductions

- **Auteur** : AETHER ; **version** : celle de l’application ; **livrée** : oui
- **Origine** : Rédigés pour le projet avec une assistance par IA, sous la direction du fondateur.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.
- **Questions ouvertes**
  - Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.
  - Aucun spécialiste extérieur ne les a relus.

## Extrait de la table CIE 1931

- **Auteur** : Colour Developers ; **version** : non renseignée ; **livrée** : non, gardée dans le projet
- **Origine** : colour-science/colour, valeurs tous les 20 nm, dans tests/unit/cie1931.ts.
- **Licence** : BSD 3-Clause pour la bibliothèque.
- **Modifications** : Une valeur sur vingt.
- **Obligations**
  - Mention de l’origine et de la licence dans le fichier de test. Non distribué avec l’application.

## Bibliothèques livrées

Relevées dans le build, dépendances indirectes comprises. Textes complets dans `THIRD_PARTY_NOTICES`.

| Paquet | Version | Licence | Titulaire |
| --- | --- | --- | --- |
| `@fontsource-variable/manrope` | 5.3.2 | OFL-1.1 | Copyright 2019 The Manrope Project Authors (https://github.com/googlefonts/manrope) |
| `@fontsource/poppins` | 5.3.1 | OFL-1.1 | Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-ThinItalic.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-ExtraLight.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-ExtraLightItalic.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-Light.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-LightItalic.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-Regular.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-Italic.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-Medium.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-MediumItalic.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-SemiBold.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-SemiBoldItalic.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-Bold.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-BoldItalic.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-ExtraBold.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-ExtraBoldItalic.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-Black.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) Poppins-BlackItalic.ttf: Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins) |
| `@react-three/drei` | 10.7.9 | MIT | Copyright (c) 2020 react-spring |
| `@react-three/fiber` | 9.8.2 | MIT | Copyright (c) 2019-2025 Poimandres |
| `framer-motion` | 15.0.3 | MIT | Copyright (c) 2018 Framer B.V. |
| `its-fine` | 2.1.1 | MIT | Copyright (c) 2022-2025 Poimandres |
| `katex` | 0.19.1 | MIT | Copyright (c) 2013-2020 Khan Academy and other contributors |
| `lucide-react` | 1.95.0 | ISC | Copyright (c) 2026 Lucide Icons and Contributors |
| `motion-dom` | 15.0.3 | MIT | Copyright (c) 2024 [Motion](https://motion.dev) B.V. |
| `motion-utils` | 15.0.0 | MIT | Copyright (c) 2024 [Motion](https://motion.dev) B.V. |
| `react` | 19.3.1 | MIT | voir le texte de la licence |
| `react-dom` | 19.3.1 | MIT | voir le texte de la licence |
| `react-use-measure` | 2.1.7 | MIT | Copyright (c) 2019-2025 Poimandres |
| `rolldown` | 1.5.1 | MIT | Copyright (c) 2024-present VoidZero Inc. & Contributors |
| `scheduler` | 0.28.0 | MIT | voir le texte de la licence |
| `suspend-react` | 0.1.3 | MIT | Copyright (c) 2021 Paul Henschel |
| `three` | 0.188.0 | MIT | Copyright © 2010-2026 three.js authors |
| `use-sync-external-store` | 1.7.0 | MIT | voir le texte de la licence |
| `vite` | 8.4.5 | MIT | Copyright (c) 2019-present, VoidZero Inc. and Vite contributors |
| `zustand` | 5.1.1 | MIT | Copyright (c) 2019 Paul Henschel |
