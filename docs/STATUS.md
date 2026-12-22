# État du projet

Version **0.2.4 RESONANCE**, 22 décembre 2026, sur la branche `resonance-v0.2.4`. **Première écoute du fondateur favorable ; une variation plus douce attend la sienne.** `main` contient INTEGRITY (0.2.3).

**INTEGRITY : définitivement approuvée par le fondateur le 22 décembre 2026, dans son périmètre de développement**, et fusionnée dans `main` à sa demande. Sont validés : Open Knowledge et ses finitions, l'intégration de KaTeX, la navigation, la présentation des sources et la direction artistique. Cette validation n'est ni une autorisation de publication, ni une certification scientifique, juridique ou d'accessibilité.

## Fonctionne

- Introduction, approche, interface complète en français et en anglais.
- SINGULARITY, premier objet : trou noir de Schwarzschild et disque d'accrétion.
- Navigation par quatre intentions, prise en main, contemplation, aide et conseils. Voir [UX_GUIDELINES.md](UX_GUIDELINES.md) et [UX_AUDIT.md](UX_AUDIT.md).
- Identité visuelle « Celestial Elegance », validée par le fondateur. Voir [ART_DIRECTION.md](ART_DIRECTION.md) et [VISUAL_AUDIT.md](VISUAL_AUDIT.md).
- Explorer : destination ouverte, sept points de vue en images, six voyages à venir dessinés.
- Système pédagogique : trois niveaux, infobulles, comparaisons, formules, Atlas de 75 articles. Voir [EDUCATION.md](EDUCATION.md).
- **Open Knowledge** : 41 sources, 12 modèles, 8 corrections, ressources et licences, méthodes. Signalement local et réinitialisation des préférences.
- **Son** : une pièce originale en deux versions, deux ambiances, huit sons d'interaction, quatre volumes. Il commence avec l'entrée, annoncée ; on peut entrer en silence. Voir [AUDIO.md](AUDIO.md).
- **Vitesse de la contemplation**, de 0,25× à 2×, sans dépasser 3 degrés par seconde.
- Six autres modules : annoncés comme non développés, non ouvrables.

## Vérifié

| Contrôle | Résultat |
| --- | --- |
| TypeScript strict, ESLint | Aucune erreur |
| Tests unitaires | 286 sur 286 |
| Build de production | Réussi. 605 ko de JavaScript compressé en tout, dont 190 pour three.js, et des parties chargées à la demande : KaTeX, Atlas, Open Knowledge |
| Scénarios de bout en bout, Chromium | 49 sur 49 |
| Son, mesuré sur le signal qui sort de l'application | Rien avant un geste ; muet en moins de 0,7 s ; boucle sans trou ; pas de saturation |
| Production du son | Refaite deux fois : fichiers WAV identiques à l'octet près |
| Vitesse de la contemplation | Jamais plus de 3 degrés par seconde, de 0,25× à 2×, depuis quatre positions de départ |
| Contemplation, dix minutes en rendu logiciel | Aucune ressource graphique en plus, mémoire stable |
| Image comparée à AURA, trois vues | Écart moyen de 1,2 à 1,4 sur 255 ; deux prises de la même version diffèrent de 1,2 (grain) |
| Sources | 37 vérifiées, 2 partielles, 2 par extraits. Détail dans [SOURCES.md](SOURCES.md) |
| Traçabilité | Chaque affirmation étiquetée a une source ou un fondement documenté |
| Avis de licence | Livrés avec l'application, contrôlés à chaque build |
| Vulnérabilités connues | 0 (`npm audit`) |
| Accessibilité automatique, axe-core, WCAG 2.2 A et AA | Aucun défaut restant sur quatorze états. **Ce n'est pas une conformité** |
| Requêtes externes, cookies | Aucun, relevé pendant une visite |
| Contraste des textes devant un disque blanc | Au moins 4,5:1, par le calcul, surfaces ordinaires, en verre et Open Knowledge |
| Équations des modèles | 19, comparées signe par signe à leur écriture en texte ; aucune ne déborde à 320 px |
| Mise en page | Huit tailles de 320 × 640 à 2560 × 1080, panneau ouvert et fermé : rien ne sort de l'écran ni ne se chevauche |
| Shaders, moteur, physique | Aucun fichier modifié par AURA, INTEGRITY ni RESONANCE, hors déclaration du son et version |
| Performances | Même outil, rendu logiciel : identiques à AURA, son éteint ou allumé. Voir [PERFORMANCE.md](PERFORMANCE.md). **Cela ne dit rien d'une vraie carte graphique** |
| Téléchargement ajouté par RESONANCE | 11 ko compressés. **Aucun son avant de l'activer** ; ensuite jusqu'à 9,2 Mo, lus en flux |
| Rendu 3D comparé à la v0.1, trois points de vue (mesuré en v0.2.1) | Écart moyen de 1,0 à 1,3 sur 255, égal à celui du grain d'image entre deux captures de la v0.1. Shaders inchangés |
| Niveau, infobulles, Atlas | Aucune ressource GPU créée |
| Taille de l'ombre rendue | Moins de 3 % d'écart avec la théorie à 12 et 23 r_s |

## Pas encore vérifié

- **Fréquence d'images sur un vrai GPU.** L'environnement de développement n'a qu'un rendu logiciel (environ 2 images par seconde en 960 × 560, qualité Moyenne), ce qui ne dit rien d'une carte graphique. L'objectif de 60 images par seconde n'est donc **ni atteint ni démenti**. L'application affiche la valeur mesurée dans Paramètres.
- Firefox, Safari, Edge et téléphones réels. Le petit écran n'est testé que par émulation dans Chromium.
- **Le son n'a eu qu'une première écoute**, celle de la musique dans sa première version. La variation douce, les ambiances, les sons d'interaction et la fatigue restent à juger : [LISTENING.md](LISTENING.md).
- Le plein écran n'est pas couvert par les tests automatiques.
- Aucun essai avec un lecteur d'écran.
- **Aucun essai avec de vrais débutants** : la clarté du niveau Découverte, la durée de la visite et l'évidence de la navigation sont des intentions, pas des résultats.
- La contemplation n'a pas été laissée des heures sur un vrai écran secondaire. Sa courbe est testée par le calcul sur trois boucles.
- Le maintien de l'écran allumé dépend du navigateur et n'est pas testé.
- **Aucune relecture scientifique externe.** Les contrôles ont été faits par un assistant.
- **Le coût du verre dépoli sur une vraie carte graphique**, d'où son extinction par défaut.
- **Conformité à la charte** : vingt écarts suivis, dont onze corrigés (quatre demandent encore une vérification), dans [CHARTER_GAPS.md](CHARTER_GAPS.md).
- **Intégration continue : première exécution en échec**, le 22 décembre 2026, sur `main`. Types, règles, tests unitaires, build et audit ont réussi ; 19 scénarios ont échoué sur une machine trop lente pour en mener trois de front. Correction écrite dans RESONANCE, **pas encore exécutée**.
- Textes juridiques provisoires, non relus, **non intégrés à l'application**. Prérequis de publication.

## Limites connues

- **Température du disque 23 % trop haute** face à la solution relativiste, à débit égal et bord interne à 3 r_s. Correction prévue en 0.3.0 : [DISK_PROFILE.md](DISK_PROFILE.md).
- Les comparaisons de durée et de distance supposent un espace plat, sauf mention contraire.
- Les longues formules chiffrées défilent horizontalement dans le panneau.
- Pas de rotation du trou noir ; voir la liste complète dans [SCIENCE.md](SCIENCE.md).
- Texture du disque un peu floue vue presque par la tranche, choix fait pour éviter le scintillement.
- Très près du trou noir, à qualité Basse, les images secondaires fines peuvent se pixelliser.
- Le mode automatique ajuste la résolution, pas le nombre de pas. Une carte faible peut demander de choisir Basse à la main.
- Le build signale `INEFFECTIVE_DYNAMIC_IMPORT` pour l'accès `#debug` : sans conséquence.

## Prochaine étape conseillée

Écoute de RESONANCE par le fondateur ([LISTENING.md](LISTENING.md)), retouches éventuelles, puis validation. SINGULARITY II (0.3.0) n'est pas commencée. En parallèle, ce que personne ici ne peut faire : relecture par un astrophysicien, mesures sur de vraies machines, essais avec un lecteur d'écran et de vrais visiteurs. Voir [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md).
