# État du projet

Version **0.2.2 AURA**, 22 décembre 2026.

## Fonctionne

- Introduction, approche, interface complète en français et en anglais.
- SINGULARITY, premier objet : trou noir de Schwarzschild et disque d'accrétion.
- Navigation par quatre intentions, prise en main, contemplation, aide et conseils. Voir [UX_GUIDELINES.md](UX_GUIDELINES.md) et [UX_AUDIT.md](UX_AUDIT.md).
- Identité visuelle « Celestial Elegance », validée par le fondateur. Voir [ART_DIRECTION.md](ART_DIRECTION.md) et [VISUAL_AUDIT.md](VISUAL_AUDIT.md).
- Explorer : destination ouverte, sept points de vue en images, six voyages à venir dessinés.
- Système pédagogique : trois niveaux, infobulles, comparaisons, formules, Atlas de 75 articles. Voir [EDUCATION.md](EDUCATION.md).
- Six autres modules : annoncés comme non développés, non ouvrables.

## Vérifié

| Contrôle | Résultat |
| --- | --- |
| TypeScript strict, ESLint | Aucune erreur |
| Tests unitaires | 197 sur 197 |
| Build de production | Réussi, environ 480 ko de JavaScript compressé (gzip), dont 190 ko pour three.js et 54 ko pour l'Atlas. 77 ko de plus pour KaTeX, à la première formule |
| Scénarios de bout en bout, Chromium | 30 sur 30 |
| Contraste des textes devant un disque blanc | Au moins 4,5:1, par le calcul, surfaces ordinaires et en verre |
| Mise en page | Huit tailles de 320 × 640 à 2560 × 1080, panneau ouvert et fermé : rien ne sort de l'écran ni ne se chevauche |
| Shaders, moteur, physique, sources, textes de l'Atlas | Aucun fichier modifié par AURA |
| Coût de l'interface, rendu logiciel, 1280 × 720, qualité Basse | 312 à 318 ms par image, avant comme après ; 301 à 304 ms panneau ouvert. Le verre : 308 à 322 ms. Le calcul de la scène domine tout : cela ne dit rien d'une vraie carte graphique |
| Téléchargement ajouté par AURA | Police de titre 132 ko, images d'Explorer 107 ko chargées à l'ouverture d'Explorer, environ 12 ko de code et de styles compressés |
| Rendu 3D comparé à la v0.1, trois points de vue (mesuré en v0.2.1) | Écart moyen de 1,0 à 1,3 sur 255, égal à celui du grain d'image entre deux captures de la v0.1. Shaders inchangés |
| Niveau, infobulles, Atlas | Aucune ressource GPU créée |
| Taille de l'ombre rendue | Moins de 3 % d'écart avec la théorie à 12 et 23 r_s |

## Pas encore vérifié

- **Fréquence d'images sur un vrai GPU.** L'environnement de développement n'a qu'un rendu logiciel (environ 2 images par seconde en 960 × 560, qualité Moyenne), ce qui ne dit rien d'une carte graphique. L'objectif de 60 images par seconde n'est donc **ni atteint ni démenti**. L'application affiche la valeur mesurée dans Paramètres.
- Firefox, Safari, Edge et téléphones réels. Le petit écran n'est testé que par émulation dans Chromium.
- L'ambiance sonore démarre et s'arrête sans erreur, mais n'a pas été écoutée.
- Le plein écran n'est pas couvert par les tests automatiques.
- Aucun essai avec un lecteur d'écran.
- **Aucun essai avec de vrais débutants** : la clarté du niveau Découverte, la durée de la visite et l'évidence de la navigation sont des intentions, pas des résultats.
- La contemplation n'a pas été laissée des heures sur un vrai écran secondaire. Sa courbe est testée par le calcul sur trois boucles.
- Le maintien de l'écran allumé dépend du navigateur et n'est pas testé.
- Aucune relecture scientifique externe. 24 sources sur 34 ont été ouvertes et vérifiées ; les 10 autres l'ont été par des extraits (voir SCIENCE.md, Références).

- **Le coût du verre dépoli sur une vraie carte graphique**, d'où son extinction par défaut.
- **Conformité à la charte fondatrice** : la v1.1 est dans le dépôt, validation définitive en attente. Seize écarts sont relevés dans [CHARTER_GAPS.md](CHARTER_GAPS.md).

## Limites connues

- Les comparaisons de durée et de distance supposent un espace plat, sauf mention contraire.
- Les longues formules chiffrées défilent horizontalement dans le panneau.
- Pas de rotation du trou noir ; voir la liste complète dans [SCIENCE.md](SCIENCE.md).
- Texture du disque un peu floue vue presque par la tranche, choix fait pour éviter le scintillement.
- Très près du trou noir, à qualité Basse, les images secondaires fines peuvent se pixelliser.
- Le mode automatique ajuste la résolution, pas le nombre de pas. Une carte faible peut demander de choisir Basse à la main.
- Le build signale `INEFFECTIVE_DYNAMIC_IMPORT` pour l'accès `#debug` : sans conséquence.

## Prochaine étape conseillée

Validation définitive de la charte, puis INTEGRITY (0.2.3), puis RESONANCE (0.2.4). En parallèle : essais avec de vrais visiteurs et mesure sur de vraies machines. Voir [ROADMAP.md](ROADMAP.md).
