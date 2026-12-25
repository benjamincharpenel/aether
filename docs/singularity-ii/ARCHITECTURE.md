# Architecture cible

> Proposée en phase A. **La partie « physique » est réalisée en phase B**, sans rien brancher sur l'image. Les écarts sont signalés.

## Principe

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

## Arborescence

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

## Ce que la phase B a réellement créé

```
src/modules/singularity/physics/
  units.ts            types distincts, passages, contrôle des entrées
  kerr/
    metric.ts         métrique et son inverse, horizon, limite statique, distance propre
    orbits.ts         orbites, dernière orbite stable, décalage de fréquence, énergie de liaison
    observer.ts       statique et ZAMO, tétrades, photon reçu, aller et retour, axes de la scène
    rays.ts           trajets, événements ordonnés, statut « non résolu »
    shadow.ts         barrière unique, verdict à trois issues, bord de l'ombre
tests/unit/
  kerr-units.test.ts, kerr.test.ts, kerr-rays.test.ts, kerr-review.test.ts
  fixtures/kerr-gold.json   336 rayons en trente chiffres, figés
research/kerr/b/      références, matrice, shader de diagnostic, comparaisons
```

**Déplacé en C.2** : `units.ts`, `orbits.ts` (devenu `kerrOrbits.ts`) et `accretion/` vivent dans `src/core/physics`, car l'image *et* les formules de l'Atlas s'en servent.

**Ajouté en C.1**, isolé de la même façon :

```
src/modules/singularity/
  physics/accretion/
    pageThorne.ts     bord interne, flux sans dimension
    disk.ts           le même disque en unités SI
  rendering/
    diskTable.ts      table pour le futur shader ; ne connaît ni three.js ni React
research/kerr/c/      références, comparaisons, shader de diagnostic, figures
```

| Écart avec la proposition | Raison |
| --- | --- |
| `mino.ts` s'appelle `rays.ts` | Le nom dit ce que l'on obtient, pas la variable employée |
| Pas d'interface `Spacetime` commune à Schwarzschild et Kerr | À spin nul, Kerr *est* Schwarzschild, et les tests le comparent au moteur actuel. Une interface sans second usage aurait été une abstraction de trop |
| **B.1** : le verdict a trois issues, `escaped`, `captured`, `undecided`, et dit si le rayon va vers la barrière | « Indécidable » est une réponse, comme « non résolu » pour un rayon suivi. L'appelant doit la traiter : le type l'y oblige |
| **B.1** : un troisième repère, `principal`, dans `observer.ts` | Le seul où le bord de l'ombre se cherche sans exception. Interne, jamais une caméra |
| **B.1** : `trace` refuse un départ hors de ses frontières | Une erreur de l'appelant ne doit pas ressembler à un rayon difficile |
| L'énergie est dans `orbits.ts` | Une seule fonction. Le reste appartient à la phase C |
| Le shader de diagnostic est dans `research/` | Il n'appartient pas à l'application. Il deviendra le cœur du shader de la phase D |

**Phase D.1** :

```
src/shaders/
  kerr-rays.glsl      trajets, verdict, événements : le double de rays.ts et shadow.ts
  kerr-gas.glsl       décalage de fréquence et flux du disque
  kerr.frag.glsl      l'image de diagnostic ; blackhole.frag.glsl n'est pas touché
src/modules/singularity/
  rendering/kerrView.ts     l'observateur, en double précision, pour le shader
  rendering/kerrShader.ts   assemble le shader, prend la texture du disque dans celui en service
  KerrMaterial.ts           chargé à la demande
  diagnostic.ts             le spin demandé par la console, ou rien
research/kerr/d/      validation, spin nul, images, figures
```

**Phase D.2** :

```
src/modules/singularity/rendering/
  brightness.ts      lois des trois traitements de l'éclat, neutres par défaut
  LightMeter.ts      compile hors de l'image, dit si la carte refuse ; mesure la lumière
research/kerr/d2/    lissage, mouvement, planches
```

Le bord de l'ombre vient du même verdict que D.1 : `gap` s'y annule. `kerr-rays.glsl` reste le fragment vérifié et dessiné.

**Phase D.3**, le moteur de Kerr devient celui de l'application :

```
src/core/brightness.ts      les trois traitements, partagés par la préférence et le moteur
src/modules/singularity/
  engine.ts                 quel moteur dessine, et la rotation que l'on a le droit de mesurer
  diskEdge.ts               bord demandé, bord appliqué
  labels.ts                 place des repères, image par image
  useSeen.ts                ombre et horloge, d'où l'on est
  physics/kerr/measures.ts  ce qui se dit d'un trou noir en rotation, et le contour de l'ombre
  panel/Rotation.tsx        le curseur
research/kerr/d3/           compteur, rayons indéterminés, convergence, scintillement
```

```mermaid
flowchart LR
  C[Curseur Rotation] --> S[store : spin demandé]
  S --> E{engine.ts}
  E -->|Kerr prêt| K[KerrMaterial : image]
  E -->|en préparation, refusé, absent| B[BlackHoleMaterial : image sans rotation]
  E -->|activeSpin| M[mesures, repères, formules]
```

**Garde-fou.** Celui des phases B à D.2, qui tenait Kerr hors de l'application, est retiré, comme prévu. Un autre le remplace : hors du curseur et du moteur, aucun fichier ne lit la rotation *demandée* ; tout part de celle qui est *dessinée*.

## Interfaces proposées

*Texte de la phase A. Les noms réels sont ceux du code.*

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

## Comparer le processeur et la carte graphique

Aujourd'hui, le double TypeScript est testé, mais **le shader ne l'est que par la taille de l'ombre**. Le prototype montre mieux : un shader de diagnostic écrit la direction de sortie et le rayon de passage dans une texture flottante, relue et comparée rayon par rayon. À reprendre en phase D, comme scénario de bout en bout.

## Duplication

La texture du disque, l'opacité et la grille du ciel sont communes aux deux shaders. GLSL n'a pas d'inclusion ici. Deux voies :

| Voie | Pour | Contre |
| --- | --- | --- |
| **A. Fragments assemblés** (`disk.glsl`, `sky.glsl`) importés par les deux | Une seule vérité | Touche au shader de production |
| B. Deux fichiers complets | Aucun risque pour l'existant | 150 lignes en double |

**Proposition** : A, en phase D, à une condition vérifiable. `research/reference/capture.mjs --check` redessine 19 vues : elles doivent rester **identiques au bit près**.

## Effets sur le reste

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

## Retour en arrière

1. **Spin nul par défaut** : le shader actuel dessine, inchangé, tant que l'on ne touche pas au curseur.
2. **Compilation refusée** : retour au shader actuel, spin remis à zéro, une phrase à l'écran.
3. **Une constante** pour masquer le curseur sans retirer le code.
4. **Retrait complet** : supprimer `physics/kerr`, `KerrMaterial.ts` et `kerr.frag.glsl`. Rien d'autre n'en dépend.
