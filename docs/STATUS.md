# État du projet

Dernière version validée : **0.2.4 RESONANCE**. **Définitivement validée par le fondateur le 22 décembre 2026**, et fusionnée dans `main` à sa demande.

**RESONANCE : critères artistiques approuvés** : « Beyond the Horizon » dans sa variation douce, ambiances, sons d'interaction, confort d'écoute prolongée, immersion sonore au lancement, cohérence audiovisuelle. Cette validation est artistique : elle n'est ni une autorisation de publication, ni un avis juridique, ni une vérification sur tous les appareils. Les écarts ouverts le restent : [CHARTER_GAPS.md](CHARTER_GAPS.md).

**INTEGRITY : définitivement approuvée par le fondateur le 22 décembre 2026, dans son périmètre de développement**, et fusionnée dans `main` à sa demande. Sont validés : Open Knowledge et ses finitions, l'intégration de KaTeX, la navigation, la présentation des sources et la direction artistique. Cette validation n'est ni une autorisation de publication, ni une certification scientifique, juridique ou d'accessibilité.

**SINGULARITY II (0.3.0)**, sur la branche `singularity-ii-v0.3.0`. **Phase A validée par le fondateur. Phase B, KERR, validée sous conditions ; corrections B.1 acceptées. Étape C.1, modèle du disque, validée. Étapes C.2 et C.2.1, disque relativiste, E-22, version affichée et Poppins : validées définitivement le 24 décembre 2026** ([ACCRETION_VISUAL.md](singularity-ii/ACCRETION_VISUAL.md), [C21.md](singularity-ii/C21.md)). **Étape D.1 validée comme diagnostic** ([KERR_D1.md](singularity-ii/KERR_D1.md)) : le shader d'un trou noir en rotation existe et ses calculs sont vérifiés. Il est resté derrière `#debug` jusqu'à D.3. **Le disque, lui, a changé à l'écran** : profil et rendement relativistes, à spin nul. Trajets de la lumière, ombre, exposition, halo et son sont ceux de la 0.2.4. La phase B n'avait changé qu'Open Knowledge : trois fiches « en préparation », sept sources, une phrase corrigée sur le son, et le statut de cinq sources citées sans avoir été consultées. Voir [singularity-ii/KERR.md](singularity-ii/KERR.md).

**RESONANCE 0, v0.3.0-dev.8, validée par le fondateur le 24 décembre 2026** ([AUDIO.md](AUDIO.md)) : AETHER et GENESIS en playlist, panneau du son, E-24 corrigé, Codespaces ([CODESPACES.md](CODESPACES.md)). **Les deux morceaux sont dans le dépôt, public (E-25), par décision du fondateur, et exclus des versions diffusables (E-26).**

**Étape D.2, v0.3.0-dev.9, validée** ([KERR_D2.md](singularity-ii/KERR_D2.md)) : anneau lissé, vue de confiance, repli, trois traitements de l'éclat, AETHER par défaut.

**Étape D.3, v0.3.0-dev.10, validée par le fondateur le 25 décembre 2026** ([KERR_D3.md](singularity-ii/KERR_D3.md)) : **le trou noir tourne dans l'application**, sans console. Le moteur de Kerr est le moteur principal ; l'ancien sert de secours et de comparaison. 29 références nouvelles à côté des 19 ; disque plus fin par la tranche.

**Étape D.3.1, v0.3.0-dev.11, validée par le fondateur le 25 décembre 2026** ([KERR_D31.md](singularity-ii/KERR_D31.md)) : contre-expertise de ChatGPT traitée. Image inchangée au bit près ; mesures refaites, E-24 et E-27 élargis, E-28 ouvert et corrigé ; deux commandes, deux noms. L'écart de 2,78 % au contact est accepté provisoirement (E-29).

**Phase E, v0.3.0-dev.12, terminée et en attente de validation** ([KERR_E.md](singularity-ii/KERR_E.md)) : comparer avec et sans rotation, schéma de l'espace entraîné, six questions et six expériences, lumière de retour expliquée, mesures autour de la Terre.

## Fonctionne

- Introduction, approche, interface complète en français et en anglais.
- SINGULARITY, premier objet : trou noir immobile ou en rotation, et disque d'accrétion.
- **Rotation**, de −0,998 à +0,998 ; bord du disque qui suit la dernière orbite stable ; trois traitements de la lumière ; repères, mesures et formules qui suivent la rotation dessinée.
- Navigation par quatre intentions, prise en main, contemplation, aide et conseils. Voir [UX_GUIDELINES.md](UX_GUIDELINES.md) et [UX_AUDIT.md](UX_AUDIT.md).
- Identité visuelle « Celestial Elegance », validée par le fondateur. **Poppins depuis C.2.1**, validée.
- **Version affichée** dans l'interface et dans Paramètres. Voir [ART_DIRECTION.md](ART_DIRECTION.md) et [VISUAL_AUDIT.md](VISUAL_AUDIT.md).
- Explorer : destination ouverte, sept points de vue en images, six voyages à venir dessinés.
- Système pédagogique : trois niveaux, infobulles, comparaisons, formules, Atlas de 77 articles. Voir [EDUCATION.md](EDUCATION.md).
- **Open Knowledge** : 54 sources, 17 modèles, 11 corrections, ressources et licences, méthodes. Signalement local et réinitialisation des préférences.
- **Son** : playlist de deux morceaux générés avec Suno, deux ambiances quand elle se tait, huit sons d'interaction, quatre volumes, un panneau. Il commence avec l'entrée, annoncée ; on peut entrer en silence. Voir [AUDIO.md](AUDIO.md).
- **Vitesse de la contemplation**, de 0,25× à 2×, sans dépasser 3 degrés par seconde.
- Six autres modules : annoncés comme non développés, non ouvrables.

## Vérifié

| Contrôle | Résultat |
| --- | --- |
| TypeScript strict, ESLint | Aucune erreur |
| Tests unitaires | 487 sur 487, dont 18 pour la playlist et les morceaux exclus, 29 pour le disque relativiste et 11 pour la version |
| Build de production | Réussi. 656 ko de JavaScript compressé en tout, dont 190 pour three.js, et des parties chargées à la demande : moteur de Kerr (13 ko), KaTeX, Atlas, Open Knowledge |
| Scénarios de bout en bout, Chromium | 75 sur 75, dont 7 avec les vrais morceaux |
| Son, mesuré sur le signal qui sort de l'application | Rien avant un geste ; muet en moins de 0,7 s ; boucle sans trou ; pas de saturation, ni pendant les transitions |
| Production du son | Refaite deux fois : fichiers WAV identiques à l'octet près |
| Vitesse de la contemplation | Jamais plus de 3 degrés par seconde, de 0,25× à 2×, depuis quatre positions de départ |
| Contemplation, dix minutes en rendu logiciel | Aucune ressource graphique en plus, mémoire stable |
| Image comparée à AURA, trois vues | Écart moyen de 1,2 à 1,4 sur 255 ; deux prises de la même version diffèrent de 1,2 (grain) |
| Sources | 44 vérifiées, 4 partielles, 6 citées sans avoir été consultées. Détail dans [SOURCES.md](SOURCES.md) |
| Traçabilité | Chaque affirmation étiquetée a une source ou un fondement documenté |
| Avis de licence | Livrés avec l'application, contrôlés à chaque build |
| Intégration continue, GitHub | Réussie le 22 décembre 2026 sur `resonance-v0.2.4` : types, règles, tests, build, audit et 49 scénarios. |
| Vulnérabilités connues | 0 (`npm audit`) |
| Accessibilité automatique, axe-core, WCAG 2.2 A et AA | Aucun défaut restant sur quatorze états. **Ce n'est pas une conformité** |
| Requêtes externes, cookies | Aucun, relevé pendant une visite |
| Contraste des textes devant un disque blanc | Au moins 4,5:1, par le calcul, surfaces ordinaires, en verre et Open Knowledge |
| Équations des modèles | 36, comparées signe par signe à leur écriture en texte ; aucune ne déborde à 320 px |
| Mise en page | Huit tailles de 320 × 640 à 2560 × 1080, panneau ouvert et fermé : rien ne sort de l'écran ni ne se chevauche |
| Image 3D depuis la 0.2.4 | Avec l'ancien profil remis en place, 19 vues identiques au bit près : seul le disque a changé. Nouvelles vues validées par le fondateur, devenues la référence |
| **Shader de Kerr**, moteur principal | 364 millions de pixels, sept rotations, deux qualités : aucun sans réponse, aucun contredit. [KERR_D31.md](singularity-ii/KERR_D31.md) |
| Shader de Kerr, bord de l'ombre | Écart quadratique moyen à une référence de 4 096 rayons par pixel : de 0,08 à 1,15 % dans dix-huit vues, jusqu'à 2,8 % au contact |
| Vues de référence | 48 sur 48 identiques, 19 de l'ancien moteur et 29 du moteur de Kerr |
| Shader de Kerr, trajets | 55 430 rayons face à une autre méthode : aucun mal classé au pas 0,1, aucun laissé sans réponse. [KERR_D1.md](singularity-ii/KERR_D1.md) |
| Physique de Kerr, processeur | 25 200 rayons sur 168 configurations : aucun mal classé au pas 0,1. Jusqu'à 4 GM/c², 5 030 rayons de plus : aucun. Détail et maximums dans [singularity-ii/KERR.md](singularity-ii/KERR.md) |
| Bord de l'ombre de Kerr, tout près de l'horizon | 7 152 bords face à 240 chiffres : la valeur exacte est toujours dans l'encadrement rendu |
| Disque relativiste, à l'image | 864 valeurs face à une référence en 34 chiffres : 2 × 10⁻¹⁴ au pire, hors du ras du bord. Dans le shader : 2 × 10⁻⁴ au pire |
| Shaders, moteur, physique | Aucun fichier modifié par AURA, INTEGRITY ni RESONANCE, hors déclaration du son et version |
| Performances | Même outil, rendu logiciel : identiques à AURA, son éteint ou allumé. Voir [PERFORMANCE.md](PERFORMANCE.md). **Cela ne dit rien d'une vraie carte graphique** |
| Téléchargement ajouté par RESONANCE | 11 ko compressés. **Aucun son avant de l'activer** ; ensuite jusqu'à 9,2 Mo, lus en flux |
| Rendu 3D comparé à la v0.1, trois points de vue (mesuré en v0.2.1) | Écart moyen de 1,0 à 1,3 sur 255, égal à celui du grain d'image entre deux captures de la v0.1. Shaders inchangés |
| Niveau, infobulles, Atlas | Aucune ressource GPU créée |
| Taille de l'ombre rendue, sans rotation | Moins de 3 % d'écart avec la théorie à 12 et 23 r_s |

## Pas encore vérifié

- **Tout essai sur les machines du fondateur** : reporté juste avant le déploiement, par sa décision. Liste unique : [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md).
- **Fréquence d'images sur un vrai GPU.** L'environnement de développement n'a qu'un rendu logiciel (environ 2 images par seconde en 960 × 560, qualité Moyenne), ce qui ne dit rien d'une carte graphique. L'objectif de 60 images par seconde n'est donc **ni atteint ni démenti**. L'application affiche la valeur mesurée dans Paramètres.
- Firefox, Safari, Edge et téléphones réels. Le petit écran n'est testé que par émulation dans Chromium.
- **Le son sur Safari, Firefox et de vrais téléphones** : aucun essai consigné. La validation artistique du fondateur n'en tient pas lieu.
- Le plein écran n'est pas couvert par les tests automatiques.
- Aucun essai avec un lecteur d'écran.
- **Aucun essai avec de vrais débutants** : la clarté du niveau Découverte, la durée de la visite et l'évidence de la navigation sont des intentions, pas des résultats.
- La contemplation n'a pas été laissée des heures sur un vrai écran secondaire. Sa courbe est testée par le calcul sur trois boucles.
- Le maintien de l'écran allumé dépend du navigateur et n'est pas testé.
- **Aucune relecture scientifique externe.** Les contrôles ont été faits par un assistant.
- **Le coût du verre dépoli sur une vraie carte graphique**, d'où son extinction par défaut.
- **Conformité à la charte** : vingt-neuf écarts suivis, dont dix-huit corrigés (deux demandent encore une vérification), dans [CHARTER_GAPS.md](CHARTER_GAPS.md).
- Textes juridiques provisoires, non relus, **non intégrés à l'application**. Prérequis de publication.

## Limites connues

- **Température du disque (E-17)** : corrigée et validée sur la branche `singularity-ii-v0.3.0`. `main` porte encore l'ancien profil, 23 % trop chaud avec un bord à 3 r_s.
- Les comparaisons de durée et de distance supposent un espace plat, sauf mention contraire.
- Les longues formules chiffrées défilent horizontalement dans le panneau.
- Lumière que le disque se renvoie absente : sensible près de la rotation maximale. Liste complète dans [SCIENCE.md](SCIENCE.md).
- Disque sans épaisseur dans le moteur principal.
- Texture du disque un peu floue vue presque par la tranche, choix fait pour éviter le scintillement.
- Très près du trou noir, à qualité Basse, les images secondaires fines peuvent se pixelliser.
- Le mode automatique ajuste la résolution, pas le nombre de pas. Une carte faible peut demander de choisir Basse à la main.
- Le build signale `INEFFECTIVE_DYNAMIC_IMPORT` pour l'accès `#debug` : sans conséquence.

## Prochaine étape conseillée

Revue de la phase E par ChatGPT, puis validation du fondateur. **Rien n'est commencé au-delà.** En parallèle, ce que personne ici ne peut faire : relecture par un astrophysicien, essais avec un lecteur d'écran et de vrais visiteurs, avis juridiques. Voir [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md).
