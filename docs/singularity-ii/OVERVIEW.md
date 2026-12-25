# SINGULARITY II, phase A : vue d'ensemble

> **Phase A validée par le fondateur le 22 décembre 2026**, comme étude de faisabilité scientifique, numérique et architecturale. Ce n'est ni une certification scientifique, ni une validation des performances sur carte graphique ou du rendu final. **Phase B terminée**, puis corrigée après revue : [KERR.md](KERR.md), [KERR_B1.md](KERR_B1.md). Le texte ci-dessous est celui de la phase A ; les corrections y sont signalées.

> 22 décembre 2026. Branche `singularity-ii-v0.3.0`, partie de `530bc1b`. **Recherche seulement : `src`, les shaders et le son n'ont pas changé.** Dans l'attente de la revue de ChatGPT et de la validation du fondateur.

| Document | Contenu |
| --- | --- |
| [PHYSICS.md](PHYSICS.md) | Équations, sources et leur statut, observateurs, disque, E-17 |
| [CONVENTIONS.md](CONVENTIONS.md) | Unités, signes, axes, observateur |
| [NUMERICAL_METHODS.md](NUMERICAL_METHODS.md) | Six méthodes comparées, recommandation |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Arborescence, interfaces, retour arrière |
| [VALIDATION.md](VALIDATION.md) | Tests, tolérances, résultats obtenus |
| [PERFORMANCE.md](PERFORMANCE.md) | Mesures logicielles, protocole pour la RTX |
| [ROADMAP.md](ROADMAP.md) | Phases B à E, expérience, extensions |
| [KERR.md](KERR.md), [KERR_MATRIX.md](KERR_MATRIX.md) | **Phase B** : ce qui est construit, et les 168 configurations |
| [KERR_B1.md](KERR_B1.md) | **Phase B.1** : contre-exemples de la revue, causes, corrections |
| [KERR_E.md](KERR_E.md) | **Phase E** : comparer, voir l'espace entraîné, six questions, lumière de retour |
| [KERR_D31.md](KERR_D31.md) | **Phase D.3.1** : contre-expertise, mesures refaites, E-28 |
| [KERR_D3.md](KERR_D3.md) | **Phase D.3** : la rotation dans l'application, E-24 consolidé, E-27 |
| [KERR_D2.md](KERR_D2.md) | **Phase D.2** : anneau lissé, confiance, repli, trois traitements de l'éclat |
| [KERR_D1.md](KERR_D1.md) | **Phase D.1** : le calcul de Kerr dans le shader, E-23, puis E-24 |
| [C21.md](C21.md) | **Phase C.2.1** : E-22, version affichée, Poppins, hautes lumières |
| [ACCRETION.md](ACCRETION.md) | **Phase C.1** : disque d'accrétion relativiste, E-17, E-22 |
| [ACCRETION_VISUAL.md](ACCRETION_VISUAL.md) | **Phase C.2** : le disque relativiste à l'image, comparaisons |
| `AETHER-SINGULARITY-II-ACCRETION-VISUAL.md` | La phase C.2 en un seul fichier |
| `AETHER-SINGULARITY-II-ACCRETION.md` | La phase C.1 en un seul fichier, pour la prochaine revue |
| `AETHER-SINGULARITY-II-FOUNDATIONS.md` | La phase A en un seul fichier, telle qu'elle a été relue |
| `AETHER-SINGULARITY-II-KERR.md` | La phase B en un seul fichier, pour la prochaine revue |

## En bref

- **Kerr en temps réel est réaliste.** Le trajet de la lumière coûte environ deux fois plus d'opérations qu'aujourd'hui, pour une erreur petite devant le pixel sur 99 % des rayons (*rectifié en phase B : le maximum atteignait 1,5 pixel*).
- **Méthode proposée** : équations séparées, sous une forme sans pôle ni point de retournement. Démontrée par calcul formel, contrôlée par deux autres méthodes, **non relue**.
- **E-17 est confirmé** : +23 %, +12 % et −17 %, recalculés autrement.
- **La caméra actuelle n'atteint jamais une position impossible**, même à spin maximal.
- **Le coût d'aujourd'hui vient surtout du disque**, consulté à chaque pas. À confirmer sur une vraie carte.
- **La rotation change l'éclat, pas seulement la forme.** À spin élevé, la lumière se concentre sur un croissant et le reste du disque s'éteint. C'est une question artistique, pour le fondateur.

![Prototype isolé](../../research/kerr/figures/prototype.png)

*Prototype de recherche, hors de l'application. Même exposition partout, sans ciel ni halo. À spin nul, il redonne l'image actuelle, avec le profil relativiste du disque.*

## État initial vérifié

Contrôles exécutés le 22 décembre 2026 sur `530bc1b`, avant toute création :

| Contrôle | Résultat | Quand |
| --- | --- | --- |
| Types, ESLint | Aucune erreur | Aujourd'hui, ici |
| Tests unitaires, dont physique | 286 sur 286 | Aujourd'hui, ici |
| Scénarios Chromium | 49 sur 49 | Aujourd'hui, ici, rendu logiciel |
| Build, avis de licence | Réussis | Aujourd'hui, ici |
| Vulnérabilités | 0 | Aujourd'hui, ici |
| Traçabilité | Dans les tests unitaires | Aujourd'hui, ici |
| Intégration continue | Réussie sur `main`, commit `530bc1b` : [exécution](https://github.com/benjamincharpenel/aether/actions/runs/51166555910) | Aujourd'hui, GitHub |
| Performances | Non remesurées avec `npm run measure`. Les chiffres de [docs/PERFORMANCE.md](../PERFORMANCE.md) sont historiques | v0.2.3 |

L'intégration continue mentionnée dans le brief (commit `696846b`) est donc dépassée par une exécution plus récente. **Le commit de clôture de RESONANCE est `17bdd80`** ; `530bc1b` y ajoute seulement la note de fusion.

Les quinze documents demandés existent tous.

**Référence visuelle** : 19 vues dans `research/reference`, redessinées à l'identique, avec tous leurs paramètres dans `reference.json`.

## Comment une image est construite aujourd'hui

1. **Réglages** (`store.ts`) : masse, luminosité, bords, effets, réglages visuels.
2. **Processeur.** `derived.ts` calcule les valeurs affichées : rayon, durées, température, bande spectrale. **Aucune ne va au shader** : l'image est sans échelle. `BlackHoleMaterial.ts` adoucit chaque réglage et le transmet.
3. **Caméra** (`CameraDriver`) : orbite autour du centre, champ de 40°, élargi sur les écrans étroits.
4. **Pour chaque pixel** (`blackhole.frag.glsl`) :
   1. direction du regard, dans le repère d'un observateur immobile ;
   2. passage aux coordonnées, énergie ramenée à 1 ;
   3. hors d'une sphère d'au moins 20 r_s, saut direct jusqu'à elle, par la déviation au premier ordre ;
   4. pas de Runge-Kutta, longueur proportionnelle au rayon ;
   5. à chaque pas, lumière et opacité du disque, décalage de fréquence, couleur de corps noir, intensité en g⁴ ;
   6. arrêt : capturé, échappé, ou disque opaque ;
   7. près du bord de l'ombre, sept rayons de plus ;
   8. lecture du ciel dans la direction de sortie.
5. **Finition** : lissage, halo, tons, vignettage, grain.

En parallèle, `geodesic.ts` refait le trajet pour les tests, et `Annotations.tsx` place les noms avec une formule approchée.

## Dépendances

| Calcul | Processeur | Shader | Texte et formules | Pour Kerr |
| --- | --- | --- | --- | --- |
| Trajet de la lumière | `geodesic.ts`, tests seulement | `trace`, `accel` | Fiche `lightPaths` | **Remplacer** |
| Champ lointain | `weakDeflection` | Même nom | Fiche `farField` | Inutile |
| Direction initiale | | `trace`, début | Fiche `lightPaths` | **Remplacer** par une tétrade |
| Orbites | `orbitalOmega`, `orbitalSpeed` | Recopiées dans `crossDisk` | Atlas, `diskLayer` | **Généraliser** |
| Décalages | Tests | `crossDisk` | Fiche `shifts` | **Généraliser** |
| Température affichée | `disk.ts` | Non | Atlas, `thinDisk` | **Remplacer**, E-17 |
| Profil du disque | `temperatureProfile`, tests | Recopié | `thinDisk` | **Remplacer** par une table |
| Dernière orbite stable | `R_ISCO` = 3 | `3.0` écrit en dur | Atlas, repères, `marks` | **Rendre variable** |
| Taille de l'ombre | `shadowAngularRadius` | `B_CRITICAL`, lissage | Mesures à l'écran | **Généraliser** |
| Position des noms | `impactParameterFrom` | Non | Fiche `guides` | **Remplacer** |
| Constantes, corps noir, caméra, ciel, finition, bruit | Oui | Oui | | **Réutilisables tels quels** |

## Limites et risques du moteur actuel

- **Structurels.** Le trajet suppose la symétrie sphérique : un seul nombre, h, le décrit. Kerr en demande deux et un axe. Ce n'est pas un terme à ajouter.
- **Approximations** : champ lointain au premier ordre, disque consulté le long de cordes, rayons trop longs comptés comme capturés, retard de la lumière ignoré.
- **Précision** : bonne en simple précision. Le point faible est le bord de l'ombre, comme partout.
- **Un trou dans les tests** : le shader lui-même n'est comparé à la théorie que par la taille de l'ombre. Les décalages et les passages dans le disque ne sont contrôlés que sur le double TypeScript.
- **Régression** : la valeur 3 r_s est écrite à sept endroits au moins (physique, shader, réglages, bornes, repères de zoom, cercle, étiquettes).

## Incohérences relevées entre code et documents

| Où | Quoi | Action |
| --- | --- | --- |
| Open Knowledge, fiche « Musique et ambiances » (`src/knowledge/models.ts`) | « Coupés par défaut » : **faux depuis que le son commence à l'entrée** (v0.2.4) | Écart **E-21**, corrigé en phase B |
| `docs/DISK_PROFILE.md`, test n° 4 | Le retour au profil newtonien à 1 % n'arrive que très loin : encore 3 % d'écart à 100 r_s | Critère à remplacer en phase C |
| `docs/ROADMAP.md`, 0.3.0 | Range étoiles à neutrons et chute libre avec Kerr | Décision du fondateur |

Aucune erreur trouvée dans les équations du shader actuel : son décalage de fréquence égale l'expression générale à 7 × 10⁻¹⁶ près, et sa forme d'image est retrouvée par un moteur entièrement différent.

## Limites de cet environnement

- **Pas de carte graphique** : aucune durée réelle.
- **Trois sources fondatrices non consultées** : Kerr 1963, Carter 1968, Novikov et Thorne 1973.
- **Aucune relecture humaine.** Les trois références ont été écrites par le même auteur, un assistant. Elles reposent sur des équations différentes, mais une erreur d'interprétation commune reste possible. Les valeurs publiées de Thorne et de Luminet réduisent ce risque.

## Décisions prises sans instruction explicite

1. Dossier `research/`, hors de `src` et du build, avec ses propres outils (numpy et matplotlib, installés hors du dépôt).
2. Fusion de RESONANCE dans `main`, demandée juste avant ce brief, terminée avant de commencer.
3. Nouvelles sources gardées dans PHYSICS.md, pas dans le registre affiché par l'application.
4. Prototype de shader complet, avec le disque d'AETHER, pour comparer des images comparables.
5. Page de mesure pour la RTX.
6. Disque traversé au point exact du passage dans le prototype, et non à chaque pas.
7. Écart E-21 ajouté au registre.

## Décisions du fondateur

**Toutes validées le 22 décembre 2026**, sauf la 6 : trois traitements seront comparés en phase D. La 7 y sera tranchée sur images.

| # | Question | Proposition |
| --- | --- | --- |
| 1 | Méthode de calcul | Forme sans pôle en temps de Mino |
| 2 | Plage du spin | −0,998 à 0,998 |
| 3 | Spin à l'ouverture | 0 : l'image validée reste celle que l'on découvre |
| 4 | Observateur | Immobile, comme aujourd'hui |
| 5 | Bord interne | Suit la dernière orbite stable ; plus loin, étiqueté « approximation » |
| 6 | **Éclat à spin élevé** | Garder la même exposition est honnête, mais éteint presque tout le disque. L'adapter est plus beau, et doit se dire. **Choix artistique, à faire sur images en phase D** |
| 7 | Traverser le disque une seule fois, dans le moteur actuel aussi | Oui, en phase D, sur comparaison d'images |
| 8 | Extensions sorties de la v0.3.0 | Oui, voir [ROADMAP.md](ROADMAP.md) |
| 9 | Corriger E-21 | Oui, une phrase, dès la phase B |
