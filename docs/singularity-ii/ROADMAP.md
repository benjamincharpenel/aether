# Découpage de SINGULARITY II

> Phases A et B terminées. La phase C est coupée en deux : C.1, le modèle, est validée : [ACCRETION.md](ACCRETION.md). **C.2, l'image, est terminée et à valider** : [ACCRETION_VISUAL.md](ACCRETION_VISUAL.md). **C.2.1**, la finalisation technique, est terminée : [C21.md](C21.md). **D.1**, le calcul de Kerr dans le shader, est validée comme étape de diagnostic le 24 décembre 2026 : [KERR_D1.md](KERR_D1.md). **RESONANCE 0** s'intercale avant D.2 : [AUDIO.md](../AUDIO.md). **D.2** et **D.3** sont validées : [KERR_D2.md](KERR_D2.md), [KERR_D3.md](KERR_D3.md). **D.3.1** est terminée et à valider : [KERR_D31.md](KERR_D31.md). Depuis le 24 décembre 2026, aucune mesure sur les machines du fondateur ne la conditionne : elles se font juste avant le déploiement ([RELEASE_CHECKLIST.md](../RELEASE_CHECKLIST.md)).

```mermaid
flowchart LR
  A[A. FOUNDATIONS<br/>validée] --> B[B. KERR<br/>validée]
  B --> C[C. ACCRETION<br/>validée]
  B --> D[D. VISUALIZATION<br/>D.3.1 à valider]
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
| **Acceptation** | Tests du disque ; les huit comparaisons de [DISK_PROFILE.md](../DISK_PROFILE.md) **validées par le fondateur**. E-17 fermé le 24 décembre 2026 |
| **Visible** | Oui, à spin nul |

## D. VISUALIZATION

| | |
| --- | --- |
| **Livrables** | `kerr.frag.glsl`, disque traversé au point exact, bord de l'ombre lissé, repli, préréglages, comparaison du shader à la double précision |
| **Dépend de** | B, C, et leur validation technique |
| **Risques** | Compilation sous Direct3D ; cartes intégrées ; éclat du disque à spin élevé |
| **Acceptation** | Zéro rayon mal classé ; centile 99 sous un demi-pixel ; 19 vues de référence identiques au bit près pour le shader actuel ; coût comparé à l'actuel en rendu logiciel, annoncé comme tel. **Avant publication seulement** : 60 images par seconde sur la RTX en 3440 × 1440, mesurées |
| **Visible** | Derrière `#debug` jusqu'à D.2 ; dans l'application depuis D.3 |

**Découpage**

| Étape | Contenu | État |
| --- | --- | --- |
| **D.1** | Trajets, événements, verdict, décalage de fréquence et flux dans le shader ; validation face au processeur ; accès de diagnostic | Validée comme diagnostic, avec E-24 corrigé |
| **D.2** | **D'abord le scintillement de l'anneau** : anneau et contours lissés, stables en mouvement ; doute du verdict visible dans le mode diagnostic ; compilation refusée et repli ; trois traitements de l'éclat, à comparer sur images | Validée, traitement AETHER par défaut : [KERR_D2.md](KERR_D2.md) |
| **D.3** | Moteur de Kerr au cœur de l'application ; curseur Rotation ; bord du disque ; repères, mesures et textes qui suivent la rotation ; E-24 consolidé, E-27 | Validée : [KERR_D3.md](KERR_D3.md) |
| **D.3.1** | Contre-expertise : scintillement et convergence refaits, états du moteur, E-24 et E-27 élargis, E-28, noms des commandes, textes | Terminée, à valider : [KERR_D31.md](KERR_D31.md) |

**Trois traitements visuels à comparer**, demandés par le fondateur. Mêmes calculs physiques pour les trois, mêmes vues, mêmes spins (0 ; 0,5 ; 0,9 ; 0,998 ; −0,9) :

| Traitement | Principe | Ce qu'il faut dire au visiteur |
| --- | --- | --- |
| 1. Exposition fixe | Celle d'aujourd'hui, quel que soit le spin | Rien de plus. À 0,998, le disque devient presque illisible : c'est le point à étudier |
| 2. Exposition photographique adaptative | Comme un appareil photo : elle suit la lumière reçue, avec une loi écrite et des bornes | L'éclat d'une vue à l'autre ne se compare plus |
| 3. Interprétation artistique AETHER | Une compression des contrastes choisie, propre à AETHER | Choix artistique, réglable, séparé du modèle |

À fournir pour chacun : les images, la courbe appliquée, ce qu'elle fait à un point de référence, et la phrase de l'onglet Modèle. L'intervention artistique vit après le calcul, jamais dedans. **Fait en D.2 ; choix du fondateur : AETHER par défaut, les deux autres offerts.**

**E-22 est résolu** (C.2.1) : la hauteur au-dessus de l'horizon est une donnée, Δ est un produit, et un bord que l'arrondi cache est rendu comme un encadrement. Le shader de D devra suivre la même règle en simple précision.

**Contraintes héritées de la phase B** : observateur statique, et non le ZAMO du prototype ; mêmes conventions que `observer.ts` et `rays.ts` ; trigonométrie en polynômes ; si un rayon est arrêté tôt grâce au verdict, le décider par le côté de la barrière et jamais par le signe d'un potentiel presque nul, avec une tolérance refaite pour la simple précision ; pas raccourci près du bord interne à spin élevé ; passage dans le plan cherché *avant* d'arrêter le rayon ; rayon non résolu signalé, jamais peint en noir sans le dire ; toutes les images du disque, et non la première seulement.

## E. DISCOVERY

| | |
| --- | --- |
| **Livrables** | Curseur, repères, comparaison, articles, trois niveaux, deux langues, Open Knowledge |
| **Dépend de** | D |
| **Risques** | Transformer AETHER en calculateur |
| **Acceptation** | 49 scénarios et les nouveaux ; accessibilité ; validation artistique du fondateur |

## Spécifications de l'expérience (phase E)

> D.3 a déjà livré le curseur, ses six rotations remarquables, le retour à zéro, les repères et les articles de base. **Restent à faire ici** : la comparaison avant et après, le schéma de l'entraînement, et les questions du niveau Découverte qui n'ont pas encore leur article.

**Lumière de retour, à dire au visiteur à rotation élevée.** Référence : Li, Zimmerman, Narayan et McClintock 2005, arXiv astro-ph/0411583, partie 3.1 lue. 1,7 % de l'énergie émise revient sur le disque à spin nul, 27 % à 0,9999. AETHER retrouve 1,68 % et 24,6 %, sans réémission. Ne jamais mélanger énergie et nombre de photons, ni première interception et disque transparent : [ACCRETION_VISUAL.md](ACCRETION_VISUAL.md), § 8.

**Le curseur s'appelle « Rotation du trou noir », pas « spin ».** De « contraire au disque » à « presque maximale », avec le nombre pour qui l'ouvre. À zéro, on est exactement dans l'AETHER d'aujourd'hui. **Pas de choix « Schwarzschild ou Kerr » pour un visiteur** : c'est la même famille, zéro en est un cas. Le nom des modèles vit au niveau Expert et dans l'onglet Modèle.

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

**Décision du fondateur, 22 décembre 2026 : les cinq sont hors de la v0.3.0.** `docs/ROADMAP.md` est à jour.

## Préparation de la phase C, sans développement

1. **Point de départ** : `orbits.ts` donne déjà E, L et Ω, vérifiés par trois voies.
2. **À écrire** : le flux de Page et Thorne (forme fermée et intégrale), le rendement selon le bord, la table du profil, la température affichée.
3. **Références déjà figées** : Luminet 1979 (9,55 et 1,146 × 10⁻⁴), Thorne 1974 (0,00498 ; 0,0570 ; 0,302), les trois écarts d'E-17 calculés trois fois.
4. **Ordre** : les nombres d'abord, l'image ensuite. L'image à spin nul changera : liseré interne plus sombre, disque externe plus clair.
5. **Décidé** : les huit configurations de comparaison sont arrêtées dans [DISK_PROFILE.md](../DISK_PROFILE.md), à exposition identique, avec une série qui isole le profil thermique.
6. **À remplacer** : le test « moins de 1 % au-delà d'un certain rayon », qui n'est vrai que très loin, par une loi de décroissance.

**Les points 1 à 4 et 6 sont faits en C.1.** Préparation de C.2 : [ACCRETION.md](ACCRETION.md), § 13.
