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

## Police Newsreader

- **Auteur** : The Newsreader Project Authors, Production Type ; **version** : 5.3.1 ; **livrée** : oui
- **Origine** : Paquet @fontsource-variable/newsreader.
- **Licence** : SIL Open Font License 1.1
- **Modifications** : Aucune ici. Fontsource distribue la police découpée par alphabets.
- **Obligations**
  - Texte de la licence livré avec l’application. La police n’est ni vendue seule, ni renommée, ni modifiée.

## Police Hanken Grotesk

- **Auteur** : The Hanken Grotesk Project Authors ; **version** : 5.3.1 ; **livrée** : oui
- **Origine** : Paquet @fontsource-variable/hanken-grotesk.
- **Licence** : SIL Open Font License 1.1
- **Modifications** : Aucune ici. Fontsource distribue la police découpée par alphabets.
- **Obligations**
  - Texte de la licence livré avec l’application. La police n’est ni vendue seule, ni renommée, ni modifiée.

## Police IBM Plex Mono

- **Auteur** : IBM Corp. ; **version** : 5.3.2 ; **livrée** : oui
- **Origine** : Paquet @fontsource/ibm-plex-mono.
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

- **Auteur** : AETHER ; **version** : sans objet ou inconnue ; **livrée** : oui
- **Origine** : Huit captures du moteur, faites par scripts/capture-destinations.mjs.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.
- **Questions ouvertes**
  - Le ciel de ces images vient du catalogue HYG : même question que pour stars.txt.

## Dessins des voyages à venir, logo et figures

- **Auteur** : AETHER ; **version** : sans objet ou inconnue ; **livrée** : oui
- **Origine** : Tracés dans le code, avec une assistance par IA. Aucune image extérieure.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.
- **Questions ouvertes**
  - Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.

## Shaders, moteur et interface

- **Auteur** : AETHER ; **version** : sans objet ou inconnue ; **livrée** : oui
- **Origine** : Écrits pour le projet avec une assistance par IA. Aucun code tiers copié n’est signalé dans le dépôt.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.
- **Questions ouvertes**
  - Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.

## Ambiance sonore

- **Auteur** : AETHER ; **version** : sans objet ou inconnue ; **livrée** : oui
- **Origine** : Calculée dans le navigateur. Aucun enregistrement, aucune banque de sons.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.

## Textes, Atlas et traductions

- **Auteur** : AETHER ; **version** : sans objet ou inconnue ; **livrée** : oui
- **Origine** : Rédigés pour le projet avec une assistance par IA, sous la direction du fondateur.
- **Licence** : Création du projet. Aucune licence publique choisie : tous droits réservés.
- **Modifications** : Aucune.
- **Questions ouvertes**
  - Le statut des contenus produits avec une assistance par IA, et ce que le fondateur peut revendiquer dessus, relèvent d’un avis juridique.
  - Aucun spécialiste extérieur ne les a relus.

## Extrait de la table CIE 1931

- **Auteur** : Colour Developers ; **version** : sans objet ou inconnue ; **livrée** : non, tests seulement
- **Origine** : colour-science/colour, valeurs tous les 20 nm, dans tests/unit/cie1931.ts.
- **Licence** : BSD 3-Clause pour la bibliothèque.
- **Modifications** : Une valeur sur vingt.
- **Obligations**
  - Mention de l’origine et de la licence dans le fichier de test. Non distribué avec l’application.

## Bibliothèques livrées

Relevées dans le build, dépendances indirectes comprises. Textes complets dans `THIRD_PARTY_NOTICES`.

| Paquet | Version | Licence | Titulaire |
| --- | --- | --- | --- |
| `@fontsource-variable/hanken-grotesk` | 5.3.1 | OFL-1.1 | Copyright 2021 The Hanken Grotesk Project Authors (https://github.com/marcologous/hanken-grotesk) HankenGrotesk-Italic[wght].ttf: Copyright 2021 The Hanken Grotesk Project Authors (https://github.com/marcologous/hanken-grotesk) |
| `@fontsource-variable/newsreader` | 5.3.1 | OFL-1.1 | Copyright 2020 The Newsreader Project Authors (http://github.com/productiontype/Newsreader) Newsreader-Italic[opsz,wght].ttf: Copyright 2020 The Newsreader Project Authors (http://github.com/productiontype/Newsreader) |
| `@fontsource/ibm-plex-mono` | 5.3.2 | OFL-1.1 | Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-ThinItalic.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-ExtraLight.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-ExtraLightItalic.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-Light.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-LightItalic.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-Regular.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-Italic.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-Medium.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-MediumItalic.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-SemiBold.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-SemiBoldItalic.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-Bold.ttf: Copyright 2017 IBM Corp. All rights reserved. IBMPlexMono-BoldItalic.ttf: Copyright 2017 IBM Corp. All rights reserved. |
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
