# Découpage de SINGULARITY II

> Proposition. La phase B ne commence qu'après la revue de ChatGPT et la validation explicite du fondateur. Toute modification de la feuille de route générale reste au fondateur.

```mermaid
flowchart LR
  A[A. FOUNDATIONS<br/>faite, à valider] --> B[B. KERR<br/>physique et tests]
  B --> C[C. ACCRETION<br/>E-17]
  B --> D[D. VISUALIZATION<br/>shader]
  C --> D --> E[E. DISCOVERY<br/>interface, Atlas]
```

## B. KERR

| | |
| --- | --- |
| **Livrables** | `physics/units.ts`, `physics/kerr/` (métrique, orbites, observateurs, trajets, ombre), valeurs de référence figées, fiches de modèle et sources au registre |
| **Dépend de** | Validation des conventions et de la méthode |
| **Risques** | Facteur deux entre unités ; dérivation sans pôle non relue |
| **Acceptation** | Tous les tests « Physique » et « Numérique » de [VALIDATION.md](VALIDATION.md), à 2, 8, 23 et 60 r_s. Aucune image modifiée |
| **Visible par le visiteur** | Rien |

## C. ACCRETION

| | |
| --- | --- |
| **Livrables** | Profil de Page et Thorne, rendement selon le bord et le spin, table pour le shader, température affichée, formule et textes, comparaisons avant et après |
| **Dépend de** | B |
| **Risques** | L'image actuelle change même à spin nul : liseré interne plus sombre, disque externe plus clair |
| **Acceptation** | Tests du disque ; les huit comparaisons de [DISK_PROFILE.md](../DISK_PROFILE.md) **validées par le fondateur**. E-17 se ferme ici, pas avant |
| **Visible** | Oui, à spin nul |

## D. VISUALIZATION

| | |
| --- | --- |
| **Livrables** | `kerr.frag.glsl`, disque traversé au point exact, bord de l'ombre lissé, repli, préréglages, comparaison du shader à la double précision |
| **Dépend de** | B, C, et **une mesure sur la RTX** |
| **Risques** | Compilation sous Direct3D ; cartes intégrées ; éclat du disque à spin élevé |
| **Acceptation** | Zéro rayon mal classé ; centile 99 sous un demi-pixel ; 19 vues de référence identiques au bit près pour le shader actuel ; 60 images par seconde sur la RTX en 3440 × 1440, mesurées |
| **Visible** | Derrière `#debug` seulement |

## E. DISCOVERY

| | |
| --- | --- |
| **Livrables** | Curseur, repères, comparaison, articles, trois niveaux, deux langues, Open Knowledge |
| **Dépend de** | D |
| **Risques** | Transformer AETHER en calculateur |
| **Acceptation** | 49 scénarios et les nouveaux ; accessibilité ; validation artistique du fondateur |

## Spécifications de l'expérience (phase E, rien n'est développé)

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

## Extensions : hors de la v0.3.0

| Extension | Difficulté | Proposition |
| --- | --- | --- |
| Étoiles ponctuelles, avec éclat amplifié | Moyenne : faisceaux de rayons, James et al. A.2 | 0.3.x, indépendante de Kerr |
| Retard de la lumière | Faible à moyenne : une variable de plus | 0.3.x |
| Aberration et décalage d'une caméra en mouvement | Moyenne : la mathématique est prête, l'expérience ne l'est pas | Version ultérieure |
| Chute libre jusqu'à l'horizon | Forte : autre observateur, Kerr-Schild | Version ultérieure |
| Étoiles à neutrons, pulsars | Forte : surface, atmosphère, magnétisme. **Un autre objet, pas une option de celui-ci** | Un module à part |

**Écart avec la feuille de route actuelle** : `docs/ROADMAP.md` place les cinq en 0.3.0. Les y laisser retarderait Kerr et le disque. **Décision du fondateur.** La feuille de route générale n'a pas été modifiée sur ce point.

## Recommandations pour la phase B

1. Faire relire la dérivation sans pôle par ChatGPT, puis par un physicien si possible.
2. Commencer par `units.ts` et ses tests, avant toute formule.
3. Figer les valeurs de `research/kerr` dans un fichier, et ne plus y toucher pour faire passer un test.
4. Ne rien montrer dans l'interface.
5. Mesurer sur la RTX sans attendre la phase D : le résultat peut changer les préréglages.
