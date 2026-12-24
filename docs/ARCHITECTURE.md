# Architecture

## Vue d'ensemble

```
App
├── Stage (une seule toile WebGL, conservée quand on change de module)
│   ├── SkyLoader ........ étoiles + Voie lactée → carte cubique HDR
│   ├── CameraDriver ..... lit OrbitRig, écrit la caméra et `view`
│   ├── <bundle.Scene/> .. la scène du module actif
│   ├── AdaptiveResolution  mode automatique seulement
│   └── PostProcess ...... halo, tons, vignettage, grain, sortie écran
├── Intro / Approach
└── Shell (intentions, dock, mesures, panneau, annotations, visite, conseils)
    ├── Contemplation ....... remplace tout le reste quand elle est active
    └── Explorer, Aide, Paramètres (par-dessus la scène)
```

| Dossier | Contenu |
| --- | --- |
| `src/data` | Registres : sources, corrections, ressources, paquets livrés, méthodes ; lecture du catalogue d'étoiles |
| `tools` | Greffon des avis de licence, en-têtes de sécurité recommandés |
| `src/core` | Logique sans React : caméra, qualité, post-traitement, audio, physique commune, registre des modules |
| `src/scenes` | Composants R3F communs à tous les modules |
| `src/shaders` | GLSL ES 3.00 |
| `src/modules/<nom>` | Un module complet : scène, panneau, contenu, physique, état |
| `src/knowledge` | Savoir, sans React : unités, mesures, comparaisons, formules, Atlas |
| `src/components` | `ui` (briques), `knowledge` (explications), `guide` (visite, conseils), `contemplation`, `intro`, `shell` |
| `src/stores` | Zustand : `settings` (persisté, dont le niveau), `session`, `stage`, `modules`, `atlas`, `explain`, `guide` (visite et conseils, persisté sous `aether.guide`) ; `navigation` porte toutes les actions de navigation et la contemplation ; `journey` enchaîne introduction, approche et exploration |
| `src/hooks`, `src/i18n`, `src/styles` | Comme leur nom l'indique |
| `scripts` | Préparation des données, hors application |
| `tests/unit`, `tests/e2e` | Vitest ; Playwright sur le build |

## Ajouter un module

1. Créer `src/modules/<nom>/index.ts` qui exporte par défaut un `ModuleBundle` : profil de caméra, unité, repères de zoom, `Scene`, `Panel`, `Telemetry`, `Annotations`, `DockControls`, `shortcuts`, `vistas` (quatre vues au moins), et si possible `labels`, `experimentTip`, `clearMarks`, `live` (valeurs pour les formules) et `locate` (montrer un concept).
2. Lui donner un `load` dans `src/core/modules/registry.ts`.

3. Écrire ses explications dans l'Atlas : voir [EDUCATION.md](EDUCATION.md).

L'interface commune n'a rien d'autre à savoir. Le module devient un fichier JavaScript séparé, téléchargé à la première ouverture.

## Où vit l'état

- **Préférences** (langue, qualité, mouvement, volume) : `settings`, dans `localStorage` sous `aether.settings`, versionné.
- **Session** (phase, panneau, son, interface visible) : `session`.
- **Paramètres du module** : son propre store.
- **Ce qui change à chaque image** : objets simples hors de React (`rig`, `view`, `postSettings`). La télémétrie et les annotations lisent `view` et écrivent directement dans le DOM.

## Explications

Une infobulle appartient au bouton qui l'ouvre (`Explain`) et s'affiche par un portail dans `body`. Un seul identifiant ouvert est partagé (`explain`), si bien que rien d'autre ne se redessine. Le panneau latéral montre soit le module, soit l'Atlas, à la même place : passer de l'un à l'autre ne déplace pas la scène. Le module reste monté, masqué, pour garder son onglet et son défilement.

Chargement : la scène et l'interface sont des fichiers séparés, l'interface arrivant pendant l'introduction. KaTeX et ses polices ne sont téléchargés qu'à la première formule ; en attendant, ou en cas d'échec, la formule est écrite en texte.

## Caméra

`OrbitRig` a quatre modes : libre, vol, rotation et **voyage** (`TourPath`). Le voyage est une courbe de Catmull-Rom fermée en azimut, inclinaison et logarithme de la distance : position et vitesse sont continues. Il rejoint la caméra en 14 s depuis n'importe où. Toute action de l'utilisateur rend la main sur-le-champ ; `rig.listen` ne signale que ces actions-là, ce qui sert à la visite comme à la contemplation.

## Une image

1. `CameraDriver` avance `OrbitRig` et publie la projection dans `view`.
2. La scène dessine en HDR (demi-flottants) dans une cible à résolution variable.
3. `PostPipeline` : lissage des bords, pyramide de halo, tons ACES, vignettage, grain, sortie sRGB.

### Tracé de rayons

Un seul triangle plein écran. Pour chaque pixel : passage du repère local de l'observateur aux coordonnées, saut analytique jusqu'à une sphère englobante, intégration RK4 à pas proportionnel au rayon, accumulation du disque, puis lecture du ciel dans la direction de sortie. Près de l'anneau de photons, plus fin qu'un pixel, sept rayons supplémentaires sont tracés. Le détail physique est dans [SCIENCE.md](SCIENCE.md).

### Qualité

| | Basse | Moyenne | Haute | Ultra |
| --- | --- | --- | --- | --- |
| Densité de pixels maximale | 1 | 1,25 | 1,5 | 2 |
| Échelle de rendu | 0,6 | 0,8 | 1 | 1 |
| Pas du rayon (fraction de r) | 0,20 | 0,15 | 0,11 | 0,08 |
| Pas maximaux | 72 | 110 | 150 | 220 |
| Face du ciel (texels) | 1024 | 1024 | 1536 | 2048 |

« Automatique » prend le niveau Haute et fait varier l'échelle de rendu entre 0,4 et 1 selon la fréquence mesurée.

## Robustesse

- `detectWebGL` vérifie WebGL 2 et les cibles flottantes avant de charger la scène.
- Contexte perdu : message, puis nouvelle toile et nouveau ciel à la restauration.
- `ErrorBoundary` autour de l'application : un message et un bouton de rechargement plutôt qu'un écran noir.
- `useDisposable` lie chaque ressource GPU à la vie d'un composant. Le test de bout en bout compte textures et programmes après plusieurs changements de qualité.

## Tests

- **Unitaires** : physique contre valeurs connues, intégrateur contre la solution exacte, placement des annotations, caméra, formats, parité français-anglais, sources.
- **De bout en bout** : parcours complet, clavier et souris, mouvement réduit, taille de l'ombre rendue contre la théorie, position des étoiles, fuites GPU, perte de contexte, petit écran tactile.
- **Savoir** : registre complet, conversions, comparaisons, proportions, valeurs extrêmes, formules évaluées et comparées à la physique, liens de l'Atlas, recherche, persistance du niveau.
- L'adresse `#debug` expose `window.aether` (caméra, vue, paramètres). C'est ce qu'utilisent ces tests.

## Version

**Une seule source** : `version` et `release` (nom, phase) dans `package.json`. `tools/build-info.ts` y ajoute, au moment du build ou du lancement du serveur, le commit, l'état des fichiers, la date et la nature du build. Vite écrit le tout dans l'application (`__BUILD__`), et `src/core/version.ts` le donne aux composants. Aucun serveur, aucune dépendance.

| Étape | Numéro | Affichage permanent |
| --- | --- | --- |
| Développement | `0.3.0-dev.6` | « Version de développement • v0.3.0-dev.6 » |
| Candidate | `0.3.0-rc.1` | « Version candidate • v0.3.0-rc.1 » |
| Stable | `0.3.0` | Aucun. Dans Paramètres seulement |

**Le nombre après `dev` est le rang de la livraison dans le cycle.** Pour la 0.3.0, cinq ont été enregistrées avant l'affichage : A, B, B.1, C.1 et C.2. C.2.1 est donc la sixième. Il avance d'un pas par livraison, à la main, juste avant son commit :

```bash
npm run release -- dev "ACCRETION C.2.2"
```

Un test, un build, un rechargement ou un serveur ne l'avancent jamais. **Deux builds de la même étape se distinguent par le commit**, et « modifié depuis » signale des fichiers non enregistrés.

- **Sans Git, ou dans un dossier copié dans un autre dépôt** : commit « non disponible », jamais deviné. Un hébergeur peut le donner par `AETHER_COMMIT` ; GitHub le fait déjà. Un dépôt sans historique suffit.
- **Nature du build** : serveur, local, intégration continue (`CI`), prévisualisation (`AETHER_BUILD=preview`).
- **Build reproductible** : `SOURCE_DATE_EPOCH` fixe la date.
- **Comparer des images** : les valeurs qui changent portent `data-build`, ce qui permet de les masquer.
- L'application ne prétend pas connaître une version plus récente : elle ne demande rien à personne.

## Son

`src/core/audio` ne connaît ni React ni les réglages ; `src/hooks/useSound.ts` l'y relie. La musique appartient à toute l'application : son catalogue est `src/data/music.ts`, et `tools/music.ts` décide quels morceaux un build contient (module virtuel `virtual:aether-music`). Un module déclare son ambiance dans `soundscape` (`ModuleBundle`), avec des adresses de `src/data/recordings.ts`. L'interface annonce ses gestes par `sign('open')`, sans savoir si quelqu'un écoute. Détail dans [AUDIO.md](AUDIO.md) ; production dans `tools/score`.

## Traçabilité et Open Knowledge

`src/knowledge/trace.ts` lit les liens dans les textes, les formules, les unités, les modèles et les corrections, et répond à deux questions : qui cite cette source, et qui s'appuie sur ce modèle. Il ne garde rien en double. Un module déclare ses propres affirmations dans `claims` (`ModuleBundle`) : Open Knowledge n'a pas de cas particulier.

`src/components/library` est un dialogue plein écran, chargé à la première ouverture. Il ne crée aucune ressource graphique et ne touche pas à la scène.

**Ajouter un module** : une entrée dans `MODULES`, ses modèles dans `src/knowledge/models.ts`, ses affirmations dans `claims`, ses sources dans `src/data/sources.ts`. Les tests signalent ce qui manque.

`tools/notices.ts` est un greffon de build : il relève les paquets livrés et compare avec `THIRD_PARTY_NOTICES`.
