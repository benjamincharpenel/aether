# AETHER — SINGULARITY II v0.3.0 — Phase A : FOUNDATIONS

> Dossier complet, pour revue scientifique et technique indépendante. Écrit par un assistant, sans relecture humaine à ce jour. Commit étudié : `530bc1b`. Fichier produit par `research/consolidate.mjs` : corriger les documents d'origine, pas celui-ci.

## Ce qui est demandé à la revue

1. **La dérivation sans pôle** (partie 2, § 3) est-elle juste, et bien justifiée ? C'est la seule équation qui ne vienne pas d'une source publiée.
2. Les **conventions** (partie 3) laissent-elles une ambiguïté de signe ou de facteur deux ?
3. Le **bord tronqué** (partie 2, § 6) est-il traité honnêtement ?
4. La séparation proposée entre décalage gravitationnel et Doppler (partie 2, § 5) est-elle acceptable ?
5. Les **tolérances** (partie 6) sont-elles assez sévères ?
6. Les **décisions** à prendre par le fondateur (partie 1) sont-elles bien posées ?

## Partie 1. SINGULARITY II, phase A : vue d'ensemble

> 22 décembre 2026. Branche `singularity-ii-v0.3.0`, partie de `530bc1b`. **Recherche seulement : `src`, les shaders et le son n'ont pas changé.** Dans l'attente de la revue de ChatGPT et de la validation du fondateur.

| Document | Contenu |
| --- | --- |
| PHYSICS.md | Équations, sources et leur statut, observateurs, disque, E-17 |
| CONVENTIONS.md | Unités, signes, axes, observateur |
| NUMERICAL_METHODS.md | Six méthodes comparées, recommandation |
| ARCHITECTURE.md | Arborescence, interfaces, retour arrière |
| VALIDATION.md | Tests, tolérances, résultats obtenus |
| PERFORMANCE.md | Mesures logicielles, protocole pour la RTX |
| ROADMAP.md | Phases B à E, expérience, extensions |
| `AETHER-SINGULARITY-II-FOUNDATIONS.md` | Le tout en un seul fichier, pour relecture |

### En bref

- **Kerr en temps réel est réaliste.** Le trajet de la lumière coûte environ deux fois plus d'opérations qu'aujourd'hui, pour une erreur sous le pixel en simple précision.
- **Méthode proposée** : équations séparées, sous une forme sans pôle ni point de retournement. Démontrée par calcul formel, contrôlée par deux autres méthodes, **non relue**.
- **E-17 est confirmé** : +23 %, +12 % et −17 %, recalculés autrement.
- **La caméra actuelle n'atteint jamais une position impossible**, même à spin maximal.
- **Le coût d'aujourd'hui vient surtout du disque**, consulté à chaque pas. À confirmer sur une vraie carte.
- **La rotation change l'éclat, pas seulement la forme.** À spin élevé, la lumière se concentre sur un croissant et le reste du disque s'éteint. C'est une question artistique, pour le fondateur.

*[Figure jointe à part : Prototype isolé, `prototype.png`]*

*Prototype de recherche, hors de l'application. Même exposition partout, sans ciel ni halo. À spin nul, il redonne l'image actuelle, avec le profil relativiste du disque.*

### État initial vérifié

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
| Performances | Non remesurées avec `npm run measure`. Les chiffres de docs/PERFORMANCE.md sont historiques | v0.2.3 |

L'intégration continue mentionnée dans le brief (commit `696846b`) est donc dépassée par une exécution plus récente. **Le commit de clôture de RESONANCE est `17bdd80`** ; `530bc1b` y ajoute seulement la note de fusion.

Les quinze documents demandés existent tous.

**Référence visuelle** : 19 vues dans `research/reference`, redessinées à l'identique, avec tous leurs paramètres dans `reference.json`.

### Comment une image est construite aujourd'hui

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

### Dépendances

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

### Limites et risques du moteur actuel

- **Structurels.** Le trajet suppose la symétrie sphérique : un seul nombre, h, le décrit. Kerr en demande deux et un axe. Ce n'est pas un terme à ajouter.
- **Approximations** : champ lointain au premier ordre, disque consulté le long de cordes, rayons trop longs comptés comme capturés, retard de la lumière ignoré.
- **Précision** : bonne en simple précision. Le point faible est le bord de l'ombre, comme partout.
- **Un trou dans les tests** : le shader lui-même n'est comparé à la théorie que par la taille de l'ombre. Les décalages et les passages dans le disque ne sont contrôlés que sur le double TypeScript.
- **Régression** : la valeur 3 r_s est écrite à sept endroits au moins (physique, shader, réglages, bornes, repères de zoom, cercle, étiquettes).

### Incohérences relevées entre code et documents

| Où | Quoi | Action |
| --- | --- | --- |
| Open Knowledge, fiche « Musique et ambiances » (`src/knowledge/models.ts`) | « Coupés par défaut » : **faux depuis que le son commence à l'entrée** (v0.2.4) | Écart **E-21**, ouvert. Non corrigé : la phase A ne touche pas à l'application |
| `docs/DISK_PROFILE.md`, test n° 4 | Le retour au profil newtonien à 1 % n'arrive que très loin : encore 3 % d'écart à 100 r_s | Critère à remplacer en phase C |
| `docs/ROADMAP.md`, 0.3.0 | Range étoiles à neutrons et chute libre avec Kerr | Décision du fondateur |

Aucune erreur trouvée dans les équations du shader actuel : son décalage de fréquence égale l'expression générale à 7 × 10⁻¹⁶ près, et sa forme d'image est retrouvée par un moteur entièrement différent.

### Limites de cet environnement

- **Pas de carte graphique** : aucune durée réelle.
- **Trois sources fondatrices non consultées** : Kerr 1963, Carter 1968, Novikov et Thorne 1973.
- **Aucune relecture humaine.** Les trois références ont été écrites par le même auteur, un assistant. Elles reposent sur des équations différentes, mais une erreur d'interprétation commune reste possible. Les valeurs publiées de Thorne et de Luminet réduisent ce risque.

### Décisions prises sans instruction explicite

1. Dossier `research/`, hors de `src` et du build, avec ses propres outils (numpy et matplotlib, installés hors du dépôt).
2. Fusion de RESONANCE dans `main`, demandée juste avant ce brief, terminée avant de commencer.
3. Nouvelles sources gardées dans PHYSICS.md, pas dans le registre affiché par l'application.
4. Prototype de shader complet, avec le disque d'AETHER, pour comparer des images comparables.
5. Page de mesure pour la RTX.
6. Disque traversé au point exact du passage dans le prototype, et non à chaque pas.
7. Écart E-21 ajouté au registre.

### Décisions qui reviennent au fondateur

| # | Question | Proposition |
| --- | --- | --- |
| 1 | Méthode de calcul | Forme sans pôle en temps de Mino |
| 2 | Plage du spin | −0,998 à 0,998 |
| 3 | Spin à l'ouverture | 0 : l'image validée reste celle que l'on découvre |
| 4 | Observateur | Immobile, comme aujourd'hui |
| 5 | Bord interne | Suit la dernière orbite stable ; plus loin, étiqueté « approximation » |
| 6 | **Éclat à spin élevé** | Garder la même exposition est honnête, mais éteint presque tout le disque. L'adapter est plus beau, et doit se dire. **Choix artistique, à faire sur images en phase D** |
| 7 | Traverser le disque une seule fois, dans le moteur actuel aussi | Oui, en phase D, sur comparaison d'images |
| 8 | Extensions sorties de la v0.3.0 | Oui, voir ROADMAP.md |
| 9 | Corriger E-21 | Oui, une phrase, dès la phase B |

---

## Partie 2. Dossier scientifique

> Phase A de SINGULARITY II. Unités : G = c = M = 1, voir CONVENTIONS.md. Chaque équation dit d'où elle vient et ce qui a été contrôlé.

**Nature** : *exact* (résultat mathématique dans le modèle), *numérique* (solution calculée, erreur connue), *approximation physique*, *simplification graphique*, *artistique*, *observé*.

### 1. L'espace-temps

| Quantité | Équation | Source | Nature |
| --- | --- | --- | --- |
| Métrique | ds² = −(1 − 2r/Σ)dt² − (4ar sin²θ/Σ)dt dφ + (Σ/Δ)dr² + Σdθ² + (r² + a² + 2a²r sin²θ/Σ) sin²θ dφ² | BPT 2.1 | Exact |
| Fonctions | Σ, Δ, A | BPT 2.3 | Exact |
| Entraînement des référentiels | ω = 2ar/A | BPT 2.5 | Exact |
| Horizon extérieur | r₊ = 1 + √(1 − a²) | BPT 2.6 | Exact |
| Limite statique | r₀ = 1 + √(1 − a²cos²θ) | BPT 2.7 | Exact |
| Kerr-Schild | g = η_plat + 2H l l, H = r³/(r⁴ + a²z²) | Visser 2007 | Exact |

BPT désigne Bardeen, Press et Teukolsky 1972.

- **Hypothèses** : vide, stationnaire, axisymétrique, sans charge, |a| < 1. Le disque ne pèse rien.
- **Ergosphère** : entre r₊ et r₀. Rien n'y reste immobile par rapport aux étoiles lointaines. À l'équateur r₀ = 2 quel que soit le spin ; sur l'axe, elle touche l'horizon.
- **Coordonnées.** Boyer-Lindquist : celles des articles, mais singulières sur l'axe et à l'horizon, sans raison physique. Kerr-Schild : régulières aux deux endroits.

*[Figure jointe à part : Horizon, ergosphère et disque en coupe, `meridian.png`]*

*Coupe verticale en coordonnées cartésiennes de Kerr-Schild. Surfaces géométriques : l'ergosphère et l'horizon ne se voient pas.*

### 2. Orbites circulaires dans le plan du disque

| Quantité | Équation (a porte le signe : a < 0 pour rétrograde) | Source | Nature |
| --- | --- | --- | --- |
| Énergie par unité de masse | E = (r^(3/2) − 2r^(1/2) + a) / (r^(3/4) √(r^(3/2) − 3r^(1/2) + 2a)) | BPT 2.12 | Exact |
| Moment cinétique | L = (r² − 2a r^(1/2) + a²) / (r^(3/4) √(r^(3/2) − 3r^(1/2) + 2a)) | BPT 2.13 | Exact |
| Vitesse angulaire | Ω = 1/(r^(3/2) + a) | BPT 2.16 | Exact |
| Orbite de la lumière | r_ph = 2{1 + cos[⅔ arccos(−a)]} | BPT 2.18 | Exact |
| Dernière orbite stable | r_ms = 3 + Z₂ ∓ √((3 − Z₁)(3 + Z₁ + 2Z₂)), Z₁ = 1 + ∛(1 − a²)(∛(1+a) + ∛(1−a)), Z₂ = √(3a² + Z₁²) | BPT 2.21 | Exact |
| Énergie de liaison à cette orbite | 1 − E(r_ms) | BPT, d'après 2.12 | Exact |

BPT écrivent deux signes, ± pour prograde et rétrograde, avec a ≥ 0. Porter le signe dans a est équivalent, et évite un drapeau de plus.

#### Valeurs de référence

| Spin | Horizon | Orbite de la lumière | Dernière orbite stable | En r_s | 1 − E | Rendement, lumière avalée déduite |
| --- | --- | --- | --- | --- | --- | --- |
| −0,998 | 1,0632 | 3,9982 | 8,9944 | 4,497 | 3,78 % | 3,77 % |
| −0,9 | 1,4359 | 3,9103 | 8,7174 | 4,359 | 3,90 % | 3,89 % |
| −0,5 | 1,8660 | 3,5321 | 7,5546 | 3,777 | 4,51 % | 4,50 % |
| 0 | 2 | 3 | 6 | 3 | 5,72 % | 5,70 % |
| +0,5 | 1,8660 | 2,3473 | 4,2330 | 2,117 | 8,21 % | 8,14 % |
| +0,9 | 1,4359 | 1,5579 | 2,3209 | 1,160 | 15,58 % | 15,20 % |
| +0,998 | 1,0632 | 1,0739 | 1,2370 | 0,618 | 32,10 % | 30,42 % |

*[Figure jointe à part : Rayons et rendement selon le spin, `radii.png`]*

**Le spin maximal réaliste est 0,998.** Thorne 1974 : la lumière du disque avalée par le trou noir freine sa rotation et la bloque vers 0,998. C'est un résultat de modèle, pas une mesure. Il fixe naturellement la borne du futur curseur.

### 3. Trajets de la lumière

Constantes : énergie E, moment cinétique λ = L/E, constante de Carter η = Q/E² (BPT 2.8, μ = 0) :

    η = p_θ²/E² + cos²θ (λ²/sin²θ − a²)

Équations séparées, BPT 2.9 et 2.10, en temps de Mino :

    (dr/dτ)² = R(r) = (r² + a² − aλ)² − Δ[(λ − a)² + η]
    (dθ/dτ)² = Θ(θ) = η + a²cos²θ − λ²cot²θ
    dφ/dτ = a(r² + a² − aλ)/Δ − a + λ/sin²θ

**Source première** : Carter 1968, non consulté ici. Les équations viennent de BPT, et concordent avec Cunningham 1975 (A3 à A5) et Gralla et Lupsasca 2020.

#### La forme retenue, sans pôle

> **Dérivation propre à ce travail : ni publiée, ni relue.** Ses trois identités sont vérifiées par calcul formel (`research/kerr/symbolic.py`) et ses résultats par deux méthodes indépendantes. À relire en priorité.

Poser w = 1/r et u = cosθ :

    (w′)² = W(w) = 1 + (a² − λ² − η)w² + 2[(λ − a)² + η]w³ − a²η w⁴

Séparer φ en deux : φ = ψ + χ, avec ψ′ = λ/sin²θ (mouvement sur la sphère) et χ′ = a(2w − aλw²)/(1 − 2w + a²w²) (entraînement seul). L'équation en θ devient θ′² + λ²/sin²θ = η + λ² + a²u² : c'est l'énergie d'un point qui se déplace sur la sphère unité dans le potentiel −a²u²/2. Le vecteur n = (sinθ cosψ, sinθ sinψ, cosθ) obéit donc à :

    n″ = a²u ẑ − (η + λ² + 2a²u²) n
    w″ = W′(w)/2 = w[(a² − λ² − η) + 3((λ − a)² + η)w − 2a²η w²]
    χ′ = a w(2 − aλw)/(1 − 2w + a²w²)

*Vérification.* Pour une force dérivant d'un potentiel V sur la sphère unité : n″ = −∇V + (n·∇V)n − |n′|²n. Avec V = −a²u²/2, ∇V = −a²u ẑ, donc n″ = a²uẑ − a²u²n − |n′|²n, et |n′|² = η + λ² + a²u².

Ce que cela apporte :

- **Pas de pôle** : rien ne diverge sur l'axe, et aucune fonction trigonométrique n'est nécessaire pendant le trajet.
- **Pas de point de retournement à gérer** : l'équation est du second ordre, le signe s'inverse seul.
- **L'infini est à distance finie** : w = 0 est atteint en un temps de Mino fini. L'approximation du champ lointain, nécessaire aujourd'hui, disparaît.
- **À spin nul**, w″ = −λ²w + 3λ²w² (à l'équateur, η = 0) : c'est l'équation de Binet, exacte pour Schwarzschild.
- Une seule division par évaluation, celle de χ′. Elle ne diverge qu'à l'horizon, que les rayons utiles n'atteignent pas.

#### Région photonique et ombre

Les rayons qui tournent sans fin sont sur des orbites sphériques de rayon r_p, entre les deux orbites de la lumière (Perlick et Tsupko 2022, équation 58) :

    λ(r_p) = −[r_p²(r_p − 3) + a²(r_p + 1)] / [a(r_p − 1)]
    η(r_p) = r_p³[4a² − r_p(r_p − 3)²] / [a²(r_p − 1)²]

Le bord de l'ombre est l'ensemble des directions qui portent ces constantes. Pour un observateur lointain (Perlick et Tsupko, 57) : α = −λ/sin i, β = ±√(η + a²cos²i − λ²cot²i). **Exact**, à distance finie aussi, à condition de passer par le repère local de l'observateur.

Perlick et Tsupko signalent une coquille dans l'équation 42b de Bardeen 1973.

*[Figure jointe à part : Ombres calculées, `shadows.png`]*

*L'ombre se décale vers le côté qui s'éloigne et s'aplatit du côté qui s'approche. L'effet s'efface vu de dessus.*

**Décaler l'ombre de Schwarzschild au lieu de la calculer** ne suffit pas. Écart maximal, vu dans le plan, avec un décalage de 2a :

| Spin | 0,1 | 0,3 | 0,5 | 0,9 | 0,998 |
| --- | --- | --- | --- | --- | --- |
| Écart, en part du rayon de l'ombre | 0,06 % | 0,6 % | 1,9 % | 10,6 % | 21,0 % |

### 4. Observateurs

| Observateur | Existe | Moment cinétique | Usage |
| --- | --- | --- | --- |
| Statique | r > r₀ seulement | Non nul si a ≠ 0 | **Première version** : c'est la caméra immobile d'aujourd'hui |
| ZAMO | Partout hors de l'horizon | Nul | Base du calcul. Tourne avec l'espace à la vitesse ω |
| En orbite circulaire | r > r_ph ; stable si r ≥ r_ms | BPT 2.13 | Gaz du disque ; caméra embarquée plus tard |
| En chute libre depuis l'infini | Partout, horizon compris | Au choix | Extension |

**Repère du ZAMO** (BPT 3.2, James et al. A.3) :

    p^(t) = √(A/ΣΔ) (E − ωL)    p^(r) = √(Δ/Σ) p_r    p^(θ) = p_θ/√Σ    p^(φ) = √(Σ/A) L/sinθ

**Du ZAMO à l'observateur statique** : poussée de Lorentz de vitesse β = −ω sinθ A/(Σ√Δ) le long de φ. β atteint 1 à la limite statique : c'est là que l'observateur immobile cesse d'exister. Contrôlé : l'énergie mesurée vaut E/√(1 − 2r/Σ) quelle que soit la direction, à 2 × 10⁻¹⁵ près.

| Distance à l'équateur | Vitesse du statique vu par le ZAMO, a = 0,5 | a = 0,998 | Déplacement maximal du ciel, a = 0,998 |
| --- | --- | --- | --- |
| 2 r_s (minimum d'AETHER) | 0,087 c | 0,166 c | 9,6° |
| 5 r_s | 0,011 c | 0,022 c | 1,3° |
| 23 r_s (vue d'ouverture) | 0,0005 c | 0,001 c | 0,06° |

**Conséquence heureuse : la caméra d'AETHER ne descend pas sous 2 r_s, et la limite statique ne dépasse jamais 1 r_s.** Aucune position actuelle n'est impossible. La première version peut garder l'observateur immobile, sans changer le sens de « immobile ».

**Règle proposée** : sous 1,05 fois la limite statique, un observateur statique est *refusé* par la fonction, qui renvoie une erreur, jamais une valeur. Descendre plus bas demandera un autre observateur, nommé à l'écran.

**Aberration et décalage propres à la caméra.** La même poussée de Lorentz donne les deux. Le déplacement de la caméra quand on tourne autour du trou noir reste un **changement de point de vue** (cinématographique), pas un mouvement physique : sinon le ciel se déformerait à chaque geste. À dire dans l'onglet Modèle, comme aujourd'hui.

### 5. Décalage de fréquence

Pour un gaz en orbite circulaire et un observateur quelconque (Cunningham 1975, A7 à A9) :

    g = ν_reçue/ν_émise = E_obs / [uᵗ(1 − Ωλ)],    uᵗ = (1 + a r^(−3/2)) / √(1 − 3/r + 2a r^(−3/2))

E_obs est l'énergie locale mesurée pour E = 1. Nature : **exact** dans le modèle. À spin nul, égal au produit des deux facteurs du shader actuel, à 7 × 10⁻¹⁶ près.

**Les interrupteurs actuels sont à redéfinir.** « Décalage gravitationnel » et « Doppler » se séparent proprement à spin nul. Avec la rotation, la coupure dépend de l'observateur local choisi. Proposition : partie gravitationnelle = celle d'un émetteur ZAMO, partie Doppler = vitesse du gaz par rapport au ZAMO. C'est une **convention**, à étiqueter.

L'intensité totale varie comme g⁴ et la température comme g, inchangé.

**Retard de la lumière** : dt/dτ = (r² + a²)(r² + a² − aλ)/Δ + a(λ − a sin²θ). Une variable de plus. Extension possible, non retenue pour les phases B à D.

### 6. Le disque relativiste

**Page et Thorne 1974, équations 11b et 12.** Énergie quittant une face, dans le repère du gaz, avec Ṁ le débit de masse :

    F(r) = −(Ṁ/4πr) · Ω′/(E − ΩL)² · ∫ de r_in à r de (E − ΩL) L′ dr

**Forme fermée, équation 15n**, avec x = √r, x₀ = √r_in et x₁, x₂, x₃ les racines de x³ − 3x + 2a :

    F = (3Ṁ/8π) / [r²(x³ − 3x + 2a)] · { x − x₀ − (3/2) a ln(x/x₀)
        − Σ_i 3(x_i − a)² / [x_i(x_i − x_j)(x_i − x_k)] · ln[(x − x_i)/(x₀ − x_i)] }
    x₁ = 2cos[(arccos a − π)/3]   x₂ = 2cos[(arccos a + π)/3]   x₃ = −2cos[(arccos a)/3]

À a = 0, un terme est de la forme 0/0 : il vaut zéro, et le code doit le traiter à part.

**Rendement.** Par conservation (équation 29), l'énergie reçue à l'infini est exactement 1 − E(r_in) si le couple est nul en r_in.

#### Contrôles

| Contrôle | Résultat |
| --- | --- |
| Forme fermée contre intégrale numérique, 7 spins, 5 rayons | 3 × 10⁻¹¹ au plus |
| Maximum à spin nul, contre Luminet 1979 | r = 9,551 et 1,146 × 10⁻⁴ : ses valeurs |
| Flux maximal à a = 0,9982, contre Thorne 1974 (figure 3) | 0,004983 contre 0,00498 |
| Énergie totale rayonnée contre 1 − E(r_in), 11 spins et 6 disques tronqués | Accord à toutes les décimales calculées |
| Rendement, lumière avalée déduite, contre Thorne 1974 (tableau 1) | 0,0570 contre 0,0570 ; 0,3017 contre 0,302 |

Le dernier contrôle est le plus fort : il combine le disque, les orbites, le repère du gaz et les points de retournement de la lumière, face à un résultat publié et obtenu autrement.

#### Hypothèses, une par une

| Hypothèse | Statut |
| --- | --- |
| Disque mince, dans le plan de l'équateur, orbites circulaires | Valable de 1 à 30 % environ de la limite d'Eddington |
| Stationnaire en moyenne | Hypothèse du modèle |
| Refroidissement par rayonnement, sur place | Hypothèse du modèle |
| Couple nul au bord interne | **Contestée** : Abramowicz et Fragile 2013 (§ 5.3) la disent « remise en cause à plusieurs reprises ». Agol et Krolik 1999, Li et al. 2005 la relâchent |
| Lumière avalée négligée | Coût connu : 0,4 % de l'énergie à spin nul, 5 % à 0,998 |
| Lumière qui retombe sur le disque négligée | Page et Thorne eux-mêmes la jugent « not very reasonable ». Thorne 1974 : environ 30 % des photons des régions internes, à spin élevé |
| Rayonnement de corps noir à la température effective | Li et al. 2005 utilisent un durcissement de 1,7 pour des trous noirs stellaires. Absent d'AETHER |

#### Bord tronqué

Le réglage « bord interne » d'AETHER va de 3 à 9 r_s. **La formule reste mathématiquement cohérente** quand on remplace r_ms par r_in : l'énergie est conservée. **Mais la physique change** : elle suppose un couple nul à un endroit où la matière est encore en orbite stable, et une matière qui ne brille plus du tout au-delà. Page et Thorne ne le démontrent que pour r_ms.

Proposition :

- Par défaut, le bord interne **est** la dernière orbite stable, et suit le spin. Modèle théorique.
- Un bord plus lointain reste possible, avec l'étiquette « approximation » et une phrase qui dit pourquoi.
- Un bord plus proche que la dernière orbite stable est impossible.

### 7. L'écart E-17, recalculé

Calcul refait de zéro : autre langage, intégrale numérique au lieu de la formule, recherche directe du maximum. **Les trois valeurs annoncées sont confirmées.**

| Comparaison | Annoncé | Recalculé |
| --- | --- | --- |
| Même débit, bord à 3 r_s | +23 % | **+23,0 %** |
| Même puissance rayonnée, bord à 3 r_s | +12 % | **+12,0 %** |
| Luminosité demandée égale, bord à 9 r_s | −17 % | **−16,6 %** |

| Bord interne | Maximum actuel | Maximum relativiste | η cohérent | Même débit | Même puissance | Affiché aujourd'hui |
| --- | --- | --- | --- | --- | --- | --- |
| 3 r_s | 4,08 r_s | 4,78 r_s | 5,72 % | 1,230 | 1,120 | 1,230 |
| 3,5 r_s | 4,76 | 5,05 | 5,51 % | 1,129 | 1,058 | 1,118 |
| 4 r_s | 5,44 | 5,59 | 5,13 % | 1,084 | 1,032 | 1,055 |
| 5 r_s | 6,81 | 6,85 | 4,38 % | 1,045 | 1,011 | 0,978 |
| 6 r_s | 8,17 | 8,17 | 3,77 % | 1,030 | 1,004 | 0,928 |
| 9 r_s | 12,25 | 12,22 | 2,63 % | 1,013 | 0,999 | 0,834 |

Rapports de température, calcul actuel sur calcul relativiste. L'erreur s'annule vers 4,6 r_s, puis change de signe.

*[Figure jointe à part : Profils et écarts, `e17.png`]*

**Un ajout au dossier de la v0.2.3** : loin du trou noir, le profil newtonien ne rejoint le relativiste que lentement. À débit égal et bord à 3 r_s, l'écart est encore de 9 % à 10 r_s, 5 % à 30 r_s et 3 % à 100 r_s. Le test n° 4 de DISK_PROFILE.md, « moins de 1 % au-delà d'un certain rayon », ne serait satisfait que très loin : le remplacer par une loi de décroissance.

#### Traitement conjoint proposé

| Quantité | Règle |
| --- | --- |
| Spin a | Réglage physique, −0,998 à 0,998 |
| Bord interne | r_ms(a) par défaut |
| Rendement | η = 1 − E(r_in), affiché. La lumière avalée est mentionnée, pas déduite |
| Débit | Ṁ = λ_Edd L_Edd/(ηc²) : la luminosité demandée reste le réglage |
| Profil | Page et Thorne, par une table d'une ligne calculée sur le processeur |
| Température effective affichée | Maximum du profil, en kelvins |
| Température de la teinte à l'écran | Réglage artistique, séparé, comme aujourd'hui |
| Spectre | Corps noir décalé de g, sans durcissement, dit dans la fiche du modèle |

**Température maximale selon le spin** :

| Spin | −0,998 | −0,5 | 0 | +0,5 | +0,9 | +0,998 |
| --- | --- | --- | --- | --- | --- | --- |
| À même débit | ×0,72 | ×0,83 | 1 | ×1,33 | ×2,23 | ×4,32 |
| À même luminosité | ×0,80 | ×0,88 | 1 | ×1,21 | ×1,74 | ×2,81 |

**E-17 reste ouvert** jusqu'à la réalisation et à la validation de la phase C.

### 8. Sources

*Vérifiée* : document ouvert, équations retrouvées. *Partielle* : ouvert, seules les parties citées ont été lues. *Non consultée* : rien n'en est tiré directement.

| Référence | Statut | Ce qui y a été lu |
| --- | --- | --- |
| J. M. Bardeen, W. H. Press, S. A. Teukolsky 1972, ApJ 178, 347, [10.1086/151796](https://doi.org/10.1086/151796) | **Vérifiée** | 2.1 à 2.21, 3.1, 3.2, dans le document numérisé |
| D. N. Page, K. S. Thorne 1974, ApJ 191, 499, [10.1086/152990](https://doi.org/10.1086/152990) | **Vérifiée** | Hypothèses (§ II), 7 à 12, 15n, 21 à 29 |
| K. S. Thorne 1974, ApJ 191, 507, [10.1086/152991](https://doi.org/10.1086/152991) | **Vérifiée** | Limite 0,998, tableau 1, flux maximal de la figure 3. *DOI déduit de la série, non contrôlé* |
| C. T. Cunningham 1975, ApJ 202, 788, [10.1086/154033](https://doi.org/10.1086/154033) | **Vérifiée** | A5 à A14 |
| V. Perlick, O. Yu. Tsupko 2022, arXiv [2105.07101](https://arxiv.org/abs/2105.07101) | **Vérifiée** | 44 à 58, tableau I. Déjà au registre |
| S. E. Gralla, A. Lupsasca 2020, « Null geodesics of the Kerr exterior », arXiv [1910.12881](https://arxiv.org/abs/1910.12881) v3 | **Vérifiée** | 19, 38, 95, B13, B35 à B59 : programmées et comparées |
| J.-P. Luminet 1979, A&A 75, 228 | **Vérifiée** en v0.2.3 | Valeurs du maximum. Coquille √3/3 dans son équation 15 |
| M. A. Abramowicz, P. C. Fragile 2013, arXiv [1104.5499](https://arxiv.org/abs/1104.5499) | Partielle | § 5.3, conditions au bord interne |
| O. James, E. von Tunzelmann, P. Franklin, K. S. Thorne 2015, arXiv [1502.03808](https://arxiv.org/abs/1502.03808) | Partielle | § 1 et 2, annexe A.1 à A.3 |
| C. T. Cunningham, J. M. Bardeen 1973, ApJ 183, 237 | Partielle | Résumé |
| J. Dexter, E. Agol 2009, arXiv [0903.0620](https://arxiv.org/abs/0903.0620) | Partielle | Introduction, § 5 (précision et vitesse) |
| C. Chan, D. Psaltis, F. Özel 2013, GRay, arXiv [1303.5057](https://arxiv.org/abs/1303.5057) | Partielle | Méthode, difficulté au pôle, mesures |
| H.-Y. Pu et al. 2016, Odyssey, arXiv [1601.02063](https://arxiv.org/abs/1601.02063) | Partielle | Méthode, mesures |
| L.-X. Li et al. 2005, KERRBB, arXiv [astro-ph/0411583](https://arxiv.org/abs/astro-ph/0411583) | Partielle | Résumé, § 2 : couple au bord, durcissement |
| E. Agol, J. H. Krolik 1999, arXiv [astro-ph/9908049](https://arxiv.org/abs/astro-ph/9908049) | Partielle | Résumé, § 2.2 |
| M. Visser 2007, arXiv [0706.0622](https://arxiv.org/abs/0706.0622) | Partielle | Forme de Kerr-Schild |
| S. E. Gralla, A. Lupsasca 2020, « Lensing by Kerr black holes », arXiv [1910.12873](https://arxiv.org/abs/1910.12873) | Partielle | Résumé, 37 à 43 |
| A. Cárdenas-Avendaño et al. 2022, AART, arXiv [2211.07469](https://arxiv.org/abs/2211.07469) ; A. Riazuelo, arXiv [1511.06025](https://arxiv.org/abs/1511.06025) | Partielle | Résumés, et le rendu des étoiles chez Riazuelo |
| R. P. Kerr 1963, Phys. Rev. Lett. 11, 237 | **Non consultée** | Site de l'éditeur inaccessible d'ici |
| B. Carter 1968, Phys. Rev. 174, 1559, [10.1103/PhysRev.174.1559](https://doi.org/10.1103/PhysRev.174.1559) | **Non consultée** | Idem. Ses résultats sont pris chez BPT |
| I. D. Novikov, K. S. Thorne 1973, dans *Black Holes (Les Astres Occlus)*, p. 343 | **Non consultée** | Livre. Le modèle est pris chez Page et Thorne, et chez Abramowicz et Fragile |

Les références bibliographiques des trois documents non consultés ont été relevées dans les listes des articles ouverts.

**Ces sources ne sont pas encore au registre de l'application.** `src/data/sources.ts` est affiché dans Open Knowledge : l'enrichir changerait la version validée. Elles y entreront en phase B, avec les affirmations qu'elles appuient.

---

## Partie 3. Conventions du moteur de Kerr

> Proposées en phase A. Elles deviennent obligatoires dès la première ligne de la phase B. Rien n'est encore dans l'application.

### Unités

| Grandeur | Moteur de Kerr | AETHER aujourd'hui, et à l'écran | Passage |
| --- | --- | --- | --- |
| Longueur | **M** = GM/c², rayon gravitationnel | **r_s** = 2GM/c² | r[M] = 2 · r[r_s] |
| Temps | GM/c³ | r_s/c | t[M] = 2 · t[r_s/c] |
| Vitesse angulaire | c³/GM | c/r_s | Ω[M] = Ω[r_s] / 2 |
| Paramètre d'impact, moment cinétique du photon par unité d'énergie (λ) | M | r_s | λ[M] = 2 · λ[r_s] |
| Constante de Carter réduite (η) | M² | r_s² | η[M] = 4 · η[r_s] |
| Spin | a = Jc/(GM²), sans dimension, entre −1 et 1 | absent | Rotation dimensionnée : J/(Mc) = a · GM/c² |

**Pourquoi changer d'unité.** Toutes les sources de Kerr écrivent en GM/c². Les réécrire en r_s mettrait un facteur 2 ou 4 dans chaque équation, sans contrôle possible face aux articles. **L'interface, les textes et les réglages restent en r_s.**

**Contre l'erreur de facteur deux** :

1. Une seule paire de fonctions de passage, dans un seul fichier.
2. Des types nominaux en TypeScript (`LengthM`, `LengthRs`) : additionner les deux ne compile pas.
3. Un suffixe obligatoire dans les shaders : `rM`, `rS`.
4. Des tests avec des valeurs connues dans les deux unités : horizon 2 M = 1 r_s, dernière orbite stable 6 M = 3 r_s, sphère de photons 3 M = 1,5 r_s, bord de l'ombre √27 M = 2,598 r_s, vitesse angulaire à 3 r_s.

**SI** : GM☉ nominal (UAI 2015, B3) et constantes CODATA 2022, déjà dans `src/core/physics/constants.ts`. GM/c² vaut 1 476,6 m par masse solaire.

### Géométrie

| Point | Convention |
| --- | --- |
| Signature | (−, +, +, +), comme Bardeen, Press et Teukolsky 1972 |
| Coordonnées | Boyer-Lindquist (t, r, θ, φ). Kerr-Schild cartésiennes pour la référence indépendante |
| Fonctions | Σ = r² + a²cos²θ ; Δ = r² − 2r + a² ; A = (r² + a²)² − a²Δ sin²θ |
| Énergie, moment cinétique | E = −p_t, L = p_φ ; λ = L/E ; η = Q/E² |
| Temps de Mino | dτ = E dλ_affine / Σ : le long d'un rayon, dr/dτ = Σ dr/dλ_affine / E |

### Axes et sens de rotation

- **Le disque tourne toujours autour de +y**, dans le sens de l'azimut croissant de la caméra. C'est déjà le cas aujourd'hui.
- **Le signe du spin est celui du trou noir par rapport au disque.** a > 0 : même sens (prograde). a < 0 : sens contraire (rétrograde). Le disque ne change donc jamais de sens à l'écran.
- **Scène vers Boyer-Lindquist** : X = z, Y = x, Z = y. C'est une permutation circulaire, donc l'orientation est conservée, et φ est exactement l'azimut de la caméra.
- Un trou noir de spin −a est l'image dans un miroir d'un trou noir de spin +a. Contrôlé : même résultat au bit près.

### Observateur

| Point | Convention |
| --- | --- |
| Position | (r, θ, φ) de Boyer-Lindquist |
| Distance affichée | r, **une coordonnée et non une distance mesurée à la règle** |
| Inclinaison | θ, angle depuis l'axe de rotation : 0° à la verticale, 90° dans le plan. L'interface affiche déjà la hauteur au-dessus du plan, 90° − θ |
| État de mouvement | **Immobile par rapport aux étoiles lointaines** (statique), tant que r dépasse la limite statique |
| Repère local | Tétrade orthonormée de l'observateur sans moment cinétique (ZAMO), puis poussée de Lorentz vers l'observateur voulu |

La forme r = constante n'est plus une sphère quand a ≠ 0 : c'est un ellipsoïde aplati. Près de l'axe, à r égal, on est plus près du centre que dans le plan, dans l'image cartésienne de Kerr-Schild.

**Distance propre et distance coordonnée.** Dans le plan équatorial, entre deux rayons voisins : dℓ = r dr/√Δ. Elle dépasse toujours dr hors de l'horizon. Aucune distance propre n'est affichée aujourd'hui, et il ne faudra pas appeler « distance » autre chose que r sans le dire.

### Temps de simulation

Le temps de la scène est le **temps coordonné** t, celui d'une horloge très lointaine. Tout le disque est montré au même t : le retard de la lumière reste ignoré, comme aujourd'hui. La période d'une orbite est 2π/Ω, avec Ω = 1/(r^(3/2) + a).

### Ce que mesure l'observateur

| Quantité | Coordonnée ou mesurée |
| --- | --- |
| r, θ, φ, t, Ω | Coordonnées |
| Direction d'un rayon, taille de l'ombre, fréquence reçue, rythme de son horloge | Mesurées dans son repère local |
| Température du gaz | Mesurée dans le repère du gaz |
| λ, η | Constantes du photon, valables partout |

---

## Partie 4. Méthodes de calcul

> Six approches comparées, dont cinq programmées. *Mesuré* : obtenu ici, script et résultat dans `research/kerr`. *Estimé* : déduit, non mesuré. *Publié* : lu dans une source.

### Recommandation

**Intégrer les équations séparées en temps de Mino, sous la forme sans pôle décrite dans PHYSICS.md, par Runge-Kutta d'ordre 4 à pas d'angle constant. Garder l'Hamiltonien de Kerr-Schild et les solutions elliptiques comme références indépendantes, sur le processeur.**

Raisons, dans l'ordre :

1. **Aucun rayon mal classé** sur 60 480, en simple précision, dans un vrai shader, de −0,998 à 0,998 et de 0° à 89°.
2. **Erreur sous le pixel** : au pas 0,1, 99 % des rayons sortent à moins de 9 × 10⁻⁵ rad de la référence. Un pixel en 1080p vaut 6,5 × 10⁻⁴ rad.
3. **Deux fois moins de pas** que Kerr-Schild pour une erreur vingt fois plus petite au centile 99.
4. **Aucun cas particulier** : ni pôle, ni signe à inverser, ni champ lointain.
5. **À spin nul**, elle redonne Schwarzschild exactement : un seul moteur peut servir aux deux.

Sa faiblesse : la forme sans pôle est une dérivation propre à ce travail. **Elle est démontrée par calcul formel et contrôlée par deux autres méthodes, mais n'a aucune relecture humaine.**

### Précision

10 080 rayons : 7 spins × 6 inclinaisons, caméra à 23 r_s. Référence : temps de Mino en double précision, pas 0,005.

#### Les trois références se valident entre elles

| Comparaison, double précision | Médiane | Centile 99 | Maximum | Rayons classés autrement |
| --- | --- | --- | --- | --- |
| Mino et Kerr-Schild : direction de sortie (rad) | 1,7 × 10⁻¹¹ | 2,1 × 10⁻⁹ | 7,8 × 10⁻² | 0 |
| Mino et Kerr-Schild : premier passage dans le plan (relatif) | 1,2 × 10⁻¹² | 2,0 × 10⁻¹⁰ | 1,3 × 10⁻⁸ | 0 |
| Mino et formules elliptiques : passages (relatif) | 1,6 × 10⁻¹² | 2,0 × 10⁻¹⁰ | 3,9 × 10⁻⁹ | 49 listes différentes |

- **Le maximum de 7,8 × 10⁻² rad** vient d'un rayon presque critique : il tourne longtemps près de l'orbite de la lumière, et toute erreur y grandit de façon exponentielle. Aucune méthode n'y échappe.
- **Les 49 listes différentes** ont été examinées sur un second tirage de 6 000 rayons (12 cas) : un passage très loin du disque, au-delà de 400 GM/c², que l'intégrateur ne note pas à son dernier pas ; ou un passage à moins de 1 % de l'horizon. **Aucun ne touche le disque.**

#### Les candidates en simple précision

| Méthode | Pas par rayon, médiane | Direction de sortie : médiane | Centile 95 | Centile 99 | Mal classés sur 10 080 |
| --- | --- | --- | --- | --- | --- |
| **Mino sans pôle, pas 0,2** | 17 | 7,2 × 10⁻⁵ | 2,1 × 10⁻⁴ | 2,3 × 10⁻⁴ | **0** |
| **Mino sans pôle, pas 0,1** | 33 | 1,3 × 10⁻⁵ | 3,5 × 10⁻⁵ | 3,9 × 10⁻⁵ | **0** |
| **Mino sans pôle, pas 0,05** | 66 | 2,8 × 10⁻⁶ | 7,3 × 10⁻⁶ | 8,5 × 10⁻⁶ | **0** |
| Kerr-Schild, pas 0,2 r | 36 | 3,3 × 10⁻⁵ | 1,3 × 10⁻³ | 1,2 × 10⁻² | 24 |
| Kerr-Schild, pas 0,1 r | 71 | 2,3 × 10⁻⁶ | 8,4 × 10⁻⁵ | 7,7 × 10⁻⁴ | 3 |
| Kerr-Schild, pas 0,05 r | 140 | 2,6 × 10⁻⁷ | 5,7 × 10⁻⁶ | 5,5 × 10⁻⁵ | 3 |
| Hamilton, Boyer-Lindquist, pas 0,1 r | 71 | 5,6 × 10⁻⁵ | 1,7 | 2,0 | 228 |
| Hamilton, Boyer-Lindquist, pas 0,025 r | 280 | 9,8 × 10⁻⁶ | 1,4 | 1,9 | 76 |
| Géodésique directe, Boyer-Lindquist, pas 0,1 r | 69 | 3,7 × 10⁻⁵ | 0,99 | 1,8 | 417 |
| Géodésique directe, Boyer-Lindquist, pas 0,025 r | 270 | 1,4 × 10⁻⁶ | 0,58 | 1,6 | 387 |

*[Figure jointe à part : Précision et convergence, `accuracy.png`]*

**Pourquoi Boyer-Lindquist échoue ici.** Deux causes, vérifiées à part :

- **L'axe.** Avec une caméra à la verticale ou à 1°, plus de 96 % des directions de sortie sont fausses. À partir de 30°, il en reste 8 à 10 %.
- **Des pas trop longs près de l'horizon**, où p_r diverge. À spin 0,9, 146 rayons sur 2 400 sont mal classés au pas 0,1 r, aucun au pas 0,02 r.

**La double précision ne change rien** : ce n'est pas la carte graphique, ce sont les coordonnées. Un pas adaptatif et un traitement de l'axe y remédient, comme dans GRay (Chan et al. 2013), qui décrit la même difficulté au pôle. C'est du code et des branchements en plus, pour rejoindre ce que les autres font d'emblée.

**Limite de cette comparaison** : les passages dans le plan sont localisés par une corde en Boyer-Lindquist, par une cubique en Mino et par dichotomie en Kerr-Schild. Les colonnes ci-dessus portent sur la sortie, pas sur ces passages.

#### Dans un vrai shader

WebGL 2, GLSL ES 3.00, 60 480 pixels, relus et comparés à la double précision. Simple précision IEEE, rendu logiciel (SwiftShader).

| Pas | Sortie : médiane | Centile 99 | Maximum | Passage dans le plan, centile 99 | Mal classés |
| --- | --- | --- | --- | --- | --- |
| 0,2 | 2,3 × 10⁻⁵ | 2,2 × 10⁻⁴ | 2,6 × 10⁻³ | 9,2 × 10⁻⁵ | 0 |
| 0,1 | 7,9 × 10⁻⁶ | 9,1 × 10⁻⁵ | 9,9 × 10⁻⁴ | 5,7 × 10⁻⁶ | 0 |
| 0,05 | 6,1 × 10⁻⁶ | 8,7 × 10⁻⁵ | 9,5 × 10⁻⁴ | 2,8 × 10⁻⁶ | 0 |

Sous 0,1, la simple précision devient la limite : raffiner ne sert plus à rien. **Une vraie carte peut arrondir un peu autrement** les divisions et les racines : à refaire sur la vôtre.

#### Convergence

Double précision, spin 0,9. L'erreur est divisée par 16 quand le pas est divisé par deux : ordre mesuré 3,97 à 4,04, pour 4 attendu.

Dérive des invariants au pas 0,1, simple précision : condition nulle 9 × 10⁻⁵, longueur de n 9 × 10⁻⁷, moment cinétique 7 × 10⁻⁶.

### Coût

Opérations d'une évaluation du second membre, comptées par programme (`candidates.py`), et d'un pas complet d'ordre 4 :

| Méthode | Additions | Produits | Divisions | Racines | Trigonométrie | Par pas | Pas moyens, vue d'ouverture |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Shader actuel (Schwarzschild) | 2 | 8 | 1 | 1 | 0 | 120 | 32 (Haute) |
| **Mino sans pôle** | 12 | 24 | 1 | 0 | 0 | 256 | 33 au pas 0,1 ; 17 au pas 0,2 |
| Hamilton, Boyer-Lindquist | 13 | 36 | 4 | 0 | 2 | | |
| Géodésique directe, Boyer-Lindquist | 28 | 96 | 3 | 0 | 2 | | |
| Hamilton, Kerr-Schild | 30 | 78 | 11 | 2 | 0 | 556 | |

Le trajet de Kerr demande donc environ **deux fois les opérations** du trajet actuel, à pas égaux. Le compte n'est pas une durée : voir PERFORMANCE.md.

### Tables et méthodes hybrides

| Table | Taille | Verdict |
| --- | --- | --- |
| Direction de sortie complète (spin, distance, inclinaison, deux angles), 16 × 32 × 32 × 128 × 128 | 2,1 Go (*calculé*) | Impossible |
| Quantités radiales seules (spin, λ, η), 32 × 256 × 256 | 17 Mo (*calculé*) | Possible, mais singulière au bord de l'ombre : là où l'on regarde |
| Carte de la vue, à demi-définition, refaite quand la caméra bouge | 4 Mo (*calculé*) | Voir ci-dessous |
| Profil de température du disque, une ligne | 4 ko | **Retenue** : évite trois logarithmes par passage |

**Calculer à demi-définition et interpoler** (*mesuré*) :

| Vue | Une ligne sur deux : pixels décalés de plus d'un pixel | Sur quatre |
| --- | --- | --- |
| 23 r_s, spins 0 à 0,998 | 7 % | 13 % |
| 8 r_s, spin 0,9 | 31 % | 49 % |

L'erreur se concentre au bord de l'ombre et dans l'anneau. Une version hybride calculerait ces zones en entier et interpolerait le reste. **Non retenue au départ** : le gain n'est utile que si la mesure sur de vraies cartes le demande.

### Solutions elliptiques

Programmées d'après Gralla et Lupsasca 2020 (19, 38, 95, B35 à B59), sans l'azimut.

- **Précises même en simple précision** : passages dans le plan à 8 × 10⁻⁶ près au centile 99.
- **Pas de pas** : un passage se calcule directement. Dexter et Agol 2009 ont mesuré un facteur d'environ 100 sur processeur face à l'intégration, pour ce cas précis ; et environ 3 quand il faut des points tout au long du trajet (*publié*).
- **Mais** : quatre intégrales de première espèce et une complète par rayon, puis une fonction de Jacobi par passage, trois familles de racines à distinguer, et l'azimut demande en plus des intégrales de troisième espèce, non programmées ici. La texture du disque et le ciel ont besoin de l'azimut.
- Sur carte graphique, Chan et al. 2013 trouvent l'intégration directe plus de 1 000 fois plus rapide que Geokerr, qui tourne sur un cœur de processeur (*publié*). La comparaison mêle matériel et méthode.

**Verdict** : excellente référence, et piste sérieuse pour une qualité « Ultra » du seul anneau de photons. Trop complexe pour une première version.

### Matrice

Notes de 1 (faible) à 5 (fort), jugement argumenté par les mesures ci-dessus.

| Critère | Géodésique directe, BL | Hamilton, Kerr-Schild | **Mino, sans pôle** | Elliptique | Tables, hybride | Ombre déplacée |
| --- | --- | --- | --- | --- | --- | --- |
| Fidélité | 5 | 5 | **5** | 5 | 3 | 1 |
| Coût par pixel | 2 | 2 | **4** | Non mesuré | 4 à 5 | 5 |
| Stabilité numérique | 2 | 4 | **5** | 4 | 3 | 5 |
| Près de l'horizon | 2 | 5 | **4** : r_ph suffit | 4 | 3 | 1 |
| Points de retournement | 5 | 5 | **5** | 3 : cas à distinguer | Sans objet | Sans objet |
| Rayons presque critiques | 3 | 3 | **4** | 5 | 1 | 1 |
| WebGL 2, simple précision | 2 | 4 | **5** | 4 | 4 | 5 |
| Mémoire | 5 | 5 | **5** | 5 | 2 à 4 | 5 |
| Mobile (*estimé*) | 2 | 2 | **3** | 2 | 4 | 5 |
| Simplicité | 3 | 3 | **4** | 1 | 2 | 5 |
| Validation indépendante | 4 | 4 | **4** : trois références, pas de relecture | 5 | 3 | Sans objet |
| Extensions (retard, chute libre) | 5 | 5 : régulier à travers l'horizon | **3** : s'arrête à l'horizon | 3 | 1 | 1 |

**Où cette recommandation cesserait d'être bonne** : une chute libre *à travers* l'horizon demanderait Kerr-Schild. Un autre espace-temps que Kerr, non séparable, aussi.

### Refaire ces calculs

Voir `research/kerr/README.md`. Tout se relance en moins de dix minutes sur quatre cœurs.

---

## Partie 5. Architecture cible

> Proposition. Rien n'est déplacé ni créé dans `src` pendant la phase A.

### Principe

**Ajouter à côté, ne rien reconstruire.** L'architecture actuelle s'y prête : un module n'est connu que par son `ModuleBundle`, la physique est séparée du rendu, et le shader a déjà un double testable.

```mermaid
flowchart LR
  P[Réglages physiques<br/>masse, spin, luminosité, bord] --> U[units.ts<br/>r_s, GM/c², SI]
  U --> S{Espace-temps}
  S -->|spin 0| SCH[schwarzschild.ts<br/>inchangé]
  S -->|spin ≠ 0| K[kerr.ts]
  O[observer.ts<br/>statique, ZAMO] --> R
  K --> O
  K --> R[rays/mino.ts<br/>double du shader]
  K --> ORB[orbits.ts] --> D[disk/pageThorne.ts]
  D --> L[Table du profil]
  R -. même équation .- G[kerr.frag.glsl]
  L --> G
  SCH --> G0[blackhole.frag.glsl<br/>inchangé]
  G --> PP[Halo, tons, grain<br/>inchangés]
  G0 --> PP
  R --> A[Annotations, mesures]
  ORB --> A
  REF[research/kerr<br/>Kerr-Schild, elliptique] -. valeurs de référence .-> R
```

### Arborescence

```
src/modules/singularity/
  physics/
    units.ts               nouveau : LengthM, LengthRs et leurs passages, seul endroit
    schwarzschild.ts       inchangé
    geodesic.ts            inchangé, double du shader actuel
    disk.ts                inchangé jusqu'à la phase C
    kerr/
      metric.ts            Σ, Δ, A, ω, horizon, limite statique
      orbits.ts            E, L, Ω, dernière orbite stable, orbite de la lumière
      observer.ts          tétrades, poussée de Lorentz, refus d'un observateur impossible
      mino.ts              double testable de kerr.frag.glsl
      shadow.ts            bord exact de l'ombre, pour les repères et les tests
    disk/pageThorne.ts     phase C : profil, rendement, table
  KerrMaterial.ts          phase D, chargé seulement si le spin n'est pas nul
src/shaders/
  blackhole.frag.glsl      inchangé : référence et repli
  kerr.frag.glsl           phase D
tests/unit/
  kerr.test.ts, kerr-rays.test.ts, kerr-disk.test.ts
  fixtures/kerr.json       valeurs produites par research/kerr, jamais par src
research/                  hors de l'application, hors du build
```

**Pourquoi dans le module et non dans `core`.** Un seul module s'en sert. `core/physics` garde ce qui est commun : constantes, corps noir. Si un second objet compact arrive (étoile à neutrons), `physics/kerr` montera dans `core` d'un bloc : il n'importe rien du module.

### Interfaces

```ts
interface Spacetime {
  readonly spin: number;
  horizon(): LengthM;
  staticLimit(cosTheta: number): LengthM;
  lastStableOrbit(): LengthM;
  photonOrbits(): readonly [prograde: LengthM, retrograde: LengthM];
}
/** Lève une erreur si l'observateur ne peut pas exister : jamais de valeur silencieuse. */
interface Observer {
  readonly kind: 'static' | 'zeroAngularMomentum';
  photon(direction: Vec3): Photon; // λ, η, énergie locale, dérivées initiales
}
interface DiskModel {
  readonly innerEdge: LengthM;
  readonly efficiency: number;
  temperature(r: LengthM): number; // rapportée au maximum
  readonly peak: { radius: LengthM; temperature: number };
  readonly evidence: 'theoretical' | 'approximation'; // tronqué ou non
}
```

Schwarzschild et Kerr répondent aux mêmes questions. L'interface graphique, l'Atlas et les mesures ne savent pas lequel répond.

### Comparer le processeur et la carte graphique

Aujourd'hui, le double TypeScript est testé, mais **le shader ne l'est que par la taille de l'ombre**. Le prototype montre mieux : un shader de diagnostic écrit la direction de sortie et le rayon de passage dans une texture flottante, relue et comparée rayon par rayon. À reprendre en phase D, comme scénario de bout en bout.

### Duplication

La texture du disque, l'opacité et la grille du ciel sont communes aux deux shaders. GLSL n'a pas d'inclusion ici. Deux voies :

| Voie | Pour | Contre |
| --- | --- | --- |
| **A. Fragments assemblés** (`disk.glsl`, `sky.glsl`) importés par les deux | Une seule vérité | Touche au shader de production |
| B. Deux fichiers complets | Aucun risque pour l'existant | 150 lignes en double |

**Proposition** : A, en phase D, à une condition vérifiable. `research/reference/capture.mjs --check` redessine 19 vues : elles doivent rester **identiques au bit près**.

### Effets sur le reste

| Partie | Effet |
| --- | --- |
| Chargement | Un shader de plus, environ 10 ko de texte, demandé au premier spin non nul |
| Mémoire graphique | Une table de 512 × 1 |
| Réglages conservés | Aucun : les paramètres du module ne sont pas persistés. Pas de migration |
| Annotations | L'approximation de Beloborodov ne vaut pas pour Kerr. Il faut chercher le rayon qui touche le point, avec `mino.ts`, quelques fois par seconde. Coût faible, *non mesuré* |
| Repères | La dernière orbite stable, aujourd'hui fixe à 3 r_s, suit le spin : repère de zoom, cercle, étiquettes, texte |
| Mesures à l'écran | « Taille de l'ombre » : largeur et hauteur différentes. Horloge : √(1 − 2r/Σ), qui dépend de l'inclinaison |
| Caméra | Rien. Distance minimale 2 r_s, toujours hors de l'ergosphère |
| Contemplation | Rien. Les vues restent valables, l'ombre décentrée de 1 r_s au plus |
| Open Knowledge | Trois fiches de modèle : lumière en rotation, disque relativiste, observateurs. Une dizaine de sources |
| Son | Rien |

### Retour en arrière

1. **Spin nul par défaut** : le shader actuel dessine, inchangé, tant que l'on ne touche pas au curseur.
2. **Compilation refusée** : retour au shader actuel, spin remis à zéro, une phrase à l'écran.
3. **Une constante** pour masquer le curseur sans retirer le code.
4. **Retrait complet** : supprimer `physics/kerr`, `KerrMaterial.ts` et `kerr.frag.glsl`. Rien d'autre n'en dépend.

---

## Partie 6. Protocole de validation

Trois familles, séparées dans les fichiers comme dans les rapports :

- **Physique** : le modèle est-il celui des articles ?
- **Numérique** : le calcul est-il assez précis ?
- **Graphique** : l'image a-t-elle changé sans raison ?

**Règle** : une fonction n'est jamais validée par une seconde copie de sa propre formule. La référence vient d'une autre méthode, d'une valeur publiée ou d'une loi de conservation. Les valeurs de référence sont produites par `research/kerr` et figées dans un fichier.

### Paramètres

Spins −0,998 ; −0,9 ; −0,5 ; 0 ; 0,5 ; 0,9 ; 0,998. Inclinaisons 0°, 30°, 60°, 75°, 85°, 89°. **Les 42 combinaisons ont été calculées en phase A, sans valeur invalide ni rayon mal classé : la plage est confirmée**, pour la caméra à 23 r_s. À étendre à 2, 8 et 60 r_s en phase B.

### Physique

| Test | Référence indépendante | Tolérance, et pourquoi | Obtenu en phase A |
| --- | --- | --- | --- |
| Horizon, orbites aux spins 0, 1 et −1 | Valeurs imprimées par BPT : 2, 1 ; 3, 1, 4 ; 6, 1, 9 | 10⁻¹² : formules fermées | Exact |
| Dernière orbite stable | Minimum de E(r), cherché numériquement | 10⁻⁹ | 4 × 10⁻¹¹ |
| Orbites circulaires | u·u = −1 | 10⁻¹² | 1,3 × 10⁻¹⁵ |
| Prograde et rétrograde | Symétrie de miroir : spin −a, image retournée | Identité | Identique |
| Haut et bas, vus du plan | Symétrie | 10⁻¹² | 8 × 10⁻¹⁶ |
| Retour à Schwarzschild, spin 0 | Déviation exacte par quadrature | 10⁻⁶ rad | 6 × 10⁻⁸ |
| Continuité, spin 10⁻⁶ contre 0 | L'un par l'autre | 10⁻⁴ : rayons critiques | 4 × 10⁻⁵ au pire, 1 × 10⁻⁷ en médiane |
| Décalage de fréquence, spin 0 | Les deux facteurs du shader actuel | 10⁻¹² | 7 × 10⁻¹⁶ |
| **Bord de l'ombre**, taille et forme | Orbites sphériques, Perlick et Tsupko 58. Bord trouvé par dichotomie sur les rayons | 10⁻³ GM/c², un trentième de pixel en 1080p à 23 r_s | 2,9 × 10⁻⁴ sur 216 directions |
| Observateur statique | Même énergie dans toutes les directions | 10⁻¹² | 1,8 × 10⁻¹⁵ |
| Observateur impossible | Refus, dans l'ergosphère | Erreur levée | 2 sur 2 |
| Flux du disque | Intégrale numérique ; Luminet 1979 ; Thorne 1974 | 10⁻⁸ ; 3 et 4 chiffres publiés | 3 × 10⁻¹¹ ; égal ; 0,004983 contre 0,00498 |
| Rendement | Énergie totale rayonnée = 1 − E(r_in) | 10⁻⁶ | Accord à 6 décimales |
| Rendement, lumière avalée déduite | Thorne 1974, tableau 1 | 10⁻³ : trois chiffres publiés | 0,0570 et 0,3017 contre 0,0570 et 0,302 |

### Numérique

| Test | Critère, et pourquoi | Obtenu en phase A |
| --- | --- | --- |
| Équations du trajet | Identiques à celles de BPT par calcul formel | 3 identités sur 3 |
| Convergence | Ordre 4 ± 0,2 | 3,97 à 4,04 |
| Condition nulle, moment cinétique, longueur de n | Moins de 10⁻³ en simple précision au pas 0,1 : dix fois l'attendu | 9 × 10⁻⁵ ; 7 × 10⁻⁶ ; 9 × 10⁻⁷ |
| Shader contre double précision | Sortie : centile 99 sous un demi-pixel en 1080p, soit 3,3 × 10⁻⁴ rad | 9 × 10⁻⁵ au pas 0,1 |
| Capturés et échappés | Zéro erreur à plus de 10⁻³ du bord de l'ombre | 0 sur 60 480, partout |
| Points de retournement | Aucun saut du passage dans le plan entre deux pas de grille | Couvert par la comparaison elliptique |
| Valeurs invalides | Aucune, spins extrêmes et caméra sur l'axe compris | Aucune |
| Trois références d'accord | Mino, Kerr-Schild, elliptique : 10⁻⁸ au centile 99 | 2 × 10⁻⁹ |
| Passages d'unités | Valeurs connues dans les deux unités | Phase B |

**Près du bord de l'ombre, une tolérance fixe n'a pas de sens** : l'erreur y grandit de façon exponentielle avec le nombre de tours. On y contrôle la position du bord, pas chaque rayon.

### Graphique

- `research/reference` : 19 vues du shader actuel, en flottants, avant halo et grain. Chaque vue est accompagnée de tous ses paramètres : caméra, orientation, champ, définition, qualité, réglages physiques et artistiques, temps de simulation, effets relativistes. Le bruit n'a pas de graine : il est entièrement fixé par son shader.
- `node research/reference/capture.mjs --check` redessine et compare. **Refait deux fois de suite : 19 sur 19 identiques au bit près.** Ailleurs, comparer les images réduites, avec une tolérance de 2 × 10⁻³.
- En phase D : même jeu pour Kerr à spin nul face à Schwarzschild, avec des seuils fixés après examen, puisque le profil du disque aura changé.
- Le ciel étoilé, le halo et l'interface restent contrôlés par les 49 scénarios.

### Ce que ces tests ne diront pas

- Qu'un vrai disque suit ce modèle.
- Que la dérivation sans pôle est bien *présentée*. **Relecture par un physicien demandée.**
- Que l'image est belle : le fondateur en juge.

---

## Partie 7. Performances : étude et protocole

> **Aucune mesure sur une vraie carte graphique.** Les durées ci-dessous viennent d'un rendu logiciel. Elles comparent des méthodes entre elles, sur un processeur. Elles ne prédisent pas une carte.

### Ce qui a été mesuré

Processeur Intel Xeon à 2,3 GHz, 4 cœurs, SwiftShader, 320 × 180, médiane, `research/kerr/gpu/try-bench.mjs`.

| Méthode | De face, 23 r_s | De près, 8 r_s |
| --- | --- | --- |
| Actuel, lumière seule, sans disque | 13 ms | 20 ms |
| Kerr sans pôle, lumière seule, pas 0,1, spin 0,9 | 11 ms | 19 ms |
| Actuel, sans l’anneau affiné | 99 ms | 195 ms |
| Actuel, complet, qualité Haute | 108 ms | 246 ms |
| Kerr sans pôle, pas 0,2, spin 0,9 | 20 ms | 29 ms |
| Kerr sans pôle, pas 0,1, spin 0,9 | 30 ms | 34 ms |
| Kerr sans pôle, pas 0,05, spin 0,9 | 40 ms | 41 ms |
| Kerr sans pôle, pas 0,1, spin 0,998 | 29 ms | 42 ms |
| Kerr-Schild, pas 0,11, spin 0,9 | 110 ms | 239 ms |

**Deux enseignements, à confirmer sur une vraie carte.**

1. **À lumière seule, Kerr coûte autant que Schwarzschild.** Deux fois plus d'opérations par pas, mais ni racine carrée ni champ lointain.
2. **C'est le disque qui coûte cher aujourd'hui, pas la relativité.** Le shader actuel consulte la matière à chaque pas. Le prototype la traverse une seule fois, à l'endroit exact du passage. **L'essentiel du gain vient de là, et profiterait aussi au moteur actuel.**

La variante Kerr-Schild consulte le disque à chaque pas, comme le shader actuel : sa durée ne se compare pas à celle des autres prototypes.

**Ce que le prototype ne fait pas** : les sept rayons de plus près de l'anneau de photons, l'épaisseur du disque vue exactement par la tranche, le ciel étoilé. Son avantage est donc surestimé.

### La page de mesure

`research/kerr/gpu/bench.html` : un fichier, sans installation ni réseau. Il mesure neuf variantes, deux vues, en 1920 × 1080 et 3440 × 1440, et rend un résultat à copier.

**À faire sur la RTX 4070 Ti Super**, puis si possible sur une carte intégrée et un téléphone :

1. Fermer les autres applications, brancher l'alimentation.
2. Ouvrir le fichier dans Chrome ou Edge. Vérifier que la ligne « Carte » nomme bien la carte graphique.
3. Lancer, laisser l'onglet au premier plan, copier le résultat.
4. Recommencer une fois : deux résultats proches valent mieux qu'un.

Décision attendue de cette mesure :

| Résultat, Kerr au pas 0,1, 3440 × 1440, de près | Suite |
| --- | --- |
| Moins de 8 ms | Qualité Ultra par défaut possible |
| 8 à 16 ms | Conforme à l'objectif de 60 images par seconde |
| Plus de 16 ms | Demi-définition hors de l'anneau, à étudier avant la phase D |

### Points étudiés

| Sujet | Constat |
| --- | --- |
| Itérations par rayon | 33 en moyenne au pas 0,1, 160 au plus. Les plus longs sont au bord de l'ombre |
| Précision | La simple précision suffit jusqu'à 0,998. `highp` obligatoire : `mediump` ne tient pas |
| Fonctions coûteuses | Une division par évaluation. Sinus et cosinus une fois par passage dans le disque et une fois à la sortie |
| Branchements divergents | Les pixels voisins ont presque le même nombre de pas, sauf au bord de l'ombre. Sortie anticipée sous l'orbite de la lumière |
| Tables | Une ligne pour le profil du disque |
| Transferts | Une table de 512 valeurs, au changement de spin seulement |
| Calcul adaptatif | Le pas est déjà constant en angle : c'est la bonne échelle. Suréchantillonner près du bord de l'ombre, dont la courbe exacte est connue |
| Mise en cache | Caméra immobile : les trajets ne changent pas, seul le disque tourne. Garder la carte des passages réduirait le coût d'une vue fixe. Extension |
| Compilation | 6 à 9 ms en rendu logiciel. **Windows passe par Direct3D, qui déroule les boucles : à surveiller**, la page l'affiche |
| Mémoire | Inchangée, à une table près |
| Cartes intégrées | *Non mesuré.* Pas 0,2 et définition réduite : 17 pas par rayon, erreur sous le demi-pixel en 1080p |

### Qualités proposées

| | Basse | Moyenne | Haute | Ultra |
| --- | --- | --- | --- | --- |
| Pas, en radians | 0,2 | 0,15 | 0,1 | 0,07 |
| Erreur de direction, centile 99 | 2,2 × 10⁻⁴ | *entre les deux* | 9 × 10⁻⁵ | *simple précision* |
| Rayons de plus près de l'anneau | 0 | 4 | 7 | 7 |

**Cohérence scientifique.** La qualité ne change que le pas, la définition et le lissage. Jamais le spin, le profil du disque, les décalages ni les valeurs affichées, qui viennent toutes du processeur en double précision. Un test le vérifiera : mêmes mesures à l'écran dans les quatre qualités.

**Une version allégée sans relativité n'est pas proposée.** Une ombre simplement déplacée se trompe de 11 % à spin 0,9 : ce serait changer le sens de l'image sans le dire.

### Écrans ultra-larges

3440 × 1440 représente 2,4 fois les pixels du 1080p. Le mode automatique ajuste déjà la définition entre 0,4 et 1.

---

## Partie 8. Découpage de SINGULARITY II

> Proposition. La phase B ne commence qu'après la revue de ChatGPT et la validation explicite du fondateur. Toute modification de la feuille de route générale reste au fondateur.

```mermaid
flowchart LR
  A[A. FOUNDATIONS<br/>faite, à valider] --> B[B. KERR<br/>physique et tests]
  B --> C[C. ACCRETION<br/>E-17]
  B --> D[D. VISUALIZATION<br/>shader]
  C --> D --> E[E. DISCOVERY<br/>interface, Atlas]
```

### B. KERR

| | |
| --- | --- |
| **Livrables** | `physics/units.ts`, `physics/kerr/` (métrique, orbites, observateurs, trajets, ombre), valeurs de référence figées, fiches de modèle et sources au registre |
| **Dépend de** | Validation des conventions et de la méthode |
| **Risques** | Facteur deux entre unités ; dérivation sans pôle non relue |
| **Acceptation** | Tous les tests « Physique » et « Numérique » de VALIDATION.md, à 2, 8, 23 et 60 r_s. Aucune image modifiée |
| **Visible par le visiteur** | Rien |

### C. ACCRETION

| | |
| --- | --- |
| **Livrables** | Profil de Page et Thorne, rendement selon le bord et le spin, table pour le shader, température affichée, formule et textes, comparaisons avant et après |
| **Dépend de** | B |
| **Risques** | L'image actuelle change même à spin nul : liseré interne plus sombre, disque externe plus clair |
| **Acceptation** | Tests du disque ; les huit comparaisons de DISK_PROFILE.md **validées par le fondateur**. E-17 se ferme ici, pas avant |
| **Visible** | Oui, à spin nul |

### D. VISUALIZATION

| | |
| --- | --- |
| **Livrables** | `kerr.frag.glsl`, disque traversé au point exact, bord de l'ombre lissé, repli, préréglages, comparaison du shader à la double précision |
| **Dépend de** | B, C, et **une mesure sur la RTX** |
| **Risques** | Compilation sous Direct3D ; cartes intégrées ; éclat du disque à spin élevé |
| **Acceptation** | Zéro rayon mal classé ; centile 99 sous un demi-pixel ; 19 vues de référence identiques au bit près pour le shader actuel ; 60 images par seconde sur la RTX en 3440 × 1440, mesurées |
| **Visible** | Derrière `#debug` seulement |

### E. DISCOVERY

| | |
| --- | --- |
| **Livrables** | Curseur, repères, comparaison, articles, trois niveaux, deux langues, Open Knowledge |
| **Dépend de** | D |
| **Risques** | Transformer AETHER en calculateur |
| **Acceptation** | 49 scénarios et les nouveaux ; accessibilité ; validation artistique du fondateur |

### Spécifications de l'expérience (phase E, rien n'est développé)

**Le curseur s'appelle « Rotation », pas « spin ».** De « contraire au disque » à « presque maximale », avec le nombre pour qui l'ouvre. À zéro, on est exactement dans l'AETHER d'aujourd'hui. **Pas de choix « Schwarzschild ou Kerr » pour un visiteur** : c'est la même famille, zéro en est un cas. Le nom des modèles vit au niveau Expert et dans l'onglet Modèle.

| Fonction | Forme proposée | Nature à annoncer |
| --- | --- | --- |
| Horizon | Cercle en pointillé, comme aujourd'hui | Lieu géométrique, invisible |
| Ergosphère | Contour en pointillé, plus large au milieu qu'aux pôles, jamais une surface lumineuse | Lieu géométrique, invisible |
| Dernière orbite stable | Le cercle actuel, qui suit la rotation | Lieu, repérable par le bord du disque |
| Entraînement | Une couronne de points au repos, vus d'en haut, que l'espace emporte | Schéma |
| Rendement | « Pour un kilo de matière qui tombe, l'énergie de… », avec les comparaisons existantes | Calculé |

**Comparer.** Trois niveaux de coût, du plus léger au plus lourd :

1. **Basculer** : une touche passe de la rotation choisie à zéro, caméra identique. Un seul rendu. *À faire en premier.*
2. **Deux images fixes** préparées à l'avance, pour les cartes modestes.
3. **Rideau** réglable, caméra commune : chaque moitié de l'écran n'est calculée que par un seul des deux shaders, donc un coût proche d'une image entière, et non de deux.

**Questions du niveau Découverte**, avec l'idée de la réponse, à écrire dans l'Atlas :

| Question | Idée |
| --- | --- |
| Que se passe-t-il quand un trou noir tourne ? | Il entraîne l'espace autour de lui. L'ombre se décale, le disque s'approche |
| Pourquoi l'espace-temps est-il entraîné ? | La rotation de la masse compte autant que la masse. Mesuré autour de la Terre, à toute petite échelle : *source à ouvrir* |
| Pourquoi la matière s'approche-t-elle davantage ? | Portée par l'espace qui tourne, elle garde une orbite stable plus bas |
| Qu'est-ce qu'une orbite stable ? | Une petite poussée ne la fait pas tomber |
| Pourquoi un côté du disque est-il plus lumineux ? | Il vient vers nous |
| Peut-on rester immobile près d'un trou noir en rotation ? | Au-delà d'une limite, non : aucun moteur n'y suffit |

**À ne pas dire** : que l'ergosphère se voit ; qu'un trou noir « aspire » ; que l'image montre un objet réel.

### Extensions : hors de la v0.3.0

| Extension | Difficulté | Proposition |
| --- | --- | --- |
| Étoiles ponctuelles, avec éclat amplifié | Moyenne : faisceaux de rayons, James et al. A.2 | 0.3.x, indépendante de Kerr |
| Retard de la lumière | Faible à moyenne : une variable de plus | 0.3.x |
| Aberration et décalage d'une caméra en mouvement | Moyenne : la mathématique est prête, l'expérience ne l'est pas | Version ultérieure |
| Chute libre jusqu'à l'horizon | Forte : autre observateur, Kerr-Schild | Version ultérieure |
| Étoiles à neutrons, pulsars | Forte : surface, atmosphère, magnétisme. **Un autre objet, pas une option de celui-ci** | Un module à part |

**Écart avec la feuille de route actuelle** : `docs/ROADMAP.md` place les cinq en 0.3.0. Les y laisser retarderait Kerr et le disque. **Décision du fondateur.** La feuille de route générale n'a pas été modifiée sur ce point.

### Recommandations pour la phase B

1. Faire relire la dérivation sans pôle par ChatGPT, puis par un physicien si possible.
2. Commencer par `units.ts` et ses tests, avant toute formule.
3. Figer les valeurs de `research/kerr` dans un fichier, et ne plus y toucher pour faire passer un test.
4. Ne rien montrer dans l'interface.
5. Mesurer sur la RTX sans attendre la phase D : le résultat peut changer les préréglages.

---

## Annexe A. Préparation du profil du disque (v0.2.3)


> **Orientation confirmée par le fondateur pour SINGULARITY II (v0.3.0) : profil thermique et rendement énergétique seront traités ensemble, sous réserve de validation scientifique et technique. Rien n'est implémenté.** Ce document prépare le travail et répond à l'écart E-17, qui reste ouvert jusqu'à la réalisation et à la validation de la correction.

Rayons en rayons de Schwarzschild, r_s = 2GM/c². Trou noir sans rotation. Chiffres recalculés le 22 décembre 2026.

#### Deux modèles

**Aujourd'hui, newtonien.** Shakura et Sunyaev 1973, équation 2.6. Énergie rayonnée par chaque face, dans le référentiel du gaz :

```
F = (3GMṀ / 8πr³) · [1 − √(r_in/r)]        T = (F/σ)^(1/4)
```

**Envisagé, relativiste.** Page et Thorne 1974, équations 11b, 12 et 15n. Avec x = √(rc²/GM) = √(2r/r_s) et x₀ = √6 à la dernière orbite stable :

```
F = (3Ṁc⁶ / 8πG²M²) · 1/(x⁵(x² − 3)) · { x − x₀ + (√3/2) ln[ (x + √3)(x₀ − √3) / ((x − √3)(x₀ + √3)) ] }
```

C'est l'équation 15n sans rotation. Le coefficient √3/2 a été contrôlé de trois façons : l'équation générale de Page et Thorne, l'intégrale de leur équation 12 refaite numériquement, et les valeurs publiées par Luminet 1979 (maximum vers r = 9,55 GM/c², soit 1,146 × 10⁻⁴). L'équation 15 de Luminet imprime √3/3, qui ne redonne pas ses propres valeurs.

Les deux articles ont été ouverts et lus. Détail dans SOURCES.md.

#### Conditions de validité

- Disque mince, stationnaire en moyenne, dans le plan de l'équateur ; gaz sur des orbites circulaires géodésiques.
- Débit de 1 à 30 % environ de la limite d'Eddington, comme aujourd'hui.
- Couple nul à la dernière orbite stable. Les auteurs signalent que des champs magnétiques intenses pourraient changer ce point, surtout tout près du bord.
- Lumière que le disque se renvoie négligée. Les auteurs eux-mêmes jugent cette hypothèse peu raisonnable.
- **Bord interne à 3 r_s.** Le réglage d'AETHER va jusqu'à 9 r_s. Changer la constante d'intégration donne une formule pour un disque tronqué, mais cette extension n'est pas dans l'article : à étiqueter comme approximation, ou à appuyer sur une autre source.

#### D'où viennent les 23 %

**Définition.** Rapport des températures maximales, T_max (newtonien) / T_max (relativiste).

**Conditions exactes.** Même masse, même débit d'accrétion Ṁ, bord interne à 3 r_s, couple nul au bord, température effective dans le référentiel du gaz, chaque maximum pris à son propre rayon.

| | Newtonien | Relativiste |
| --- | --- | --- |
| Rayon du maximum | 4,08 r_s | 4,78 r_s |
| Flux maximal, en 3Ṁc⁶/(8πG²M²) | 2,623 × 10⁻⁴ | 1,146 × 10⁻⁴ |

Rapport des flux : 2,289. Puissance un quart : **1,230**. La valeur newtonienne est donc 23 % plus haute ; la relativiste, 19 % plus basse. C'est le même écart.

**Ce chiffre change avec les conditions.**

| Comparaison | Rapport newtonien / relativiste |
| --- | --- |
| Même débit, bord à 3 r_s | 1,23 |
| Même débit, bord à 4, 5, 6 et 9 r_s | 1,08 ; 1,05 ; 1,03 ; 1,01 |
| Même puissance rayonnée, bord à 3 r_s | 1,12 |
| Au même rayon : 3,2 ; 4 ; 10 r_s | 1,72 ; 1,29 ; 1,09 |

Il ne faut donc pas écrire « 23 % » sans ses conditions.

#### Rendement, débit et profil : une incohérence à lever

Le débit est déduit de la luminosité demandée : Ṁ = λ L_Edd / (η c²), avec η fixé à 5,7 %.

1. **Le profil newtonien ne rayonne pas 5,7 %.** Intégré sur les deux faces, il donne r_s/(4 r_in), soit 8,3 % à 3 r_s : 46 % de puissance en trop.
2. **Le profil relativiste est cohérent.** Son énergie, comptée à l'infini, redonne exactement 1 − √(8/9) = 5,7 % à 3 r_s.
3. **Un η fixe est faux si l'on éloigne le bord.** Il devrait suivre η(r_in) = 1 − (1 − r_s/r_in)/√(1 − 3r_s/(2r_in)).

| Bord interne | η cohérent | Température affichée aujourd'hui, face au calcul relativiste à luminosité demandée égale |
| --- | --- | --- |
| 3 r_s | 5,72 % | +23 % |
| 4 r_s | 5,13 % | +6 % |
| 5 r_s | 4,38 % | −2 % |
| 6 r_s | 3,78 % | −7 % |
| 9 r_s | 2,63 % | −17 % |

L'erreur change donc de signe avec le réglage. **Orientation confirmée : changer ensemble le profil et le rendement.** Changer un seul des deux laisserait une incohérence. La luminosité ainsi définie compte toute l'énergie émise ; la part avalée par le trou noir reste négligée.

#### Conséquences sur l'image

Dans le shader, la température affichée est un réglage visuel, et l'éclat suit sa puissance quatrième. Le profil est ramené à 1 à son maximum. Remplacer le profil change donc la **répartition** de la lumière, pas la teinte générale. À température affichée égale, avant exposition et textures :

| Rayon | 3,2 r_s | 3,5 r_s | 4 r_s | 5 r_s | 6 r_s | 10 r_s | 15 r_s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Éclat relativiste / actuel | 0,26 | 0,54 | 0,84 | 1,15 | 1,32 | 1,60 | 1,74 |

On attend un liseré interne plus sombre et plus étroit en lumière, un maximum plus lointain et un disque externe plus clair. Le côté qui s'approche restera dominant. L'exposition et le halo devront peut-être être réglés de nouveau : **c'est l'identité visuelle, donc une décision du fondateur.** Coût de calcul : au moins un logarithme de plus par passage dans le disque, à mesurer.

Changeront aussi : la température maximale et la longueur d'onde affichées dans Expérimenter, la formule du disque, l'Atlas, l'onglet Modèle et la fiche du modèle.

#### Tests scientifiques nécessaires

1. Maximum à 9,55 GM/c² et flux de 1,146 × 10⁻⁴ (Luminet 1979). *Existe déjà.*
2. Accord entre la formule et l'intégrale de l'équation 12. *Existe déjà.*
3. Énergie totale à l'infini égale à η(r_in), pour plusieurs bords internes.
4. Retour au profil newtonien loin du trou noir : écart de température sous 1 % au-delà d'un rayon à déterminer.
5. Flux nul au bord interne, positif ensuite, sans valeur invalide en simple précision près du bord.
6. Accord entre le shader et son double TypeScript, sur toute la plage de réglages.
7. Accord entre la valeur affichée, la formule de l'Atlas et le profil dessiné.
8. Taille de l'ombre et trajets de la lumière inchangés.
9. Relecture par un spécialiste, avant toute présentation comme acquis.

#### Comparaisons à soumettre au fondateur

Mêmes réglages, même exposition, puis exposition ajustée si nécessaire, à qualité Ultra sur une vraie carte graphique :

| Vue | Bord interne |
| --- | --- |
| De face, 23 r_s | 3 et 6 r_s |
| De près, 8 r_s | 3 r_s |
| D'en haut, 30 r_s | 3 et 6 r_s |
| Presque par la tranche | 3 r_s |

Pour chaque vue : avant, après, et la différence amplifiée. Une série avec Doppler et décalage coupés isole l'effet du profil. L'écart E-17 se ferme quand les tests passent **et** que le fondateur a validé ces images.

---

## Annexe B. Résultats bruts

Comparaison des méthodes. Quatre nombres par colonne : médiane, centiles 95 et 99, maximum. `exit` : direction de sortie en radians ; `first` et `second` : écart relatif du premier et du deuxième passage dans le plan ; `steps` : pas par rayon.

```
rayons 10080 capturés 1696
mino vs schild         erreurs de classement    0  exit 1.7e-11 2.5e-10 2.1e-09 7.8e-02 first 1.2e-12 4.4e-11 2.0e-10 1.3e-08 second 8.6e-11 1.7e-09 5.0e-09 3.2e-06 steps 1.7e+03 2.5e+03 2.8e+03 4.0e+03
mino vs elliptic       erreurs de classement   49  first 1.6e-12 5.4e-11 2.0e-10 3.9e-09
elliptic f32           erreurs de classement   49  first 2.6e-07 4.6e-06 8.1e-06 8.8e-04 second 6.0e-07 9.3e-06 5.2e-05 1.3e-04
mino f32 h=0.4         erreurs de classement    0  exit 5.8e-04 1.7e-03 2.7e-03 1.3e+00 first 5.5e-05 7.1e-04 1.3e-03 2.8e-03 second 7.8e-04 3.2e-03 5.3e-03 1.1e-02 steps 9.0e+00 1.4e+01 1.8e+01 4.0e+01
mino f32 h=0.2         erreurs de classement    0  exit 7.2e-05 2.1e-04 2.3e-04 8.1e-02 first 3.8e-06 4.3e-05 8.0e-05 2.5e-04 second 5.1e-05 2.3e-04 4.0e-04 1.1e-03 steps 1.7e+01 2.7e+01 3.6e+01 8.0e+01
mino f32 h=0.1         erreurs de classement    0  exit 1.3e-05 3.5e-05 3.9e-05 6.2e-03 first 2.3e-07 2.8e-06 5.1e-06 1.1e-05 second 3.2e-06 1.5e-05 2.8e-05 9.5e-05 steps 3.3e+01 5.4e+01 7.2e+01 1.6e+02
mino f32 h=0.05        erreurs de classement    0  exit 2.8e-06 7.3e-06 8.5e-06 1.7e-02 first 9.4e-08 4.5e-07 8.2e-07 2.4e-06 second 4.9e-07 3.4e-06 8.3e-06 3.9e-05 steps 6.6e+01 1.1e+02 1.4e+02 3.2e+02
mino f64 h=0.1         erreurs de classement    0  exit 1.3e-05 3.5e-05 3.9e-05 4.8e-03 first 2.2e-07 2.7e-06 5.0e-06 1.1e-05 second 3.1e-06 1.5e-05 2.7e-05 7.4e-05 steps 3.3e+01 5.4e+01 7.2e+01 1.6e+02
hamilton f32 h=0.1     erreurs de classement  228  exit 5.6e-05 1.7e+00 2.0e+00 2.0e+00 first 1.4e-03 9.5e-02 1.0e+00 9.0e+01 second 1.5e-03 2.7e-01 7.6e-01 6.3e+01 steps 7.1e+01 1.0e+02 1.2e+02 1.6e+02
hamilton f32 h=0.05    erreurs de classement  155  exit 1.1e-05 1.4e+00 1.9e+00 2.0e+00 first 3.2e-04 8.2e-02 7.1e-01 7.7e+01 second 3.3e-04 1.1e-01 6.5e-01 3.8e+00 steps 1.4e+02 2.0e+02 2.3e+02 3.2e+02
hamilton f32 h=0.025   erreurs de classement   76  exit 9.8e-06 1.4e+00 1.9e+00 2.0e+00 first 8.2e-05 1.7e-01 1.9e+00 3.1e+01 second 9.1e-05 4.2e-02 6.5e-01 4.8e+01 steps 2.8e+02 4.0e+02 4.5e+02 6.5e+02
geodesic f32 h=0.1     erreurs de classement  417  exit 3.7e-05 9.9e-01 1.8e+00 2.0e+00 first 1.3e-03 6.3e-01 1.8e+00 2.6e+02 second 1.2e-03 2.1e-01 1.4e+00 2.7e+01 steps 6.9e+01 1.0e+02 1.2e+02 1.6e+02
geodesic f32 h=0.05    erreurs de classement  423  exit 2.6e-06 6.6e-01 1.7e+00 2.0e+00 first 3.2e-04 4.1e-01 8.2e-01 1.2e+02 second 3.0e-04 5.7e-02 1.2e+00 2.5e+02 steps 1.4e+02 2.0e+02 2.3e+02 3.4e+02
geodesic f32 h=0.025   erreurs de classement  387  exit 1.4e-06 5.8e-01 1.6e+00 2.0e+00 first 8.2e-05 4.2e-01 8.6e-01 1.1e+02 second 7.4e-05 5.9e-03 8.3e-01 3.0e+00 steps 2.7e+02 4.0e+02 4.6e+02 6.5e+02
schild f32 h=0.2       erreurs de classement   24  exit 3.3e-05 1.3e-03 1.2e-02 1.1e+00 first 5.5e-06 1.7e-04 6.2e-04 1.6e-02 second 3.4e-04 8.1e-03 1.9e-02 9.2e-02 steps 3.6e+01 5.2e+01 5.8e+01 7.6e+01
schild f32 h=0.1       erreurs de classement    3  exit 2.3e-06 8.4e-05 7.7e-04 2.0e-01 first 3.7e-07 1.2e-05 5.8e-05 6.7e-04 second 2.3e-05 5.9e-04 1.5e-03 6.8e-03 steps 7.1e+01 1.0e+02 1.2e+02 1.5e+02
schild f32 h=0.05      erreurs de classement    3  exit 2.6e-07 5.7e-06 5.5e-05 1.2e-02 first 1.6e-07 1.3e-06 4.1e-06 3.9e-05 second 1.6e-06 4.0e-05 9.4e-05 4.4e-04 steps 1.4e+02 2.0e+02 2.3e+02 3.0e+02
```

### Contrôles physiques

```json
{
 "limits": {
  "horizon_0": 2.0,
  "horizon_1": 1.0,
  "photon_0": 3.0,
  "photon_prograde_1": 1.0000000000000004,
  "photon_retrograde_1": 4.0,
  "isco_0": 6.0,
  "isco_prograde_1": 1.0,
  "isco_retrograde_1": 9.0,
  "efficiency_1": 0.42264973081037416
 },
 "isco is the minimum of the orbital energy": {
  "worst": 4.462452629638847e-11
 },
 "shadow edge, worst gap in impact parameter (GM/c^2)": {
  "gap": 0.0002875179967681744,
  "cases": 216.0
 },
 "spin 0: deflection against the exact quadrature (rad)": {
  "worst": 6.203749203237408e-08
 },
 "spin 1e-6 against spin 0": {
  "exit_median": 1.2205441432402132e-07,
  "exit_max": 3.829489210538527e-05,
  "same_fate": 1.0
 },
 "mirror: spin -a is the image of spin +a": {
  "exit_max": 0.0
 },
 "from the equator, top and bottom are alike": {
  "exit_max": 7.771561172376096e-16
 },
 "convergence, median exit error (rad)": {
  "steps": [
   0.4,
   0.2,
   0.1,
   0.05,
   0.025
  ],
  "errors": [
   0.0005834591985546531,
   3.714860796784956e-05,
   2.325640647365649e-06,
   1.4454389382297195e-07,
   8.793389534635706e-09
  ],
  "order": [
   3.9732517152010405,
   3.997608053896017,
   4.008048622759401,
   4.038944474520817
  ]
 },
 "invariants along the ray, step 0.1, float64": {
  "null_condition": 8.705671391773251e-05,
  "unit_vector": 5.631258326310729e-07,
  "angular_momentum": 5.722813408048921e-06
 },
 "invariants along the ray, step 0.1, float32": {
  "null_condition": 8.868444960619115e-05,
  "unit_vector": 9.216323855198993e-07,
  "angular_momentum": 7.489574560537449e-06
 },
 "frequency ratio at spin 0, new against present": {
  "worst": 6.661338147750939e-16
 },
 "u.u = -1 on every circular orbit": {
  "worst": 1.3322676295501878e-15
 },
 "speed of a static observer seen by the ZAMO, at the equator": {
  "rows": [
   {
    "a": 0.5,
    "r": 4.0,
    "speed": 0.08703882797784893,
    "degrees": 4.993275723600177
   },
   {
    "a": 0.5,
    "r": 10.0,
    "speed": 0.011162911443718952,
    "degrees": 0.6396009967822047
   },
   {
    "a": 0.5,
    "r": 46.0,
    "speed": 0.000483181273739805,
    "degrees": 0.027684248802259448
   },
   {
    "a": 0.998,
    "r": 4.0,
    "speed": 0.16637027163424278,
    "degrees": 9.576845585628957
   },
   {
    "a": 0.998,
    "r": 10.0,
    "speed": 0.02217832484987138,
    "degrees": 1.2708286072161459
   },
   {
    "a": 0.998,
    "r": 46.0,
    "speed": 0.0009642521591254017,
    "degrees": 0.055247587665635686
   }
  ]
 },
 "static observer: same energy whatever the direction": {
  "worst": 1.7763568394002505e-15
 },
 "static observer refused inside the ergosphere": {
  "cases": 2.0,
  "refused": 2.0
 },
 "Boyer-Lindquist: rays given the wrong fate": {
  "of": 2400.0,
  "rows": [
   {
    "stopped_at_photon_orbit": false,
    "run": "single 0.1",
    "wrong": 204,
    "near_axis": 78
   },
   {
    "stopped_at_photon_orbit": false,
    "run": "double 0.1",
    "wrong": 209,
    "near_axis": 79
   },
   {
    "stopped_at_photon_orbit": false,
    "run": "double 0.02",
    "wrong": 192,
    "near_axis": 93
   },
   {
    "stopped_at_photon_orbit": true,
    "run": "single 0.1",
    "wrong": 143,
    "near_axis": 48
   },
   {
    "stopped_at_photon_orbit": true,
    "run": "double 0.1",
    "wrong": 146,
    "near_axis": 49
   },
   {
    "stopped_at_photon_orbit": true,
    "run": "double 0.02",
    "wrong": 0,
    "near_axis": 0
   }
  ]
 },
 "shadow moved instead of computed, worst gap at the equator": {
  "rows": [
   {
    "a": 0.1,
    "worst": 0.00304466583061469,
    "percent": 0.05859462122992823
   },
   {
    "a": 0.3,
    "worst": 0.030945972984401493,
    "percent": 0.5955555277626362
   },
   {
    "a": 0.5,
    "worst": 0.09987585045601755,
    "percent": 1.9221116382108179
   },
   {
    "a": 0.9,
    "worst": 0.5517310192304627,
    "percent": 10.618068415765809
   },
   {
    "a": 0.998,
    "worst": 1.0892646281537974,
    "percent": 20.96290754277775
   }
  ]
 },
 "disagreements with the elliptic formula": {
  "crossing beyond 1000": 7.0,
  "other": 2.0,
  "crossing within 1 % of the horizon": 3.0,
  "rays": 6000.0
 }
}
```

### Disque et E-17

```json
{
 "closed form vs integral, worst relative gap": 2.889410932738201e-11,
 "schwarzschild peak": {
  "r": 9.55092816199751,
  "flux_over_3_8pi": 0.00011458947324417201
 },
 "a=0.9982 peak": {
  "r": 1.5631626858197123,
  "flux": 0.004983436742841811,
  "thorne1974": 0.00498
 },
 "E-17": [
  {
   "r_in": 3,
   "peak_newton": 4.083333358923258,
   "peak_pt": 4.775464080998755,
   "eta": 0.057190958417936755,
   "eta_from_flux": 0.05719095841793661,
   "eta_newton": 0.08333333333333333,
   "same_mdot": 1.2300016301109988,
   "same_power": 1.1195225406770541,
   "shown_today": 1.2300016301109995
  },
  {
   "r_in": 3.5,
   "peak_newton": 4.763888881580884,
   "peak_pt": 5.048163401848699,
   "eta": 0.05508881747693195,
   "eta_from_flux": 0.055088817476931916,
   "eta_newton": 0.07142857142857142,
   "same_mdot": 1.128851716268579,
   "same_power": 1.0578760112335932,
   "shown_today": 1.118332423497304
  },
  {
   "r_in": 4,
   "peak_newton": 5.444444418830895,
   "peak_pt": 5.585652605655013,
   "eta": 0.05131670194948612,
   "eta_from_flux": 0.05131670194948619,
   "eta_newton": 0.0625,
   "same_mdot": 1.083653338814183,
   "same_power": 1.031537577536011,
   "shown_today": 1.0546860798167135
  },
  {
   "r_in": 5,
   "peak_newton": 6.805555539418806,
   "peak_pt": 6.847993863647682,
   "eta": 0.043817112532485325,
   "eta_from_flux": 0.04381711253248508,
   "eta_newton": 0.05,
   "same_mdot": 1.0454193859367893,
   "same_power": 1.0114839291342212,
   "shown_today": 0.9780693383380707
  },
  {
   "r_in": 6,
   "peak_newton": 8.166666719856652,
   "peak_pt": 8.173367546445528,
   "eta": 0.037749551350623634,
   "eta_from_flux": 0.037749551350623724,
   "eta_newton": 0.041666666666666664,
   "same_mdot": 1.0295656684002084,
   "same_power": 1.0044650062714646,
   "shown_today": 0.9280046604180274
  },
  {
   "r_in": 9,
   "peak_newton": 12.250000030035581,
   "peak_pt": 12.221531719113194,
   "eta": 0.02627100887970446,
   "eta_from_flux": 0.026271008879704686,
   "eta_newton": 0.027777777777777776,
   "same_mdot": 1.0130804083450822,
   "same_power": 0.9990534634877228,
   "shown_today": 0.8340292096312188
  }
 ],
 "same radius, r_in = 3 r_s": {
  "3.2": 1.7181563490781924,
  "4": 1.2852301182602934,
  "5": 1.1866576238531958,
  "10": 1.0931891694317732,
  "30": 1.0484650913126057,
  "100": 1.0263502989455973
 },
 "spins": [
  {
   "a": -0.998,
   "horizon": 1.0632139225171164,
   "photon": 3.998221892847946,
   "isco": 8.99437445480357,
   "efficiency": 0.03777362529209349,
   "efficiency_from_flux": 0.03777362529209338,
   "with_capture": 0.03771859809698396,
   "peak": 14.542783683178914,
   "temperature_same_mdot": 0.7248246924223749,
   "temperature_same_power": 0.8040214896606628
  },
  {
   "a": -0.9,
   "horizon": 1.4358898943540672,
   "photon": 3.910267939103037,
   "isco": 8.717352279606489,
   "efficiency": 0.03899834564528204,
   "efficiency_from_flux": 0.03899834564528204,
   "with_capture": 0.03893558663721524,
   "peak": 14.08021828025863,
   "temperature_same_mdot": 0.7429057057286574,
   "temperature_same_power": 0.8175305516098741
  },
  {
   "a": -0.5,
   "horizon": 1.8660254037844386,
   "photon": 3.5320888862379562,
   "isco": 7.554584714512358,
   "efficiency": 0.04514222695272385,
   "efficiency_from_flux": 0.045142226952723824,
   "with_capture": 0.04503518873689842,
   "peak": 12.140206574824473,
   "temperature_same_mdot": 0.8319489608225883,
   "temperature_same_power": 0.8826383276278367
  },
  {
   "a": 0.0,
   "horizon": 2.0,
   "photon": 3.0,
   "isco": 6.0,
   "efficiency": 0.057190958417936755,
   "efficiency_from_flux": 0.05719095841793661,
   "with_capture": 0.05695343958030932,
   "peak": 9.55092816199751,
   "temperature_same_mdot": 1.0,
   "temperature_same_power": 1.0000000000000004
  },
  {
   "a": 0.5,
   "horizon": 1.8660254037844386,
   "photon": 2.3472963553338606,
   "isco": 4.233002529530826,
   "efficiency": 0.0821179933392241,
   "efficiency_from_flux": 0.08211799333922423,
   "with_capture": 0.08140633213850026,
   "peak": 6.615087652033248,
   "temperature_same_mdot": 1.3288033869190463,
   "temperature_same_power": 1.2139002139881163
  },
  {
   "a": 0.7,
   "horizon": 1.7141428428542849,
   "photon": 2.0133341235972897,
   "isco": 3.3931284701816304,
   "efficiency": 0.1036047277522989,
   "efficiency_from_flux": 0.10360472775229897,
   "with_capture": 0.102245070392448,
   "peak": 5.222102186339205,
   "temperature_same_mdot": 1.5993033199096487,
   "temperature_same_power": 1.3785349744864872
  },
  {
   "a": 0.9,
   "horizon": 1.4358898943540672,
   "photon": 1.5578546274233829,
   "isco": 2.320883041761887,
   "efficiency": 0.15575299199446402,
   "efficiency_from_flux": 0.15575299199446405,
   "with_capture": 0.15195599621873862,
   "peak": 3.4418433510669737,
   "temperature_same_mdot": 2.2316012369875438,
   "temperature_same_power": 1.7371580675458698
  },
  {
   "a": 0.95,
   "horizon": 1.31224989991992,
   "photon": 1.3862805284629751,
   "isco": 1.9372378781396624,
   "efficiency": 0.19014357985832397,
   "efficiency_from_flux": 0.1901435798583242,
   "with_capture": 0.1841660671380556,
   "peak": 2.800222983634378,
   "temperature_same_mdot": 2.642891001045682,
   "temperature_same_power": 1.9572246613239397
  },
  {
   "a": 0.9978,
   "horizon": 1.066296002896102,
   "photon": 1.0775612195770883,
   "isco": 1.2459230283602132,
   "efficiency": 0.3181485010192552,
   "efficiency_from_flux": 0.31814850101925723,
   "with_capture": 0.30165316259139324,
   "peak": 1.5981136442791206,
   "temperature_same_mdot": 4.282763771327514,
   "temperature_same_power": 2.7886787899901617
  },
  {
   "a": 0.998,
   "horizon": 1.0632139225171164,
   "photon": 1.0739092576799516,
   "isco": 1.2369706551751847,
   "efficiency": 0.3209941656162,
   "efficiency_from_flux": 0.32099416561619776,
   "with_capture": 0.3042482822402636,
   "peak": 1.581184611777925,
   "temperature_same_mdot": 4.32400879976407,
   "temperature_same_power": 2.809274182991187
  },
  {
   "a": 0.9982,
   "horizon": 1.0599729939222655,
   "photon": 1.070074080160989,
   "isco": 1.2274945929143901,
   "efficiency": 0.3240648648951796,
   "efficiency_from_flux": 0.3240648648951764,
   "with_capture": 0.3070496461655775,
   "peak": 1.5631626858197123,
   "temperature_same_mdot": 4.368936252864268,
   "temperature_same_power": 2.8317151528026483
  }
 ],
 "truncated": [
  {
   "a": 0.5,
   "r_in": 6.34950379429624,
   "eta": 0.06752041182212953,
   "eta_from_flux": 0.06752041182212959
  },
  {
   "a": 0.5,
   "r_in": 12.69900758859248,
   "eta": 0.03714722534827475,
   "eta_from_flux": 0.03714722534827483
  },
  {
   "a": 0.9,
   "r_in": 3.481324562642831,
   "eta": 0.12479715374563183,
   "eta_from_flux": 0.12479715374563183
  },
  {
   "a": 0.9,
   "r_in": 6.962649125285662,
   "eta": 0.0673683412798638,
   "eta_from_flux": 0.06736834127986367
  },
  {
   "a": 0.998,
   "r_in": 1.855455982762777,
   "eta": 0.23768599975271298,
   "eta_from_flux": 0.23768599975271243
  },
  {
   "a": 0.998,
   "r_in": 3.710911965525554,
   "eta": 0.12458657256008487,
   "eta_from_flux": 0.12458657256008485
  }
 ]
}
```

### Shader en simple précision

```json
{
 "renderer": "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)",
 "rays": 60480,
 "steps": {
  "0.2": {
   "wrong": 0,
   "stuck": 0,
   "exit": [
    2.3179783250570504e-05,
    0.00011094606994670975,
    0.00021891449294204448,
    0.0026322170551477354
   ],
   "first": [
    3.860170168790145e-06,
    4.60388885220041e-05,
    9.208864565459332e-05,
    0.00016724603902762425
   ]
  },
  "0.1": {
   "wrong": 0,
   "stuck": 0,
   "exit": [
    7.947803104010862e-06,
    6.182285043473554e-05,
    9.077726513089824e-05,
    0.0009893102302381538
   ],
   "first": [
    3.546314962799002e-07,
    2.8656794349823923e-06,
    5.677825484839953e-06,
    1.7462275995194787e-05
   ]
  },
  "0.05": {
   "wrong": 0,
   "stuck": 0,
   "exit": [
    6.117175562787848e-06,
    5.7461316853730954e-05,
    8.7190308573374e-05,
    0.0009510286171250037
   ],
   "first": [
    1.9230127484837212e-07,
    1.042732906997301e-06,
    2.827389491151242e-06,
    1.2684164556464594e-05
   ]
  }
 }
}
```

### Tables et nombre de pas

```json
{
 "half_resolution": [
  {
   "a": 0.9,
   "inclination": 60,
   "r_obs": 46.0,
   "rows": [
    {
     "coarser": 2,
     "median_px": 0.01809171718757039,
     "p95_px": 1.8646541365443496,
     "over_one_pixel": 0.07073855291929114
    },
    {
     "coarser": 4,
     "median_px": 0.08258272799232359,
     "p95_px": 5.955200367271596,
     "over_one_pixel": 0.12798211546620542
    },
    {
     "coarser": 8,
     "median_px": 0.3690830570295874,
     "p95_px": 18.41463736930845,
     "over_one_pixel": 0.2874090271205248
    }
   ]
  },
  {
   "a": 0.9,
   "inclination": 82,
   "r_obs": 16.0,
   "rows": [
    {
     "coarser": 2,
     "median_px": 0.24530449642481597,
     "p95_px": 31.021036568574033,
     "over_one_pixel": 0.3077185959088024
    },
    {
     "coarser": 4,
     "median_px": 0.8497638544978278,
     "p95_px": 66.28112190458837,
     "over_one_pixel": 0.488453839769565
    },
    {
     "coarser": 8,
     "median_px": 3.1445764611590796,
     "p95_px": 176.8027774460123,
     "over_one_pixel": 0.7500854367036078
    }
   ]
  },
  {
   "a": 0.998,
   "inclination": 85,
   "r_obs": 46.0,
   "rows": [
    {
     "coarser": 2,
     "median_px": 0.018116906894069005,
     "p95_px": 1.9239611018567926,
     "over_one_pixel": 0.07160554197229013
    },
    {
     "coarser": 4,
     "median_px": 0.0831183937802708,
     "p95_px": 6.116669050940025,
     "over_one_pixel": 0.12862265688671556
    },
    {
     "coarser": 8,
     "median_px": 0.36883204985271467,
     "p95_px": 17.596221849882618,
     "over_one_pixel": 0.28797066014669925
    }
   ]
  },
  {
   "a": 0.0,
   "inclination": 60,
   "r_obs": 46.0,
   "rows": [
    {
     "coarser": 2,
     "median_px": 0.017998148737047588,
     "p95_px": 1.722677797146161,
     "over_one_pixel": 0.0683872658194681
    },
    {
     "coarser": 4,
     "median_px": 0.08231043719042841,
     "p95_px": 5.318480178958226,
     "over_one_pixel": 0.1259006943534652
    },
    {
     "coarser": 8,
     "median_px": 0.36819432219685544,
     "p95_px": 16.98231560051426,
     "over_one_pixel": 0.284357395519455
    }
   ]
  }
 ],
 "present": {
  "mean": 31.963194444444444,
  "max": 81,
  "jumped": 0.0,
  "operations_per_step": 120
 },
 "mino": {
  "steps": {
   "0.2": {
    "mean": 16.506944444444443,
    "max": 58
   },
   "0.1": {
    "mean": 32.50590277777778,
    "max": 115
   },
   "0.05": {
    "mean": 64.50763888888889,
    "max": 230
   }
  },
  "operations_per_step": 256
 },
 "schild": {
  "operations_per_step": 556
 },
 "memory_MB": {
  "sky_map_5D": 2147.483648,
  "constants_3D": 16.777216,
  "per_view_half_1080p": 4.1472
 }
}
```

---

## Annexe C. Code des calculs de référence

### `research/kerr/symbolic.py`

```python
"""Formal check of the pole-free form (needs sympy): the two identities it rests on."""
import sympy as sp

w, a, lam, eta = sp.symbols('w a lambda eta', real=True)
r = 1 / w
R = (r**2 + a**2 - a * lam) ** 2 - (r**2 - 2 * r + a**2) * ((lam - a) ** 2 + eta)
W = 1 + (a**2 - lam**2 - eta) * w**2 + 2 * ((lam - a) ** 2 + eta) * w**3 - a**2 * eta * w**4
print('W(w) = w^4 R(1/w):', sp.simplify(sp.expand(w**4 * R - W)) == 0)

# A point on the unit sphere: n'' from theta'' = Theta'/2 and psi' = lambda / sin^2, against the polynomial form.
t = sp.symbols('tau')
th, ps = sp.Function('theta')(t), sp.Function('psi')(t)
n = sp.Matrix([sp.sin(th) * sp.cos(ps), sp.sin(th) * sp.sin(ps), sp.cos(th)])
x = sp.symbols('x')
Theta = eta + a**2 * sp.cos(x) ** 2 - lam**2 * sp.cos(x) ** 2 / sp.sin(x) ** 2
dps = lam / sp.sin(th) ** 2
second = {sp.diff(th, t, 2): (sp.diff(Theta, x) / 2).subs(x, th), sp.diff(ps, t, 2): sp.diff(dps, t)}
acc = sp.diff(n, t, 2).subs(second).subs(sp.diff(ps, t), dps)
v = sp.symbols('v')
acc = acc.subs(sp.diff(th, t), v).subs(v**2, Theta.subs(x, th))
want = a**2 * sp.cos(th) * sp.Matrix([0, 0, 1]) - (eta + lam**2 + 2 * a**2 * sp.cos(th) ** 2) * n
gap = (acc - want).applyfunc(lambda e: sp.simplify(sp.expand(e).subs(v**2, Theta.subs(x, th))))
print("n'' = a^2 u z - (eta + lambda^2 + 2 a^2 u^2) n:", all(sp.simplify(g) == 0 for g in gap))
drag = a * (r**2 + a**2 - a * lam) / (r**2 - 2 * r + a**2) - a
print("chi' = a w (2 - a lambda w) / (1 - 2 w + a^2 w^2):", sp.simplify(drag - a * w * (2 - a * lam * w) / (1 - 2 * w + a**2 * w**2)) == 0)
```

### `research/kerr/kerr.py`

```python
"""Closed-form relations of the Kerr metric. Units G = c = M = 1: lengths in GM/c^2, NOT in r_s = 2GM/c^2.

Boyer-Lindquist coordinates, signature (-+++). a is the dimensionless spin, -1 < a < 1, positive when
the hole turns the same way as the disk. BPT is Bardeen, Press & Teukolsky 1972 (ApJ 178, 347).
"""
import numpy as np

SPINS = (-0.998, -0.9, -0.5, 0.0, 0.5, 0.9, 0.998)
INCLINATIONS = (0, 30, 60, 75, 85, 89)


def horizon(a):  # BPT 2.6
    return 1 + np.sqrt(1 - a * a)


def static_limit(a, cos_theta):  # BPT 2.7
    return 1 + np.sqrt(1 - (a * cos_theta) ** 2)


def isco(a):  # BPT 2.21; the sign of a carries the direct / retrograde choice
    z1 = 1 + np.cbrt(1 - a * a) * (np.cbrt(1 + a) + np.cbrt(1 - a))
    z2 = np.sqrt(3 * a * a + z1 * z1)
    return 3 + z2 - np.sign(a) * np.sqrt((3 - z1) * (3 + z1 + 2 * z2))


def photon_orbit(a):  # BPT 2.18
    return 2 * (1 + np.cos(2 / 3 * np.arccos(-a)))


def orbit_energy(r, a):  # BPT 2.12
    return (r**1.5 - 2 * r**0.5 + a) / (r**0.75 * np.sqrt(r**1.5 - 3 * r**0.5 + 2 * a))


def orbit_momentum(r, a):  # BPT 2.13
    return (r**2 - 2 * a * r**0.5 + a * a) / (r**0.75 * np.sqrt(r**1.5 - 3 * r**0.5 + 2 * a))


def orbit_omega(r, a):  # BPT 2.16
    return 1 / (r**1.5 + a)


def functions(r, cos_theta, a):
    """Sigma, Delta, A, omega of BPT 2.3 and 2.5."""
    s2 = 1 - cos_theta**2
    sigma = r * r + (a * cos_theta) ** 2
    delta = r * r - 2 * r + a * a
    big_a = (r * r + a * a) ** 2 - a * a * delta * s2
    return sigma, delta, big_a, 2 * a * r / big_a


def critical_constants(r, a):
    """lambda and eta of the spherical photon orbit at r: Perlick & Tsupko 2022, eq. 58 (a != 0)."""
    lam = (-r * r * (r - 3) - a * a * (r + 1)) / (a * (r - 1))
    eta = r**3 * (4 * a * a - r * (r - 3) ** 2) / (a * a * (r - 1) ** 2)
    return lam, eta


def camera_photon(right, up, forward, r, theta, a, frame='zamo'):
    """Photon received from the direction `right, up, forward` (unit, camera facing the centre).

    Returns lambda, eta and p_r / E, p_theta / E of the photon that ARRIVES, i.e. that travels the
    other way. frame: 'zamo' (zero angular momentum) or 'static' (needs r beyond the static limit).
    `right` points along +phi, `up` towards the axis (-theta), `forward` along -r.
    """
    c, s = np.cos(theta), np.sin(theta)
    sigma, delta, big_a, omega = functions(r, c, a)
    # Local components of the momentum, local energy 1.
    n_r, n_th, n_ph = forward, up, -right
    if frame == 'static':
        if np.any(sigma - 2 * r <= 0):
            raise ValueError('no static observer inside the ergosphere')
        # Static observer: seen from the ZAMO it moves at -omega * sqrt(g_phiphi) / alpha.
        beta = -omega * s * big_a / (sigma * np.sqrt(delta))
        g = 1 / np.sqrt(1 - beta**2)
        e0 = g * (1 + beta * n_ph)
        n_ph = g * (n_ph + beta)
    else:
        e0 = np.ones_like(n_r)
    p_phi_over_sin = np.sqrt(big_a / sigma) * n_ph
    lam = s * p_phi_over_sin
    energy = np.sqrt(sigma * delta / big_a) * e0 + omega * lam
    p_th = np.sqrt(sigma) * n_th / energy
    p_r = np.sqrt(sigma / delta) * n_r / energy
    lam = lam / energy
    v_ph = p_phi_over_sin / energy
    eta = p_th**2 + c * c * (v_ph**2 - a * a)  # BPT 2.8 with mu = 0, regular on the axis
    return dict(lam=lam, eta=eta, p_r=p_r, p_th=p_th, v_ph=v_ph, energy=energy)
```

### `research/kerr/trace.py`

```python
"""Three independent ways to follow a photon backwards from the camera, vectorised over rays.

mino     separated equations in Mino time, second order, written without poles (own derivation, below)
schild   Hamilton's equations in Cartesian Kerr-Schild coordinates
elliptic Gralla & Lupsasca 2020 (arXiv:1910.12881): see elliptic.py

THE POLE-FREE MINO FORM. With w = 1/r, u = cos theta and dtau = dlambda / Sigma, BPT 2.9-2.10 give
    (w')^2 = W(w) = 1 + (a^2 - lam^2 - eta) w^2 + 2 [(lam - a)^2 + eta] w^3 - a^2 eta w^4
    (theta')^2 + lam^2 / sin^2 theta = eta + lam^2 + a^2 u^2
The second line is the energy of a point moving on the unit sphere in the potential -a^2 u^2 / 2. So the
unit vector n = (sin theta cos psi, sin theta sin psi, cos theta), psi' = lam / sin^2 theta, obeys
    n'' = a^2 u z - (eta + lam^2 + 2 a^2 u^2) n,        w'' = W'(w) / 2.
Both right-hand sides are polynomials: no pole on the axis, no sign to flip at turning points. What is
left of phi is dragging alone:  phi = psi + chi,  chi' = a (2 w - a lam w^2) / (1 - 2 w + a^2 w^2).
Infinity is w = 0, reached after a finite tau: no far-field approximation is needed.
"""
import numpy as np
from kerr import horizon


# --- Pole-free Mino form ---------------------------------------------------------------------------
# state: w, w', nx, ny, nz, nx', ny', nz', chi

def mino_start(photon, r, theta, phi=0.0, dtype=np.float64):
    c, s = np.cos(theta), np.sin(theta)
    n = [np.full_like(photon['lam'], v) for v in (s * np.cos(phi), s * np.sin(phi), c)]
    e_th = (c * np.cos(phi), c * np.sin(phi), -s)
    e_ph = (-np.sin(phi), np.cos(phi), 0.0)
    # Backwards in time: every first derivative changes sign.
    dn = [-(photon['p_th'] * e_th[i] + photon['v_ph'] * e_ph[i]) for i in range(3)]
    dw = photon['dw0']
    return np.stack([np.full_like(photon['lam'], 1 / r), dw, *n, *dn, np.zeros_like(photon['lam'])]).astype(dtype)


def mino_rhs(y, a, lam, eta):
    w, dw, nx, ny, nz, dx, dy, dz, _ = y
    a2 = a * a
    c2 = a2 - lam * lam - eta
    c3 = (lam - a) ** 2 + eta
    acc_w = w * (c2 + w * (3 * c3 - 2 * a2 * eta * w))
    pull = eta + lam * lam + 2 * a2 * nz * nz
    drag = -a * w * (2 - a * lam * w) / (1 - 2 * w + a2 * w * w)
    return np.stack([dw, acc_w, dx, dy, dz, -pull * nx, -pull * ny, a2 * nz - pull * nz, drag])


def hermite_root(u0, u1, d0, d1):
    """Zero of the cubic through both ends of a step: a chord, then two Newton steps."""
    f = u0 / (u0 - u1)
    for _ in range(2):
        g = 1 - f
        v = u0 * g * g * (1 + 2 * f) + u1 * f * f * (3 - 2 * f) + f * g * (d0 * g - d1 * f)
        dv = 6 * f * g * (u1 - u0) + d0 * g * (1 - 3 * f) + d1 * f * (3 * f - 2)
        f = np.clip(f - v / dv, 0, 1)
    return f


def hermite(y0, y1, size, f):
    """State inside a step: cubic for w and n, linear for the rest."""
    at = y0 + f * (y1 - y0)
    g = 1 - f
    for i, d in ((0, 1), (2, 5), (3, 6), (4, 7)):
        at[i] = y0[i] * g * g * (1 + 2 * f) + y1[i] * f * f * (3 - 2 * f) + f * g * size * (y0[d] * g - y1[d] * f)
    return at


# --- Kerr-Schild -----------------------------------------------------------------------------------
# Time-reversed photon in a hole of spin -a, so that rays falling in stay regular at the horizon.
# state: x, y, z, px, py, pz, with p_t = -1

def schild_radius(x, y, z, a):
    b = x * x + y * y + z * z - a * a
    return np.sqrt(0.5 * (b + np.sqrt(b * b + 4 * a * a * z * z)))


def schild_start(photon, r, theta, a, phi=0.0):
    ar, lam = -a, -photon['lam']
    delta = r * r - 2 * r + a * a
    p_r, p_th = -photon['p_r'], -photon['p_th']
    pr_ks = p_r + 2 * r / delta - ar * lam / delta  # p_t = -1
    phi = phi + ar * tortoise_phi(r, a)
    c, s = np.cos(theta), np.sin(theta)
    x = s * (r * np.cos(phi) - ar * np.sin(phi))
    y = s * (r * np.sin(phi) + ar * np.cos(phi))
    z = r * c
    # Inverse Jacobian of (x, y, z)(r, theta, phi).
    jac = np.array([
        [s * np.cos(phi), c * (r * np.cos(phi) - ar * np.sin(phi)), -y],
        [s * np.sin(phi), c * (r * np.sin(phi) + ar * np.cos(phi)), x],
        [c, -r * s, 0.0],
    ])
    p = np.linalg.solve(jac.T, np.stack([pr_ks, p_th, lam]))
    one = np.ones_like(lam)
    return np.stack([x * one, y * one, z * one, *p])


def tortoise_phi(r, a):
    """Integral of dr / Delta, zero at infinity."""
    if abs(a) == 1:
        return -1 / (r - 1)
    d = np.sqrt(1 - a * a)
    return np.log((r - 1 - d) / (r - 1 + d)) / (2 * d)


def schild_rhs(y, ar):
    x, yy, z, px, py, pz = y
    a2 = ar * ar
    r = schild_radius(x, yy, z, ar)
    r2 = r * r
    q = r2 * r2 + a2 * z * z
    f = 2 * r2 * r / q
    k = 1 / (r2 + a2)
    lx, ly, lz = (r * x + ar * yy) * k, (r * yy - ar * x) * k, z / r
    m = 1 + lx * px + ly * py + lz * pz  # l^mu p_mu with l^t = -1, p_t = -1
    # dr/dx^i
    rx, ry, rz = x * r2 * r / q, yy * r2 * r / q, z * r * (r2 + a2) / q
    # gradients of f and of m at constant p
    dfr = 6 * r2 / q - 2 * r2 * r * 4 * r2 * r / (q * q)
    dfz = -2 * r2 * r * 2 * a2 * z / (q * q)
    dmr = (x * px + yy * py) * k - 2 * r * (lx * px + ly * py) * k - z * pz / r2
    dmx, dmy, dmz = (r * px - ar * py) * k, (ar * px + r * py) * k, pz / r
    h = 0.5 * m * m
    g = f * m
    return np.stack([
        px - g * lx, py - g * ly, pz - g * lz,
        h * dfr * rx + g * (dmr * rx + dmx),
        h * dfr * ry + g * (dmr * ry + dmy),
        h * (dfr * rz + dfz) + g * (dmr * rz + dmz),
    ])


def schild_hamiltonian(y, ar):
    x, yy, z, px, py, pz = y
    r = schild_radius(x, yy, z, ar)
    k = 1 / (r * r + ar * ar)
    m = 1 + (r * x + ar * yy) * k * px + (r * yy - ar * x) * k * py + z / r * pz
    return 0.5 * (-1 + px * px + py * py + pz * pz - 2 * r**3 / (r**4 + (ar * z) ** 2) * m * m)


# --- Runge-Kutta 4 with located events ---------------------------------------------------------------

def rk4(rhs, y, h):
    k1 = rhs(y)
    k2 = rhs(y + 0.5 * h * k1)
    k3 = rhs(y + 0.5 * h * k2)
    k4 = rhs(y + h * k3)
    return y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)


def locate(step, y0, y1, value, iterations=60):
    """Fraction s of the step at which value(y) changes sign (bisection), and the state there."""
    lo, hi = np.zeros(y0.shape[1]), np.ones(y0.shape[1])
    v0 = value(y0)
    for _ in range(iterations):
        mid = 0.5 * (lo + hi)
        inside = np.sign(value(step(y0, mid))) == np.sign(v0)
        lo, hi = np.where(inside, mid, lo), np.where(inside, hi, mid)
    return step(y0, 0.5 * (lo + hi))


def run_mino(photon, r_obs, theta, a, h, max_steps, r_end=np.inf, crossings=3, precise=True, dtype=np.float64):
    """h is the step in tau * sqrt(lam^2 + eta + a^2 + 1), roughly an angle. Returns exit and crossings."""
    lam, eta = photon['lam'].astype(dtype), photon['eta'].astype(dtype)
    a = dtype(a)
    y = mino_start(photon, r_obs, theta, dtype=dtype)
    scale = (h / np.sqrt(np.maximum(lam**2 + eta, 0) + a * a + 1)).astype(dtype)
    w_end = dtype(0 if np.isinf(r_end) else 1 / r_end)
    w_in = dtype(1 / (1 + 1e-6) / horizon(float(a)))
    n = lam.size
    out = dict(status=np.full(n, 2), exit=np.full((3, n), np.nan), r=np.full((crossings, n), np.nan), phi=np.full((crossings, n), np.nan), steps=np.zeros(n, int))
    count = np.zeros(n, int)
    idx = np.arange(n)
    for i in range(max_steps):
        if idx.size == 0:
            break
        L, H, S = lam[idx], eta[idx], scale[idx]
        step = lambda state, f, L=L, H=H, S=S: rk4(lambda q: mino_rhs(q, a, L, H), state, (f * S).astype(dtype))
        new = step(y, np.ones(idx.size, dtype))
        # Equator.
        hit = (y[4] * new[4] < 0) & (new[0] < w_in) & (new[0] > w_end) & (count[idx] < crossings)
        if hit.any():
            sub = lambda state, f: rk4(lambda q: mino_rhs(q, a, L[hit], H[hit]), state, (f * S[hit]).astype(dtype))
            if precise:
                at = locate(sub, y[:, hit], new[:, hit], lambda q: q[4])
            else:  # what a shader does: a chord
                f = hermite_root(y[4, hit], new[4, hit], y[7, hit] * S[hit], new[7, hit] * S[hit])
                at = hermite(y[:, hit], new[:, hit], S[hit], f)
            j = idx[hit]
            out['r'][count[j], j] = 1 / at[0]
            out['phi'][count[j], j] = np.arctan2(at[3], at[2]) + at[8]
            count[j] += 1
        fell = (new[0] >= w_in) | ~np.isfinite(new[0])
        gone = (new[0] <= w_end) & (new[1] < 0) & ~fell
        if gone.any():
            sub = lambda state, f: rk4(lambda q: mino_rhs(q, a, L[gone], H[gone]), state, (f * S[gone]).astype(dtype))
            if precise:
                at = locate(sub, y[:, gone], new[:, gone], lambda q: q[0] - w_end)
            else:
                f = (y[0, gone] - w_end) / (y[0, gone] - new[0, gone])
                at = sub(y[:, gone], f)
            j = idx[gone]
            c, s = np.cos(at[8]), np.sin(at[8])
            v = np.stack([c * at[2] - s * at[3], s * at[2] + c * at[3], at[4]])
            out['exit'][:, j] = v / np.linalg.norm(v, axis=0)
            out['status'][j] = 0
        out['status'][idx[fell]] = 1
        out['steps'][idx] = i + 1
        keep = ~(fell | gone)
        y, idx = new[:, keep], idx[keep]
    return out


def run_schild(photon, r_obs, theta, a, h, max_steps, r_end, crossings=3, dtype=np.float64):
    """h is the step as a fraction of r. Reference only: double precision, tiny steps."""
    y = schild_start(photon, r_obs, theta, a).astype(dtype)
    ar, h = dtype(-a), dtype(h)
    n = y.shape[1]
    out = dict(status=np.full(n, 2), exit=np.full((3, n), np.nan), r=np.full((crossings, n), np.nan), phi=np.full((crossings, n), np.nan), drift=np.zeros(n), steps=np.zeros(n, int))
    count = np.zeros(n, int)
    idx = np.arange(n)
    r_in = horizon(a) * (1 + 1e-6)

    def angles(at):
        r = schild_radius(at[0], at[1], at[2], ar)
        phi = np.arctan2(at[1], at[0]) - np.arctan2(ar, r) - ar * tortoise_phi(r, a)
        return r, phi, at[2] / r

    for i in range(max_steps):
        if idx.size == 0:
            break
        out['steps'][idx] = i + 1
        size = h * schild_radius(y[0], y[1], y[2], ar)
        step = lambda state, f, size=size: rk4(lambda q: schild_rhs(q, ar), state, dtype(f) * size)
        new = step(y, 1.0)
        r = schild_radius(new[0], new[1], new[2], ar)
        hit = (y[2] * new[2] < 0) & (r > r_in) & (r < r_end) & (count[idx] < crossings)
        if hit.any():
            sub = lambda state, f: rk4(lambda q: schild_rhs(q, ar), state, f.astype(dtype) * size[hit])
            j = idx[hit]
            out['r'][count[j], j], out['phi'][count[j], j], _ = angles(locate(sub, y[:, hit], new[:, hit], lambda q: q[2]))
            count[j] += 1
        fell = r <= r_in
        gone = r >= r_end
        if gone.any():
            sub = lambda state, f: rk4(lambda q: schild_rhs(q, ar), state, f.astype(dtype) * size[gone])
            at = locate(sub, y[:, gone], new[:, gone], lambda q: schild_radius(q[0], q[1], q[2], ar) - r_end)
            _, phi, u = angles(at)
            s = np.sqrt(1 - u * u)
            out['exit'][:, idx[gone]] = np.stack([s * np.cos(phi), s * np.sin(phi), u])
            out['status'][idx[gone]] = 0
            out['drift'][idx[gone]] = np.abs(schild_hamiltonian(at, ar))
        out['status'][idx[fell]] = 1
        keep = ~(fell | gone)
        y, idx = new[:, keep], idx[keep]
    return out


def camera(r_obs, theta, a, right, up, forward, frame='zamo'):
    from kerr import camera_photon, functions
    p = camera_photon(right, up, forward, r_obs, theta, a, frame)
    _, delta, _, _ = functions(r_obs, np.cos(theta), a)
    p['dw0'] = delta * p['p_r'] / r_obs**2  # -(w') of the arriving photon: w' = -w^2 Delta p_r
    return p
```

### `research/kerr/elliptic.py`

```python
"""Third, independent way: closed forms of Gralla & Lupsasca 2020 (arXiv:1910.12881), here GL.

Gives, for rays traced back from a far camera, cos(theta) at infinity and the radii of the equatorial
crossings, without stepping. `dtype` selects the precision, to see what single precision does to it.
Ordinary motion (eta > 0) only: eta < 0 never meets the equator.
"""
import numpy as np


def agm_k(m):
    """Complete elliptic integral K, parameter m < 1."""
    a, b = np.ones_like(m), np.sqrt(1 - m)
    for _ in range(6):
        a, b = 0.5 * (a + b), np.sqrt(a * b)
    return np.pi / 2 / a


def ellip_f(phi, m):
    """Incomplete integral of the first kind through Carlson's R_F, any phi."""
    one = m.dtype.type(1)
    turns = np.round(phi / np.pi)
    p = phi - turns * m.dtype.type(np.pi)
    s, c = np.sin(p), np.cos(p)
    x, y, z = c * c, one - m * s * s, np.ones_like(m)
    for _ in range(7):
        lam = np.sqrt(x * y) + np.sqrt(y * z) + np.sqrt(z * x)
        x, y, z = (x + lam) / 4, (y + lam) / 4, (z + lam) / 4
    mean = (x + y + z) / 3
    ex, ey = 1 - x / mean, 1 - y / mean
    ez = -ex - ey
    e2, e3 = ex * ey - ez * ez, ex * ey * ez
    rf = (one - e2 / 10 + e3 / 14 + e2 * e2 / 24 - 3 * e2 * e3 / 44) / np.sqrt(mean)
    return s * rf + 2 * turns * agm_k(m)


def jacobi(u, m):
    """sn and cn by the descending Landen transformation, 0 <= m <= 1."""
    levels = 7
    a, c = [np.ones_like(m)], [np.sqrt(m)]
    b = np.sqrt(1 - m)
    for _ in range(levels):
        a_next, c_next = 0.5 * (a[-1] + b), 0.5 * (a[-1] - b)
        b = np.sqrt(a[-1] * b)
        a.append(a_next)
        c.append(c_next)
    phi = m.dtype.type(2**levels) * a[-1] * u
    for i in range(levels, 0, -1):
        phi = 0.5 * (phi + np.arcsin(np.clip(c[i] / a[i] * np.sin(phi), -1, 1)))
    return np.sin(phi), np.cos(phi)


def quartic(a, lam, eta):
    """Roots of the radial potential, GL 87-95 (resolvent cubic in trigonometric or real form)."""
    A = a * a - eta - lam * lam
    B = 2 * (eta + (lam - a) ** 2)
    C = -a * a * eta
    P = -A * A / 12 - C
    Q = -A / 3 * ((A / 6) ** 2 - C) - B * B / 8
    disc = (P / 3) ** 3 + (Q / 2) ** 2
    xi = np.where(
        disc >= 0,
        np.cbrt(-Q / 2 + np.sqrt(np.maximum(disc, 0))) + np.cbrt(-Q / 2 - np.sqrt(np.maximum(disc, 0))),
        2 * np.sqrt(np.maximum(-P / 3, 0)) * np.cos(np.arccos(np.clip(-Q / 2 / np.sqrt(np.maximum(-P / 3, 1e-30) ** 3), -1, 1)) / 3),
    )
    z = np.sqrt((xi - A / 3) / 2)
    outer = -A / 2 - z * z - B / (4 * z)  # (r3, r4)
    inner = -A / 2 - z * z + B / (4 * z)  # (r1, r2), always real when eta > 0
    return z, outer, inner


def crossings(lam, eta, a, r_obs, theta_obs, sign_theta, count=3, dtype=np.float64):
    """Radii of the first equatorial crossings, NaN once the ray has escaped or fallen.

    sign_theta: sign of p_theta of the photon that arrives. Also returns cos(theta) at infinity.
    """
    lam, eta = np.asarray(lam, dtype), np.asarray(eta, dtype)
    a = dtype(a)
    dth = (1 - (eta + lam * lam) / (a * a)) / 2  # GL 19
    root = np.sqrt(dth * dth + eta / (a * a))
    # u+ written to avoid the cancellation when dth is very negative.
    up = np.where(dth < 0, eta / (a * a) / (root - dth), dth + root)
    um = dth - root
    m = up / um  # negative
    rate = np.sqrt(-um * a * a)
    # Arguments of negative parameter are brought back to 0 < m < 1 (imaginary-modulus transformation).
    mm = -m / (1 - m)
    k_full = agm_k(mm) / np.sqrt(1 - m)
    s0 = np.clip(dtype(np.cos(theta_obs)) / np.sqrt(up), dtype(-1), dtype(1))
    phase = np.arcsin(s0)
    # F(phi | m) for m < 0
    f0 = ellip_f(np.arctan2(np.sqrt(1 - m) * np.sin(phase), np.cos(phase)), mm) / np.sqrt(1 - m)
    # Backwards, u' = +p_theta sin(theta): phase increases when the arriving p_theta > 0.
    way = np.where(sign_theta > 0, 1, -1).astype(dtype)

    z, outer, inner = quartic(a, lam, eta)
    r1, r2 = -z - np.sqrt(np.maximum(inner, 0)), -z + np.sqrt(np.maximum(inner, 0))
    real = outer >= 0
    so = np.sqrt(np.abs(outer))
    r3, r4 = z - so, z + so
    w = dtype(1 / r_obs)

    # Four real roots, GL B35-B46.
    r31, r41, r42, r32 = r3 - r1, r4 - r1, r4 - r2, r3 - r2
    k2 = np.clip(r32 * r41 / (r31 * r42), 0, 1)
    half = np.sqrt(np.maximum(r31 * r42, 0)) / 2
    x2 = lambda q: np.sqrt(np.clip(q * r31 / r41, 0, 1))
    at_obs, at_inf = x2((1 - r4 * w) / (1 - r3 * w)), x2(np.ones_like(lam))
    f_obs, f_inf = ellip_f(np.arcsin(at_obs), k2), ellip_f(np.arcsin(at_inf), k2)
    # Two real roots, GL B55-B75.
    A3, B3 = np.hypot(z - r2, so), np.hypot(z - r1, so)
    k3 = np.clip(((A3 + B3) ** 2 - (r2 - r1) ** 2) / (4 * A3 * B3), 0, 1)
    cos_of = lambda q: np.clip(q, -1, 1)
    g_obs = ellip_f(np.arccos(cos_of((A3 * (1 - r1 * w) - B3 * (1 - r2 * w)) / (A3 * (1 - r1 * w) + B3 * (1 - r2 * w)))), k3)
    g_inf = ellip_f(np.arccos(cos_of((A3 - B3) / (A3 + B3))), k3)
    rate3 = np.sqrt(A3 * B3)

    hole = dtype(1) + np.sqrt(1 - a * a)
    bounce = real & (r4 > hole)
    safe_half = np.where(half > 0, half, 1)
    total = np.where(bounce, (f_obs + f_inf) / safe_half, np.nan)
    # Mino time to the horizon, for the rays that fall: with four real roots, or with two.
    w_h = 1 / hole
    f_hole = ellip_f(np.arcsin(x2(np.maximum(1 - r4 * w_h, 0) / (1 - r3 * w_h))), k2)
    g_hole = ellip_f(np.arccos(cos_of((A3 * (1 - r1 * w_h) - B3 * (1 - r2 * w_h)) / (A3 * (1 - r1 * w_h) + B3 * (1 - r2 * w_h)))), k3)
    life = np.where(bounce, total, np.where(real, (f_obs - f_hole) / safe_half, np.abs(g_obs - g_hole) / rate3))

    radii = np.full((count, lam.size), np.nan)
    for n in range(count):
        tau = (2 * n * k_full + _first(way, f0, k_full)) / rate
        sn2, _ = jacobi(f_obs - half * tau, k2)
        s2 = sn2 * sn2
        turned = (r4 * r31 - r3 * r41 * s2) / (r31 - r41 * s2)
        _, cn = jacobi(np.abs(g_obs - rate3 * tau), k3)
        falling = ((B3 * r2 - A3 * r1) + (B3 * r2 + A3 * r1) * cn) / ((B3 - A3) + (B3 + A3) * cn)
        radii[n] = np.where(tau < life, np.where(real, turned, falling), np.nan)
    assert falling.dtype == dtype and turned.dtype == dtype, 'precision was promoted'
    # cos(theta) at infinity
    ang = way * rate * np.nan_to_num(total) + f0
    q = ang * np.sqrt(1 - m)
    sn, cn = jacobi(q, mm)
    dn = np.sqrt(1 - mm * sn * sn)
    u_inf = np.where(bounce, np.sqrt(up) * (sn / dn) / np.sqrt(1 - m), np.nan)
    return radii, u_inf


def _first(way, f0, k_full):
    """Mino phase from the camera to the first zero of sn, travelling in the direction `way`."""
    ahead = -way * f0
    return np.where(ahead > 0, ahead, ahead + 2 * k_full)
```

### `research/kerr/disk.py`

```python
"""Relativistic thin disk (Page & Thorne 1974) and a fresh computation of gap E-17.

Units G = c = M = Mdot = 1. F is the energy leaving ONE face, per unit area and proper time, in the
frame of the gas. PT is Page & Thorne 1974 (ApJ 191, 499). Writes results/disk.json.
"""
import json
from pathlib import Path

import numpy as np
from numpy.polynomial.legendre import leggauss

from elliptic import quartic
from kerr import horizon, isco, orbit_energy, orbit_momentum, orbit_omega, photon_orbit

GX, GW = leggauss(48)


def gauss(f, lo, hi, pieces=8):
    """Gauss-Legendre in s, x = lo + (hi - lo) s^2: harmless at the lower end."""
    e = np.linspace(0, 1, pieces + 1)
    s = (0.5 * (e[1:] + e[:-1])[:, None] + 0.5 * np.diff(e)[:, None] * GX).ravel()
    w = (0.5 * np.diff(e)[:, None] * GW).ravel()
    return float(np.sum(f(lo + (hi - lo) * s * s) * 2 * s * w) * (hi - lo))


def slope(f, r, a, h=1e-3):
    """dF/dr, sixth-order central difference."""
    k = h * r
    return (45 * (f(r + k, a) - f(r - k, a)) - 9 * (f(r + 2 * k, a) - f(r - 2 * k, a)) + f(r + 3 * k, a) - f(r - 3 * k, a)) / (60 * k)


def flux_integral(r, a, r_in):
    """PT 11b and 12, integrated numerically, no torque at r_in."""
    inner = lambda x: (orbit_energy(x, a) - orbit_omega(x, a) * orbit_momentum(x, a)) * slope(orbit_momentum, x, a)
    e, om, l = orbit_energy(r, a), orbit_omega(r, a), orbit_momentum(r, a)
    return -slope(orbit_omega, r, a) / (e - om * l) ** 2 * gauss(inner, r_in, r) / (4 * np.pi * r)


def flux(r, a, r_in):
    """PT 15n: the same integral in closed form. Its lower limit is r_in, the last stable orbit in the paper."""
    x, x0 = np.sqrt(r), np.sqrt(r_in)
    x1, x2, x3 = 2 * np.cos((np.arccos(a) - np.pi) / 3), 2 * np.cos((np.arccos(a) + np.pi) / 3), -2 * np.cos(np.arccos(a) / 3)
    term = lambda p, q, s: 3 * (p - a) ** 2 / (p * (p - q) * (p - s)) * np.log((x - p) / (x0 - p)) if abs(p) > 1e-12 else 0
    f = x - x0 - 1.5 * a * np.log(x / x0) - term(x1, x2, x3) - term(x2, x1, x3) - term(x3, x1, x2)
    return 3 / (8 * np.pi) / (r * r * (x**3 - 3 * x + 2 * a)) * f


def newton(r, r_in):  # Shakura & Sunyaev 1973, 2.6
    return 3 / (8 * np.pi * r**3) * (1 - np.sqrt(r_in / r))


def peak(f, r_in):
    lo, hi = np.log(r_in * 1.0001), np.log(r_in * 12)
    g = (np.sqrt(5) - 1) / 2
    for _ in range(90):
        p, q = hi - g * (hi - lo), lo + g * (hi - lo)
        if f(np.exp(p)) > f(np.exp(q)):
            hi = q
        else:
            lo = p
    r = float(np.exp(0.5 * (lo + hi)))
    return r, float(f(r))


def power(a, r_in, f=flux):
    """Energy at infinity radiated by both faces, per unit of rest mass accreted (PT 29)."""
    # r = r_in / s^2 maps the disk to 0 < s < 1.
    g = lambda s: 4 * np.pi * (r_in / s**2) * f(r_in / s**2, a, r_in) * orbit_energy(r_in / s**2, a) * 2 * r_in / s**3
    e = np.linspace(0, 1, 13)
    s = (0.5 * (e[1:] + e[:-1])[:, None] + 0.5 * np.diff(e)[:, None] * GX).ravel()
    w = (0.5 * np.diff(e)[:, None] * GW).ravel()
    return float(np.sum(g(s) * w))


def captured(r, a, n=160):
    """Share of the energy at infinity sent into the hole by a point of the disk that shines evenly.

    Decided by the turning points of the radial potential, no tracing. Rays that meet the disk again
    are followed as if it were transparent, as in Thorne 1974.
    """
    mu2 = (np.arange(n) + 0.5) / n  # cos^2 to the normal: equal weights for a flat emitter
    ph = 2 * np.pi * (np.arange(2 * n) + 0.5) / (2 * n)
    mu, ph = np.meshgrid(np.sqrt(mu2), ph)
    s = np.sqrt(1 - mu * mu)
    n_r, n_ph = s * np.cos(ph), s * np.sin(ph)
    delta = r * r - 2 * r + a * a
    big_a = (r * r + a * a) ** 2 - a * a * delta
    om = 2 * a * r / big_a
    alpha, varpi = np.sqrt(r * r * delta / big_a), np.sqrt(big_a) / r
    v = (orbit_omega(r, a) - om) * varpi / alpha
    g = 1 / np.sqrt(1 - v * v)
    e0, p_ph = g * (1 + v * n_ph), g * (n_ph + v)
    energy = alpha * e0 + om * varpi * p_ph
    lam, eta = varpi * p_ph / energy, (r * mu / energy) ** 2
    z, outer, _ = quartic(a, lam, eta)
    r3, r4 = z - np.sqrt(np.maximum(outer, 0)), z + np.sqrt(np.maximum(outer, 0))
    falls = np.where((outer > 0) & (r4 > horizon(a)), r < 0.5 * (r3 + r4), n_r < 0)
    return float(np.sum(energy * falls) / np.sum(energy))


def efficiency_with_capture(a, n=36):
    r_in = isco(a)
    x, w = leggauss(n)
    s, w = 0.5 * (x + 1), 0.5 * w
    r = r_in / s**2
    weight = 4 * np.pi * r * flux(r, a, r_in) * orbit_energy(r, a) * 2 * r_in / s**3 * w
    lost = np.array([captured(q, a) for q in r])
    return float(weight.sum()), float((weight * (1 - lost)).sum())


def lut(a, r_in, size=512):
    """T / T_max against r_in / r, for the shader of the experiment."""
    x = (np.arange(size) + 0.5) / size
    f = np.maximum(flux(r_in / x, a, r_in), 0)
    return (np.where(np.isfinite(f), f, 0) / peak(lambda q: flux(q, a, r_in), r_in)[1]) ** 0.25


def main():
    out = {}
    # Two ways to the same flux.
    worst = 0
    for a in (-0.998, -0.9, -0.5, 1e-9, 0.5, 0.9, 0.998):
        for k in (1.02, 1.3, 2, 5, 30):
            r = isco(a) * k
            worst = max(worst, abs(flux_integral(r, a, isco(a)) / flux(r, a, isco(a)) - 1))
    out['closed form vs integral, worst relative gap'] = worst
    r0, f0 = peak(lambda r: flux(r, 0.0, 6.0), 6.0)
    out['schwarzschild peak'] = dict(r=r0, flux_over_3_8pi=f0 * 8 * np.pi / 3)
    r1, f1 = peak(lambda r: flux(r, 0.9982, isco(0.9982)), isco(0.9982))
    out['a=0.9982 peak'] = dict(r=r1, flux=f1, thorne1974=0.00498)

    rows = []
    fixed = 1 - np.sqrt(8 / 9)
    for r_in in (3, 3.5, 4, 5, 6, 9):  # in r_s, as the control of AETHER
        m = 2 * r_in
        rn, fn = peak(lambda r: newton(r, m), m)
        rp, fp = peak(lambda r: flux(r, 0.0, m), m)
        eta, eta_n = 1 - orbit_energy(m, 0.0), 1 / (2 * m)
        rows.append(dict(r_in=r_in, peak_newton=rn / 2, peak_pt=rp / 2, eta=eta, eta_from_flux=power(0.0, m), eta_newton=eta_n,
                         same_mdot=(fn / fp) ** 0.25, same_power=(fn / eta_n / (fp / eta)) ** 0.25, shown_today=(fn / fixed / (fp / eta)) ** 0.25))
    out['E-17'] = rows
    out['same radius, r_in = 3 r_s'] = {str(r): (newton(2 * r, 6.0) / flux(2 * r, 0.0, 6.0)) ** 0.25 for r in (3.2, 4, 5, 10, 30, 100)}

    spins = []
    ref = peak(lambda r: flux(r, 0.0, 6.0), 6.0)[1]
    for a in (-0.998, -0.9, -0.5, 0.0, 0.5, 0.7, 0.9, 0.95, 0.9978, 0.998, 0.9982):
        m = isco(a)
        rp, fp = peak(lambda r: flux(r, a, m), m)
        eta, net = efficiency_with_capture(a)
        spins.append(dict(a=a, horizon=horizon(a), photon=photon_orbit(a), isco=m, efficiency=1 - orbit_energy(m, a), efficiency_from_flux=power(a, m),
                          with_capture=net, peak=rp, temperature_same_mdot=(fp / ref) ** 0.25, temperature_same_power=(fp / eta / (ref / (1 - np.sqrt(8 / 9)))) ** 0.25))
    out['spins'] = spins
    # Truncated disks around a rotating hole: is energy conserved with no torque at r_in?
    out['truncated'] = [dict(a=a, r_in=k * isco(a), eta=1 - orbit_energy(k * isco(a), a), eta_from_flux=power(a, k * isco(a))) for a in (0.5, 0.9, 0.998) for k in (1.5, 3)]
    Path('results/disk.json').write_text(json.dumps(out, indent=1))
    Path('results/disk-luts.json').write_text(json.dumps({str(a): [round(float(v), 6) for v in lut(a, isco(a))] for a in (-0.998, -0.9, -0.5, 0.0, 0.5, 0.9, 0.998)}))
    print(json.dumps(out, indent=1))


if __name__ == '__main__':
    np.seterr(all='ignore')
    main()
```

### `research/kerr/candidates.py`

```python
"""The other candidate integrators, and the count of operations of each right-hand side.

hamilton  Hamilton's equations in Boyer-Lindquist coordinates, as James et al. 2015, eq. A.15
geodesic  second-order geodesic equation in Boyer-Lindquist coordinates (Christoffel symbols), t and
          phi from the constants, as Chan et al. 2013 (GRay)
binet     the present shader: Schwarzschild, r_s = 1, pseudo-Cartesian, with its bounding sphere
"""
import numpy as np
from kerr import horizon, photon_orbit
from trace import mino_rhs, rk4, schild_rhs


def hamilton_rhs(y, a, lam):
    r, th, _, pr, pth = y
    s, c = np.sin(th), np.cos(th)
    s2, c2, a2 = s * s, c * c, a * a
    i_sig = 1 / (r * r + a2 * c2)
    delta = r * r - 2 * r + a2
    i_del = 1 / delta
    big_p = r * r + a2 - a * lam
    k = (lam - a) ** 2
    # 2 Sigma H = Delta pr^2 + pth^2 + (a s - lam / s)^2 - P^2 / Delta, and H = 0 along the ray
    dr = -(((r - 1) * 2) * pr * pr - 4 * r * big_p * i_del + big_p * big_p * 2 * (r - 1) * i_del * i_del)
    dth = -(2 * s * c * (a2 - lam * lam / (s2 * s2)))
    dphi = (a * big_p * i_del - a + lam / s2) * i_sig
    del k
    return np.stack([delta * pr * i_sig, pth * i_sig, dphi, 0.5 * dr * i_sig, 0.5 * dth * i_sig])


def geodesic_rhs(y, a, lam):
    r, th, _, vr, vth = y
    s, c = np.sin(th), np.cos(th)
    s2, a2, r2 = s * s, a * a, r * r
    sig = r2 + a2 * c * c
    i_s = 1 / sig
    delta = r2 - 2 * r + a2
    i_d = 1 / delta
    big_p = r2 + a2 - a * lam
    vt = (a * (lam - a * s2) + (r2 + a2) * big_p * i_d) * i_s
    vp = (lam / s2 - a + a * big_p * i_d) * i_s
    i3 = i_s * i_s * i_s
    q = r2 - a2 * c * c
    # Gamma^r and Gamma^theta of the Kerr metric.
    ar = -(delta * q * i3 * vt * vt - 2 * delta * a * s2 * q * i3 * vt * vp + (r * i_s + (1 - r) * i_d) * vr * vr
           - 2 * a2 * s * c * i_s * vr * vth - r * delta * i_s * vth * vth
           + delta * s2 * i3 * (-r * sig * sig + a2 * s2 * q) * vp * vp)
    g = (r2 + a2) * sig * sig + 2 * a2 * r * s2 * (2 * sig + a2 * s2)
    ath = -(-2 * a2 * r * s * c * i3 * vt * vt + 4 * a * r * (r2 + a2) * s * c * i3 * vt * vp
            + a2 * s * c * i_s * i_d * vr * vr + 2 * r * i_s * vr * vth - a2 * s * c * i_s * vth * vth - s * c * g * i3 * vp * vp)
    return np.stack([vr, vth, vp, ar, ath])


def run_bl(kind, photon, r_obs, theta, a, h, max_steps, r_end, dtype=np.float64, crossings=3, margin=1e-2, early=True):
    """early: stop a ray that goes in below the innermost photon orbit, as every shader here does."""
    lam = photon['lam'].astype(dtype)
    a = dtype(a)
    one = np.ones_like(lam)
    c = np.cos(theta)
    sig, delta = r_obs**2 + (float(a) * c) ** 2, r_obs**2 - 2 * r_obs + float(a) ** 2
    if kind == 'hamilton':
        rhs, v1, v2 = hamilton_rhs, photon['p_r'], photon['p_th']
    else:
        rhs, v1, v2 = geodesic_rhs, photon['p_r'] * delta / sig, photon['p_th'] / sig
    y = np.stack([r_obs * one, max(theta, 1e-4) * one, 0 * one, v1.astype(dtype), v2.astype(dtype)]).astype(dtype)
    n = lam.size
    out = dict(status=np.full(n, 2), exit=np.full((3, n), np.nan), r=np.full((crossings, n), np.nan), phi=np.full((crossings, n), np.nan), steps=np.zeros(n, int))
    count, idx, r_in = np.zeros(n, int), np.arange(n), horizon(float(a)) * (1 + margin)
    for i in range(max_steps):
        if idx.size == 0:
            break
        L = lam[idx]
        size = (-h * y[0]).astype(dtype)
        new = rk4(lambda q: rhs(q, a, L), y, size)
        u0, u1 = np.cos(y[1]), np.cos(new[1])
        hit = (u0 * u1 < 0) & (new[0] > r_in) & (new[0] < r_end) & (count[idx] < crossings)
        if hit.any():
            f = u0[hit] / (u0[hit] - u1[hit])
            j = idx[hit]
            out['r'][count[j], j] = y[0, hit] + f * (new[0, hit] - y[0, hit])
            out['phi'][count[j], j] = y[2, hit] + f * (new[2, hit] - y[2, hit])
            count[j] += 1
        fell = (new[0] <= r_in) | ~np.isfinite(new[0])
        if early:
            fell |= (new[0] < photon_orbit(abs(float(a)))) & (new[0] < y[0])
        gone = (new[0] >= r_end) & ~fell
        if gone.any():
            f = (r_end - y[0, gone]) / (new[0, gone] - y[0, gone])
            at = rk4(lambda q: rhs(q, a, L[gone]), y[:, gone], (f * size[gone]).astype(dtype))
            out['exit'][:, idx[gone]] = np.stack([np.sin(at[1]) * np.cos(at[2]), np.sin(at[1]) * np.sin(at[2]), np.cos(at[1])])
            out['status'][idx[gone]] = 0
        out['status'][idx[fell]] = 1
        out['steps'][idx] = i + 1
        keep = ~(fell | gone)
        y, idx = new[:, keep], idx[keep]
    return out


# --- Counting operations -----------------------------------------------------------------------------

class Count:
    tally = {}

    def _n(self, kind):
        Count.tally[kind] = Count.tally.get(kind, 0) + 1
        return Count()

    __add__ = __radd__ = __sub__ = __rsub__ = lambda s, o: s._n('add')
    __neg__ = lambda s: Count()
    __mul__ = __rmul__ = lambda s, o: s._n('mul')
    __truediv__ = __rtruediv__ = lambda s, o: s._n('div')
    __pow__ = lambda s, o: s._n('mul')
    sqrt = lambda s: s._n('sqrt')
    sin = cos = lambda s: s._n('trig')


def binet_rhs(y, k):
    x, yy, z, vx, vy, vz = y
    r2 = x * x + yy * yy + z * z
    q = k / (r2 * r2 * np.sqrt(r2))
    return np.stack([vx, vy, vz, q * x, q * yy, q * z])


def operations():
    rows = {}
    cases = {
        'binet (production)': (binet_rhs, 6, 1),
        'geodesic BL': (geodesic_rhs, 5, 2),
        'hamilton BL': (hamilton_rhs, 5, 2),
        'hamilton Kerr-Schild': (schild_rhs, 6, 1),
        'mino, pole-free': (mino_rhs, 9, 3),
    }
    for name, (rhs, size, extra) in cases.items():
        Count.tally = {}
        rhs(np.array([Count() for _ in range(size)], dtype=object), *[Count() for _ in range(extra)])
        rows[name] = dict(state=size, **{k: Count.tally.get(k, 0) for k in ('add', 'mul', 'div', 'sqrt', 'trig')})
    return rows


if __name__ == '__main__':
    for name, row in operations().items():
        print(name, row)
```

### `research/kerr/gpu/shaders.mjs`

```js
/**
 * Fragment shaders of the experiment. Nothing here is imported by the application.
 *
 * `production` is src/shaders/blackhole.frag.glsl, untouched. The two Kerr versions keep its disk
 * drawing and replace only the light path, so that a difference of cost is a difference of method.
 * Lengths are in GM/c^2 inside the Kerr path and in r_s outside: r_s = 2 GM/c^2.
 * Axes: scene (x, y, z) = Boyer-Lindquist (Y, Z, X), a cyclic permutation, so orientation is kept.
 */

const KERR_UNIFORMS = `
uniform float uSpin;
uniform float uStep;        // radians per step
uniform vec2 uHole;         // horizon, prograde (or only) photon orbit, in GM/c^2
uniform sampler2D uFlux;    // (T / T_max) of the relativistic disk against rin / r
`;

/** Constants of the photon that arrives from \`dir\` (scene axes) at a zero-angular-momentum observer. */
const OBSERVER = `
struct Photon { float lam; float eta; float energy; vec3 n; vec3 dn; float w; float dw; };

Photon receive(vec3 dir) {
  float a = uSpin;
  vec3 pos = 2.0 * uCamera.zxy;
  vec3 look = dir.zxy;
  float r = length(pos);
  vec3 n = pos / r;
  float s = length(n.xy);
  float a2 = a * a, r2 = r * r;
  float sigma = r2 + a2 * n.z * n.z, delta = r2 - 2.0 * r + a2;
  float A = (r2 + a2) * (r2 + a2) - a2 * delta * s * s;
  vec3 east = s > 1e-5 ? vec3(-n.y, n.x, 0.0) / s : vec3(0.0, 1.0, 0.0);
  vec3 south = cross(east, n);
  // The photon travels against the line of sight.
  float pr = -dot(look, n), pt = -dot(look, south), pp = -dot(look, east);
  float over = sqrt(A / sigma) * pp;
  float omega = 2.0 * a * r / A;
  float energy = sqrt(sigma * delta / A) + omega * s * over;
  Photon p;
  p.energy = energy;
  p.lam = s * over / energy;
  float vp = over / energy, vt = sqrt(sigma) * pt / energy;
  p.eta = vt * vt + n.z * n.z * (vp * vp - a2);
  p.n = n;
  p.dn = -(vt * south + vp * east);
  p.w = 1.0 / r;
  p.dw = sqrt(sigma * delta) * pr / energy / r2;
  return p;
}
`;

const MINO = `
struct Ray { vec2 w; vec3 n; vec3 m; float chi; };

void advance(inout Ray y, float h, float a, float lam, float K, vec3 c) {
  float a2 = a * a;
  #define AW(w) ((w) * (c.x + (w) * (c.y - c.z * (w))))
  #define AN(n) (vec3(0.0, 0.0, a2 * (n).z) - (K + 2.0 * a2 * (n).z * (n).z) * (n))
  #define DRAG(w) ((w) * (2.0 - a * lam * (w)) / (1.0 - (w) * (2.0 - a2 * (w))))
  vec2 w1 = vec2(y.w.y, AW(y.w.x));
  vec3 n1 = y.m, m1 = AN(y.n);
  vec2 wa = y.w + 0.5 * h * w1;
  vec3 na = y.n + 0.5 * h * n1, n2 = y.m + 0.5 * h * m1;
  vec2 w2 = vec2(wa.y, AW(wa.x));
  vec3 m2 = AN(na);
  vec2 wb = y.w + 0.5 * h * w2;
  vec3 nb = y.n + 0.5 * h * n2, n3 = y.m + 0.5 * h * m2;
  vec2 w3 = vec2(wb.y, AW(wb.x));
  vec3 m3 = AN(nb);
  vec2 wc = y.w + h * w3;
  vec3 nc = y.n + h * n3, n4 = y.m + h * m3;
  vec2 w4 = vec2(wc.y, AW(wc.x));
  vec3 m4 = AN(nc);
  y.chi -= a * h / 6.0 * (DRAG(y.w.x) + 2.0 * DRAG(wa.x) + 2.0 * DRAG(wb.x) + DRAG(wc.x));
  y.w += h / 6.0 * (w1 + 2.0 * w2 + 2.0 * w3 + w4);
  y.n += h / 6.0 * (n1 + 2.0 * n2 + 2.0 * n3 + n4);
  y.m += h / 6.0 * (m1 + 2.0 * m2 + 2.0 * m3 + m4);
}

// Cubic through both ends of a step.
float cubic(float p0, float p1, float d0, float d1, float f) {
  float g = 1.0 - f;
  return p0 * g * g * (1.0 + 2.0 * f) + p1 * f * f * (3.0 - 2.0 * f) + f * g * (d0 * g - d1 * f);
}
float cubicRoot(float p0, float p1, float d0, float d1) {
  float f = p0 / (p0 - p1);
  for (int i = 0; i < 2; i++) {
    float g = 1.0 - f;
    float slope = 6.0 * f * g * (p1 - p0) + d0 * g * (1.0 - 3.0 * f) + d1 * f * (3.0 * f - 2.0);
    f = clamp(f - cubic(p0, p1, d0, d1, f) / slope, 0.0, 1.0);
  }
  return f;
}
vec3 turn(vec3 n, float chi) {
  float c = cos(chi), s = sin(chi);
  return vec3(c * n.x - s * n.y, s * n.x + c * n.y, n.z);
}
// State inside a step: radius and direction, dragging included.
vec4 inside(Ray p, Ray q, float h, float f) {
  float w = cubic(p.w.x, q.w.x, h * p.w.y, h * q.w.y, f);
  vec3 n = vec3(cubic(p.n.x, q.n.x, h * p.m.x, h * q.m.x, f), cubic(p.n.y, q.n.y, h * p.m.y, h * q.m.y, f), cubic(p.n.z, q.n.z, h * p.m.z, h * q.m.z, f));
  return vec4(normalize(turn(n, mix(p.chi, q.chi, f))), w);
}
`;

const SCHILD = `
struct Ray { vec3 x; vec3 p; };

float oblate(vec3 x, float a) {
  float b = dot(x, x) - a * a;
  return sqrt(0.5 * (b + sqrt(b * b + 4.0 * a * a * x.z * x.z)));
}
void slope(vec3 x, vec3 p, float a, out vec3 dx, out vec3 dp) {
  float a2 = a * a, r = oblate(x, a), r2 = r * r;
  float iq = 1.0 / (r2 * r2 + a2 * x.z * x.z), k = 1.0 / (r2 + a2), ir = 1.0 / r;
  float r3 = r2 * r, f = 2.0 * r3 * iq;
  vec3 l = vec3((r * x.xy + a * vec2(x.y, -x.x)) * k, x.z * ir);
  float m = 1.0 + dot(l, p);
  vec3 gr = r3 * iq * vec3(x.xy, x.z * (r2 + a2) / r2);
  float fr = 6.0 * r2 * iq - 8.0 * r3 * r3 * iq * iq;
  float fz = -4.0 * r3 * a2 * x.z * iq * iq;
  float mr = dot(x.xy, p.xy) * k - 2.0 * r * dot(l.xy, p.xy) * k - x.z * p.z * ir * ir;
  vec3 mx = vec3((r * p.xy + a * vec2(-p.y, p.x)) * k, p.z * ir);
  float g = f * m, h = 0.5 * m * m;
  dx = p - g * l;
  dp = (h * fr + g * mr) * gr + g * mx;
  dp.z += h * fz;
}
void advance(inout Ray y, float h, float a) {
  vec3 x1, p1, x2, p2, x3, p3, x4, p4;
  slope(y.x, y.p, a, x1, p1);
  slope(y.x + 0.5 * h * x1, y.p + 0.5 * h * p1, a, x2, p2);
  slope(y.x + 0.5 * h * x2, y.p + 0.5 * h * p2, a, x3, p3);
  slope(y.x + h * x3, y.p + h * p3, a, x4, p4);
  y.x += h / 6.0 * (x1 + 2.0 * x2 + 2.0 * x3 + x4);
  y.p += h / 6.0 * (p1 + 2.0 * p2 + 2.0 * p3 + p4);
}
`;

/** Accuracy: exit direction (rgb) and radius of the first equatorial crossing (a), in GM/c^2. */
export const accuracy = `#version 300 es
precision highp float;
uniform vec3 uCamera;
uniform vec3 uRight, uUp, uForward;
uniform vec2 uHalf;
uniform int uMaxSteps;
${KERR_UNIFORMS}
in vec2 vUv;
out vec4 outColor;
${OBSERVER}
${MINO}
void main() {
  vec2 q = (vUv * 2.0 - 1.0) * uHalf;
  Photon ph = receive(normalize(uForward + q.x * uRight + q.y * uUp));
  float a = uSpin, K = ph.eta + ph.lam * ph.lam;
  vec3 c = vec3(a * a - K, 3.0 * ((ph.lam - a) * (ph.lam - a) + ph.eta), 2.0 * a * a * ph.eta);
  float h = uStep / sqrt(max(K, 0.0) + a * a + 1.0);
  Ray y = Ray(vec2(ph.w, ph.dw), ph.n, ph.dn, 0.0);
  float first = -1.0;
  outColor = vec4(0.0, 0.0, 0.0, -2.0);
  for (int i = 0; i < 400; i++) {
    if (i >= uMaxSteps) break;
    Ray o = y;
    advance(y, h, a, ph.lam, K, c);
    if (first < 0.0 && o.n.z * y.n.z < 0.0 && y.w.x > 0.0 && y.w.x * uHole.x < 1.0) {
      first = 1.0 / inside(o, y, h, cubicRoot(o.n.z, y.n.z, h * o.m.z, h * y.m.z)).w;
    }
    if (y.w.x * uHole.x >= 1.0) { outColor = vec4(0.0, 0.0, 0.0, first); break; }
    if (y.w.x <= 0.0) {
      vec4 e = inside(o, y, h, cubicRoot(o.w.x, y.w.x, h * o.w.y, h * y.w.y));
      outColor = vec4(e.xyz, first);
      break;
    }
  }
}`;

const between = (s, from, to) => s.slice(s.indexOf(from), s.indexOf(to));

/** Splits crossDisk so that the crossing point comes from the integrator, and Kerr replaces the shifts. */
function kerrDisk(source) {
  let disk = between(source, '// Adds the light of the disk', '// Thin reference circles');
  const swap = (from, to) => {
    if (!disk.includes(from)) throw new Error('the production shader changed: ' + from);
    disk = disk.replace(from, to);
  };
  swap('float photonL, float path, float lapseObserver,', 'vec3 hit, float lam, float path, float gain,');
  swap('  float t = abs(dy) > 1e-6 ? clamp(-p0.y / dy, -1.5, 2.5) : 0.5;\n  vec3 p = mix(p0, p1, t);', '  float t = 0.5;\n  vec3 p = hit;');
  swap('float omega = sqrt(0.5 / (r * r * r));', 'float M = 2.0 * r, omegaM = 1.0 / (M * sqrt(M) + uSpin), omega = 2.0 * omegaM;');
  swap(between(disk, '  float gravity =', '  float x = uRin / r;'), `  // u^t of a circular orbit, Bardeen et al. 1972, from 2.12-2.16.
  float q = sqrt(1.0 / M), ut = (1.0 + uSpin * q * q * q) / sqrt(1.0 - 3.0 * q * q + 2.0 * uSpin * q * q * q);
  float g = gain / (ut * (1.0 - omegaM * lam));\n`);
  swap(between(disk, '  float profile =', '  float relative'), '  float profile = texture(uFlux, vec2(x, 0.5)).r;\n');
  return disk;
}

const HEAD = (source) => source.slice(0, source.indexOf('// Adds the light of the disk')).replace('precision highp samplerCube;', `precision highp samplerCube;${KERR_UNIFORMS}`);
const MAIN = (source) => source.slice(source.indexOf('vec3 cameraRay('))
  .replace(/ {2}\/\/ The photon ring is thinner[\s\S]*?(?= {2}\/\/ Explicit gradients)/, '');
const GRID = (source) => between(source, 'float gridLine(', '// Follows the light received');

export function kerrMino(source) {
  return `${HEAD(source)}${kerrDisk(source)}${GRID(source)}${OBSERVER}${MINO}
Light trace(vec3 dir) {
  Photon ph = receive(dir);
  float a = uSpin, K = ph.eta + ph.lam * ph.lam;
  vec3 c = vec3(a * a - K, 3.0 * ((ph.lam - a) * (ph.lam - a) + ph.eta), 2.0 * a * a * ph.eta);
  float h = uStep / sqrt(max(K, 0.0) + a * a + 1.0);
  Ray y = Ray(vec2(ph.w, ph.dw), ph.n, ph.dn, 0.0);
  float gain = 1.0 / ph.energy, trans = 1.0, path = 0.0;
  vec3 color = vec3(0.0);
  for (int i = 0; i < MAX_STEPS; i++) {
    if (i >= uMaxSteps) break;
    Ray o = y;
    advance(y, h, a, ph.lam, K, c);
    if (y.w.x <= 0.0) {
      vec4 e = inside(o, y, h, cubicRoot(o.w.x, y.w.x, h * o.w.y, h * y.w.y));
      return Light(color, trans, e.yzx);
    }
    // Below the innermost photon orbit, a ray going in never comes back.
    if (y.w.x * uHole.y > 1.0 && y.w.y > 0.0) break;
    // The layer is crossed once, along the tangent at the crossing: its thickness never depends on the step.
    if (o.n.z * y.n.z < 0.0) {
      float f = cubicRoot(o.n.z, y.n.z, h * o.m.z, h * y.m.z);
      vec4 e = inside(o, y, h, f), before = inside(o, y, h, f - 0.02), after = inside(o, y, h, f + 0.02);
      vec3 hit = e.yzx * 0.5 / e.w;
      float r = length(hit);
      if (r > uRin && r < uRout) {
        vec3 along = normalize(after.yzx / after.w - before.yzx / before.w);
        vec3 half_ = along * min(5.0 * uThickness * r / max(abs(along.y), 1e-3), 0.5 * r);
        path = distance(uCamera, hit);
        crossDisk(hit - half_, hit + half_, 0.0, hit, ph.lam, path, gain, color, trans);
        if (trans < 0.004) break;
      }
    }
  }
  return Light(color, 0.0, vec3(0.0, 1.0, 0.0));
}
${MAIN(source)}`;
}

export function kerrSchild(source) {
  return `${HEAD(source)}${kerrDisk(source)}${GRID(source)}${OBSERVER}${SCHILD}
Light trace(vec3 dir) {
  Photon ph = receive(dir);
  // Time-reversed photon in a hole of opposite spin: regular at the horizon.
  float a = -uSpin, lam = -ph.lam, r = 1.0 / ph.w, delta = r * r - 2.0 * r + a * a;
  float s = max(length(ph.n.xy), 1e-4);
  vec3 n = ph.n, east = vec3(-n.y, n.x, 0.0) / s, south = cross(east, n);
  float pr = (2.0 * r - a * lam - ph.dw * r * r) / delta, pth = dot(ph.dn, south);
  // Gradient basis of (r, theta, phi) in the oblate coordinates.
  vec3 x = vec3(r * n.x - a * n.y, r * n.y + a * n.x, r * n.z);
  vec3 er = n, et = vec3(x.xy * n.z / s, -r * s), ep = vec3(-x.y, x.x, 0.0);
  float det = dot(er, cross(et, ep));
  vec3 p = (pr * cross(et, ep) + pth * cross(ep, er) + lam * cross(er, et)) / det;
  Ray y = Ray(x, p);
  float gain = 1.0 / ph.energy, trans = 1.0, far = max(4.0 * uRout, r * 1.2), path = 0.0;
  vec3 color = vec3(0.0), p0 = 0.5 * x.yzx;
  for (int i = 0; i < MAX_STEPS; i++) {
    if (i >= uMaxSteps) break;
    float rr = oblate(y.x, a);
    advance(y, uStep * rr, a);
    float now = oblate(y.x, a);
    if (now > far && now > rr) return Light(color, trans, normalize(y.p).yzx);
    if (now < uHole.y && now < rr) break;
    vec3 p1 = 0.5 * y.x.yzx;
    if (min(rr, now) < 2.0 * uRout) {
      path = distance(uCamera, p1);
      float dy = p1.y - p0.y;
      vec3 hit = p0.y * p1.y < 0.0 ? mix(p0, p1, -p0.y / dy) : 0.5 * (p0 + p1);
      crossDisk(p0, p1, 0.0, hit, ph.lam, path, gain, color, trans);
      if (trans < 0.004) break;
    }
    p0 = p1;
  }
  return Light(color, 0.0, vec3(0.0, 1.0, 0.0));
}
${MAIN(source)}`;
}

/** The present shader, with or without the extra rays near the photon ring. */
export const production = (source, ring = true) => (ring ? source : source.replace('uLensing > 0.5 && critical <', 'false && critical <'));
```
