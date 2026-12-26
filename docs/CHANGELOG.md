# Journal des versions

Format inspiré de Keep a Changelog, versions sémantiques.

## [0.3.0-dev.12] SINGULARITY II, phase E : comprendre la rotation de l'espace-temps

### Ajouté

- **« Voir sans rotation »** : maintenu, un coup d'œil ; touché, la comparaison reste. Touche `Z`, Échap pour revenir. Même masse, même vue, même instant ; aucun réglage n'est modifié.
- **« Espace entraîné »** : un schéma animé de ce que la rotation emporte, avec le gaz sur demande. Aucune amplification.
- **Six questions sur la rotation**, chacune avec une expérience d'un geste, et un bouton pour retrouver ses réglages et sa vue.
- Quatre articles : disque dans le sens du trou noir, disque à contresens, ombre d'un trou noir qui tourne, lumière de retour. Quatre enrichis.
- Cinq sources, dont Gravity Probe B, LARES et LAGEOS, et Cunningham 1976. Un modèle et une formule.

### Modifié

- La comparaison en traitement Photographique dit que l'exposition s'adapte à chaque image.
- Sur téléphone, une étiquette de la scène ne passe plus sous la barre.

**L'image n'a pas changé** : 48 vues de référence sur 48.

## [0.3.0-dev.11] SINGULARITY II, phase D.3.1 : le moteur de Kerr consolidé

**L'image n'a pas changé d'un bit** : 48 vues de référence sur 48.

### Modifié

- **« Orbite caméra »** dans la barre de la scène, **« Rotation du trou noir »** dans les paramètres physiques. *Camera orbit*, *Black hole spin*.
- Doppler et gravitation expliqués aux trois niveaux : le gaz, l'espace qui l'emporte, et la convention qui les partage.
- Les deux tailles de l'horizon expliquées, et distinguées de l'ombre.
- « Région photonique » autour d'un trou noir qui tourne. Plus aucun texte ne laisse croire que le curseur accélère un trou noir.
- Un effet relativiste coupé dit ce qu'il change, et Observer prévient que l'image ne suit plus les explications.
- Le diagnostic distingue les pixels complets, partiels et inconnus, et signale les partiels dès 3 %.

### Corrigé

- **E-24, élargi** : 69 entrées incohérentes étaient encore acceptées, dont `null` et `"0"` lus comme zéro.
- **E-27, généralisé** : plus aucune mesure ne lit un état dans une couleur.
- **E-28** : quatre affirmations du rapport D.3 allaient plus loin que ses données. Mesures refaites, rapport rectifié.

## [0.3.0-dev.10] SINGULARITY II, phase D.3 : le trou noir tourne

**L'image d'AETHER change** : le moteur de Kerr devient le moteur principal. À rotation nulle, elle reste presque celle d'avant ; l'écart est mesuré dans KERR_D3.

### Ajouté

- **Curseur « Rotation »**, de −0,998 à +0,998, avec six rotations remarquables et un retour à zéro.
- Bord du disque qui suit la dernière orbite stable, ou reste où on l'a mis ; valeur demandée et valeur appliquée.
- **Trois traitements de la lumière** au choix : AETHER par défaut, Photographique, Scientifique. Choix gardé.
- Repères et mesures qui suivent la rotation : limite statique, région photonique, largeur et hauteur de l'ombre, contour calculé.
- « Et si le trou noir tournait ? » dans Observer ; articles « Ergosphère » et « Entraînement de l'espace » ; quatre formules.
- Images de référence du moteur de Kerr, à côté des 19 du premier moteur.

### Modifié

- Le premier moteur devient celui de secours et de comparaison. S'il doit dessiner, la rotation n'est ni réglable ni mesurée, et la page le dit.
- Une formule qui ne vaut que sans rotation le dit, et n'affiche plus de valeur quand le trou noir tourne.
- Textes, fiches de modèle et étiquettes revus pour un trou noir qui peut tourner. Correction SC-010.
- Plus rien n'est « en préparation » dans Open Knowledge.

### Corrigé

- **E-27** : les pixels sans réponse étaient comptés d'après leur couleur, donc mal dès que l'exposition changeait. Le shader écrit maintenant ses verdicts en nombres.
- **E-24, suite** : un rayon juste sous l'horizon et une incertitude infinie sont refusés.

## [0.3.0-dev.9] SINGULARITY II, phase D.2 : l'anneau lissé, et trois façons de montrer l'éclat

**L'image d'AETHER n'a pas changé d'un bit.** Tout se passe dans le moteur en préparation, derrière `#debug`.

### Ajouté

- Bord de l'ombre lissé : les rayons se resserrent vers lui. Contours du disque moyennés en vue rasante.
- Vue de confiance : sûr, lissé, indécis, contredit, sans réponse.
- Trois traitements de l'éclat : exposition fixe, appareil photo, interprétation AETHER.
- Repli : si la carte refuse le shader, l'image d'AETHER reste et la page le dit.

### Corrigé

- Anneau qui scintillait en mouvement : 0,49 en D.1, 0,08 maintenant.

## [0.3.0-dev.8] SINGULARITY II, RESONANCE 0 : première playlist

**L'image d'AETHER n'a pas changé d'un bit.**

### Ajouté

- Playlist AETHER, GENESIS, puis retour à AETHER, avec les fichiers tels que fournis, gardés dans le dépôt. Prête pour dix morceaux.
- Fondus de 10 et 8 secondes, choisis d'après la fin de chaque morceau.
- Panneau du son : morceau, pause, précédent, suivant, volumes. Touches multimédias.
- Exclusion des morceaux non autorisés de tout build ordinaire, vérifiée au contenu. `npm run build:private` pour les essais.
- `npm run music` : état du catalogue, et mesure d'un nouveau morceau.
- GitHub Codespaces : configuration et notice.

### Modifié

- L'ambiance ne joue plus sous la musique : elle la remplace quand elle se tait.
- Le bouton du son ouvre le panneau. `S` coupe toujours directement.
- « Beyond the Horizon » est archivée, plus jamais téléchargée.

### Corrigé

- **E-24** : un rayon, une hauteur et une direction qui ne décrivent pas un même lieu sont refusés, comme toute valeur non finie.
- Le son suspendu par le système revient au premier geste.

## [0.3.0-dev.7] SINGULARITY II, phase D.1 : le calcul de Kerr dans le shader

**L'image d'AETHER n'a pas changé d'un bit.** Le moteur en préparation ne s'ouvre que par la console, avec `#debug`.

### Ajouté

- Shader d'un trou noir en rotation, isolé et chargé à la demande. Les trajets vérifiés sont exactement ceux qu'il dessine.
- Verdict direct en simple précision, à trois issues, avec sa propre tolérance, mesurée.
- Un rayon sans réponse est peint en magenta, jamais en noir.

### Modifié

- E-17 et E-22 fermés. Les 19 références visuelles sont celles du disque relativiste ; les anciennes sont gardées.
- Images d'Explorer refaites avec le nouveau disque.
- « Compilation locale optimisée » au lieu de « Production, compilée localement », et une ligne pour le statut de la version.
- « Activez les trois effets pour retrouver le modèle complet », et « calculés avec la relativité générale » : un modèle n'est pas la nature.

### Corrigé

- **E-23** : une position mesurée pour un trou noir n'est plus acceptée pour un autre, et une conversion ne perd plus l'incertitude.
- Azimut près de l'horizon d'un trou noir presque extrême : erreur divisée par plus de trente.

## [0.3.0-dev.6] SINGULARITY II, phase C.2.1 : finalisation, version affichée, Poppins

**Le rendu de l'espace n'a pas changé d'un bit.** L'interface, elle, change de police.

### Ajouté

- **Version affichée** : numéro, nom, phase, commit, date et nature du build, dès l'écran de lancement et dans Paramètres. Copie en un geste. Une version stable ne l'affichera que dans Paramètres.
- `npm run release` donne son numéro à une livraison.
- Onglet Modèle et fiche du disque : l'éclat maximal est toujours ramené au même niveau à l'écran.
- Liste unique des essais matériels, à faire juste avant le déploiement.

### Modifié

- **Typographie** : Poppins remplace Newsreader, Hanken Grotesk et IBM Plex Mono. Chiffres à largeur fixe, exposants et signes dérivés de Poppins, grec de Manrope. Tailles et espacements ajustés partout.
- Textes scientifiques : couple nul et non absence de force ; filaments animés selon la vitesse orbitale du modèle ; intensité isotrope dans le repère du gaz ; plage de réglage distincte du domaine du modèle.

### Corrigé

- **E-22** : le bord de l'ombre est juste jusqu'à l'horizon, ou rendu comme un encadrement.
- Mesure des hautes lumières de C.2 : « un canal très lumineux » n'est pas « presque blanc ».
- Entre 1 041 et 1 112 px de large, les mesures touchaient la barre de commandes.
- À 320 px, la recherche d'Open Knowledge pouvait déborder.

## [Non publié] SINGULARITY II, phase C.2 : le disque relativiste à l'image

**L'image change, pour la première fois depuis la 0.2.2.** Images à valider par le fondateur.

### Modifié

- **Disque** : la lumière est répartie selon la solution relativiste de Page et Thorne. Bord interne plus sombre et plus doux, disque plus clair au loin. Exposition, halo, teinte, textures, trajets de la lumière et ombre inchangés.
- **Température, débit et rendement** suivent le bord interne. À 3 r_s : 154 209 K au lieu de 189 677 pour Sagittarius A* à 10 % d'Eddington.
- Atlas, onglet Modèle, Expérimenter, formules et fiche du disque, en français et en anglais. Correction SC-009, et une source de plus.
- Le modèle du disque vit dans `core/physics`. L'ancien profil ne sert plus qu'aux comparaisons.

### Corrigé

- La table du disque perdait ses chiffres au ras du bord interne, sans effet visible.

## [Non publié] SINGULARITY II, phase C.1 : modèle du disque d'accrétion

**L'application construite est identique au bit près.** Rien n'est branché.

### Ajouté

- Disque mince relativiste de Page et Thorne : spin signé, bord interne à la dernière orbite stable ou plus loin, débit, luminosité, rendement, flux et température. Un bord trop proche est refusé.
- Table du profil pour le futur shader : 256 valeurs, erreur de flux sous un millième.
- Écart E-22 : bord de l'ombre imprécis tout contre l'horizon.

### Corrigé

- Dernière orbite stable : la formule publiée perdait ses chiffres à spin presque nul.

## [Non publié] SINGULARITY II, phase B.1 : corrections de KERR

**L'image, le son et les shaders n'ont pas changé.** Seuls textes visibles modifiés : le statut de cinq sources, dans l'Atlas et Open Knowledge.

### Corrigé

- Trou noir en rotation, non branché : un rayon parti tangentiellement pouvait être classé à tort par le calcul sans trajet ; le bord de l'ombre était faux sous la sphère des photons ; un rayon parti sur sa surface d'arrêt épuisait son budget.
- Cinq sources dites « par extraits » n'avaient pas été consultées du tout : Kerr 1963, Carter 1968, Novikov et Thorne 1973, Hawking 1975 et une page de l'UAI. Elles sont dites « citées, non consultées », et les documents ouverts qui les citent sont nommés.
- Dossier scientifique : le déplacement maximal « de 5,2 pixels » n'en était pas un ; la conclusion sur les sinus et cosinus ne vaut que pour le rendu logiciel.

### Ajouté

- Tests permanents tirés de la revue, et une référence indépendante sous 4 GM/c².

## [Non publié] SINGULARITY II, phase B : KERR

**L'image, le son et les shaders n'ont pas changé.**

### Ajouté

- Physique d'un trou noir en rotation : unités distinctes, métrique, orbites, observateur immobile et observateur entraîné, trajets de la lumière, bord de l'ombre. Testée, branchée sur rien.
- Un rayon qui n'est pas suivi jusqu'au bout est déclaré non résolu, jamais capturé.
- Références indépendantes : 336 rayons en trente chiffres, 36 000 en coordonnées de Kerr-Schild, sur 168 configurations.
- Open Knowledge : trois fiches de modèle « en préparation » et sept sources, avec leur vrai statut.

### Corrigé

- Open Knowledge disait encore le son « coupé par défaut » (E-21).
- Dossier de la phase A : la précision « sous le pixel » n'était pas garantie pour chaque rayon.

## [Non publié] SINGULARITY II, phase A

Recherche seulement : l'application est identique à la 0.2.4.

- Dossier scientifique sur les trous noirs en rotation, conventions, méthodes comparées, architecture et protocole de validation dans `docs/singularity-ii`.
- Laboratoire isolé dans `research/kerr`, référence visuelle du shader actuel dans `research/reference`.
- Écart E-17 recalculé de façon indépendante et confirmé. Écart E-21 ouvert.

## [0.2.4] RESONANCE, 2026-12-22

*Une âme sonore, sans rien imposer.* Aucun changement de shader, de calcul scientifique ni d'identité visuelle. **Version et critères artistiques validés par le fondateur le 22 décembre 2026.**

### Ajouté

- **« Beyond the Horizon »**, pièce originale de 6 min 32 s pour SINGULARITY, jouée par des instruments enregistrés. Deux versions : la première, gardée pour comparer, et une **variation en apesanteur**, plus douce, choisie par le fondateur et jouée par l'application.
- **Le son commence en entrant dans AETHER.** L'introduction le dit avant et propose d'entrer en silence. Le dernier choix est retenu.
- Deux ambiances et huit sons d'interaction, tirés des mêmes instruments et du même motif.
- Moteur audio à trois familles et un volume général. Rien n'est chargé avant que le visiteur active le son.
- Réglages : son, volume général, musique, ambiances, interactions. La réinitialisation les rétablit et coupe le son.
- **Vitesse de la contemplation**, de 0,25× à 2×, dans la contemplation et dans Paramètres. Jamais plus de 3 degrés par seconde.
- Partition, rendu et contrôle du son dans `tools/score`, refaits par trois commandes.
- 24 tests unitaires et 10 scénarios de plus, qui mesurent le signal réellement produit.

### Modifié

- L'ambiance de synthèse provisoire est retirée, et avec elle sa variation selon la distance : le son ne réagit plus à chaque mouvement de caméra.
- Une page cachée se tait.
- Les scénarios de l'intégration continue passent un par un, en trois lots. Cinq scénarios attendent désormais que l'image ou l'interface soit au repos, au lieu d'un nombre de secondes.

### Corrigé

- Au début d'un voyage automatique, la caméra pouvait sauter d'un tour complet si elle partait de l'opposé de la première vue.

## [0.2.3] INTEGRITY, 2026-12-22

*Trust through transparency.* Aucun changement de shader, de moteur physique ni d'identité visuelle.

### Ajouté

- **Open Knowledge** (touche `K`) : références, modèles, données, corrections, licences, méthodes. Recherche, filtre, fiches, en français et en anglais.
- Registres des modèles, des corrections scientifiques et des ressources ; registre des sources enrichi. Liens dans les deux sens entre affirmations et sources.
- Signalement d'une erreur, à copier ou à enregistrer. Rien n'est envoyé.
- Réinitialisation des préférences, avec confirmation.
- `THIRD_PARTY_NOTICES`, livré avec l'application et contrôlé à chaque build.
- Intégration continue, outil de mesure (`npm run measure`), documents écrits depuis les registres (`npm run docs`).
- Charte fondatrice v1.1, suivi des écarts, gouvernance, grille de qualité, liste avant publication, base juridique provisoire, audits de sécurité et d'accessibilité.
- 65 tests unitaires et 9 scénarios de plus.

### Modifié

- Toucher une référence ouvre sa fiche, qui mène au document.
- Huit des dix documents jamais ouverts l'ont été. Sept sources ajoutées.

### Corrigé

- Six corrections scientifiques, SC-003 à SC-008 : dernière orbite stable, couleur de 112 étoiles, déviation à 10 r_s, « température maximale réelle », sources mal attribuées, modèles étiquetés « hypothèse ». Détail dans [SCIENTIFIC_CORRECTIONS.md](SCIENTIFIC_CORRECTIONS.md).
- Newsreader et les polices de KaTeX sont créditées.
- Le nom lu de quatre commandes contient désormais le mot affiché.
- Des réglages abîmés dans le navigateur reprennent leur valeur d'origine.

### Finitions

- Équations des modèles composées par KaTeX, chargé à la première formule. Aucune équation modifiée.
- Bouton « Retour » distinct du champ de recherche.
- Fiches de sources : licence, droits et utilisation par AETHER séparés ; informations non renseignées dites en mots. Licences de 20 prépublications relevées sur arXiv.
- Nature de chaque modèle : théorie, approximation, données observées ou choix artistique.
- Le focus revient à la carte ouverte, et à la référence d'origine à la fermeture. Échap efface d'abord la recherche.
- Fond d'Open Knowledge un peu plus dense.
- Préparation du profil relativiste du disque pour la 0.3.0 ([DISK_PROFILE.md](DISK_PROFILE.md)), sans implémentation.

## [0.2.2] AURA, 2026-12-22

Version consacrée à l'identité visuelle. Aucun changement de shader, de modèle, de donnée ni d'explication scientifique.

### Ajouté

- Direction artistique « Celestial Elegance » et système de jetons complet : couleurs, matière, profondeur, rayons, espaces, durées, zones réservées des téléphones.
- Newsreader pour les titres et les questions, servi par l'application. Graisses de 500 à 540, choisies par comparaison sur la scène ; lecture à 17 px.
- Accroche de Singularity écrite par le fondateur.
- Explorer devient un catalogue : grande vue de SINGULARITY, vignettes des sept points de vue prises par le moteur, dessins des six voyages à venir.
- Interface qui se retire après 12 secondes sans geste ; délai réglable, effet désactivable.
- `docs/AUDIO_VISION.md` et `docs/FUTURE_CONCEPTS.md` : orientations de RESONANCE et d'ODYSSEY, non développées.
- Réglage « Surfaces en verre », éteint par défaut.
- Mise en page propre au téléphone tenu de côté.
- `docs/ART_DIRECTION.md`, `docs/VISUAL_AUDIT.md`, `AGENTS.md`, 15 tests unitaires et 6 scénarios de plus.

### Modifié

- Navigation, commandes de la scène, mesures et panneaux flottent au-dessus de la scène.
- Au niveau Découverte, la question devient le titre de chaque phénomène.
- Le choix du niveau passe au pied du panneau.
- Progression de la visite en points lumineux.
- Le mono est réservé aux constantes et aux conversions.

## [0.2.1] FLOW, 2026-12-22

### Ajouté

- Quatre intentions en toutes lettres : Explorer, Comprendre, Expérimenter, Contempler. Barre basse sur petit écran.
- Prise en main facultative, validée par les gestes, rejouable depuis l'aide et les paramètres.
- Mode Contempler (`C`) : voyage automatique et continu à travers sept vues, ou caméra libre, son, plein écran, écran gardé allumé.
- Aide et commandes (`?`), conseils donnés une seule fois et désactivables.
- Sept points de vue nommés dans Explorer.
- Une question de curiosité sous chaque phénomène au niveau Découverte.
- Mots sous les commandes de la scène, infobulles avec la touche.
- `docs/UX_GUIDELINES.md`, `docs/UX_AUDIT.md`, 22 tests unitaires et 9 scénarios de plus.

### Modifié

- L'Atlas est une section du panneau, à côté d'Observer, Expérimenter et Modèle.
- Au niveau Découverte, les mesures et les graduations en r_s ne s'affichent que sur demande.
- « Rotation automatique » remplace « Observation automatique ». Le bouton qui masquait l'interface laisse la place à Contempler ; la touche `H` reste.
- Nouvelles touches : `E`, `G`, `C`, `N`, `?`.

### Corrigé

- La touche `R` animait la caméra malgré le mouvement réduit.
- Le focus du clavier se perdait à la fermeture du panneau.
- Constantes portées à CODATA 2022.
- Étoile S2 : la mesure de 2018 porte sur la somme du décalage gravitationnel et de l'effet Doppler transverse.
- 24 sources sur 34 ouvertes et vérifiées ; l'application signale les autres une par une.

## [0.2.0] UNDERSTANDING, 2026-12-22

### Ajouté

- Trois niveaux d'explication, Découverte par défaut, enregistrés avec les préférences.
- Registre central des unités, constantes et notations (37 entrées), avec conversions.
- Infobulles sur les valeurs, les unités, les termes et les annotations 3D, à la souris, au clavier et au toucher.
- Comparaisons calculées en temps réel, et figure de taille qui dit si elle est à l'échelle.
- Atlas : 75 articles, sept catégories, recherche par mot, synonyme ou symbole, touche `A`.
- 22 formules interactives, calculées avec les valeurs de la scène (KaTeX, chargé à la demande).
- Trois phénomènes séparés de l'ombre et du temps : horizon, sphère de photons, décalage gravitationnel. Un repère dans la scène pour chacun des dix phénomènes.
- Dilatation temporelle : retard accumulé pour une année passée au loin.
- Méthode, limites numériques et constantes au niveau Expert.
- `docs/EDUCATION.md`, `docs/UNITS.md`, 95 tests unitaires et 6 scénarios de plus.

### Modifié

- Les explications de SINGULARITY viennent de l'Atlas.
- Les annotations évitent le panneau, la barre et la télémétrie, et ont un fond sombre léger.
- Interface masquée : les repères d'un phénomène ouvert disparaissent aussi. Les annotations demandées avec `L` restent.
- L'année-lumière s'écrit `al` en français.
- L'interface est chargée à part, pendant l'introduction.

### Corrigé

- `docs/VISION.md` décrivait mal plusieurs modules à venir ; il suit de nouveau le brief initial.
- `docs/SCIENCE.md` laissait croire que les références avaient été ouvertes. Elles ont été confirmées par des extraits de recherche, ce que l'application indique désormais.

## [0.1.0] GENESIS, 2026-12-22

### Ajouté

- Introduction sur fond 3D réel : logo typographique, apparition progressive, approche cinématographique, possibilité de passer.
- Interface plein écran : sélecteur de sept modules (six annoncés comme non développés), panneau scientifique rétractable, contrôles de caméra, plein écran, paramètres graphiques, son, masquage, français et anglais, raccourcis clavier.
- SINGULARITY : trou noir de Schwarzschild par tracé de rayons sur GPU, disque d'accrétion animé, décalages Doppler et gravitationnel, anneau de photons, ciel de 41 487 étoiles du catalogue HYG.
- Panneau en trois onglets : Observer (sept phénomènes sourcés), Expérimenter (paramètres physiques, effets, réglages visuels), Modèle (calculé, approché, artistique, absent, références).
- Annotations placées sur l'image déviée, télémétrie (distance, inclinaison, ombre, horloge locale).
- Ambiance sonore synthétisée avec Web Audio, coupée par défaut.
- Quatre niveaux de qualité et un mode automatique qui adapte la résolution.
- Messages explicites sans WebGL 2, reprise après perte du contexte graphique, mouvement réduit.
- 65 tests unitaires et 9 scénarios de bout en bout.
