# Système pédagogique

Comprendre sans rien savoir au départ, approfondir sans changer d'application. Ce système est commun à tous les modules.

> **« L'émerveillement précède la connaissance. »**

On part d'une question (« Pourquoi le centre est-il noir ? »), jamais d'un chapitre. Au niveau Découverte, chaque phénomène porte la sienne.

## Trois niveaux

| Niveau | Pour | On y trouve |
| --- | --- | --- |
| **Découverte** (par défaut) | Tout le monde | Mots simples, comparaisons, nombres en toutes lettres, termes liés à leur définition. Les formules restent derrière un bouton |
| **Passionné** | Qui veut des chiffres | Données, formules principales, liens entre phénomènes |
| **Expert** | Qui veut vérifier | Toutes les équations, hypothèses, constantes, méthode de calcul, limites numériques |

Le niveau est une préférence globale (`useSettings`, `level`), enregistrée avec les autres. On le change en haut du panneau ou dans les Paramètres. Il n'agit que sur du texte : un test vérifie qu'aucune texture, aucun programme ni aucune cible GPU n'est créé quand on en change ou qu'on ouvre une définition.

## Vue d'ensemble

```
src/knowledge/            aucune dépendance à React ni au rendu
├── units.ts              registre des unités, constantes et notations
├── measure.ts            valeur + sens → écriture et conversions
├── references.ts         objets familiers
├── compare.ts            comparaisons et phrases
├── scale.ts              géométrie des figures
├── formulas.ts           symboles, formules, calcul avec les valeurs actuelles
└── atlas/                articles, recherche

src/components/knowledge/ interface
├── Explain, ExplainPopover   infobulle de n'importe quel mot ou valeur
├── Quantity, MeasureRow      valeur expliquée, ligne de tableau, comparaisons
├── Terms, Passages           texte avec liens, étiquettes de preuve, sources
├── Formula                   équation interactive (KaTeX, chargé à la demande)
├── Figures                   tailles à l'échelle
├── Atlas                     encyclopédie du panneau
└── LevelPicker
```

## Atlas

Un article (`AtlasEntry`) porte un titre, des synonymes, une phrase simple, des paragraphes pour chaque niveau, des formules, des articles liés. Les unités deviennent des articles automatiquement.

- **Une seule source de texte.** Le panneau de SINGULARITY et les annotations 3D affichent les articles de l'Atlas. Ils n'ont pas de version à eux.
- **Deux langues côte à côte** dans le même appel (`calculated([...], 'français', 'english')`), avec une étiquette et des sources communes : elles ne peuvent pas diverger.
- **Étiquettes.** Tout ce qui pourrait être vrai ou faux est `observed`, `calculated`, `hypothesis`, `artistic` ou `approximation`. Une définition ou une convention n'en porte pas (`definition`).
- **Liens** : `[[identifiant|mots]]`. Hors de l'Atlas, ils ouvrent l'infobulle ; dans l'Atlas, ils mènent à l'article.
- **Recherche** : instantanée, sans accents ni majuscules, par titre, synonyme ou symbole, dans les deux langues. Les symboles respectent d'abord la casse : `G` n'est pas `g`.

## Formules

Une formule est un gabarit où `<X>` désigne un symbole. Le même gabarit donne l'écriture littérale et l'écriture chiffrée. Un test évalue chaque gabarit et compare le résultat à la valeur affichée ; un autre compare ces valeurs aux fonctions qui dessinent la scène.

Les valeurs viennent du module actif (`ModuleBundle.live`). Sans module, un exemple est utilisé et annoncé comme tel.

Une loi qui ne vaut que sans rotation est marquée `atRest`. Si le trou noir de la scène tourne, elle reste lisible, le dit, et n'affiche aucune valeur.

## Utiliser le système dans un nouveau module

1. **Afficher une valeur** : `<MeasureRow label="…" entry="lightYear" measure={{ aspect: 'distance', si: metres }} compared />`. Unité, infobulle, conversions et comparaisons suivent.
2. **Écrire les explications** dans `src/knowledge/atlas/`, jamais dans le module : ajouter l'identifiant à `CONCEPT_IDS`, puis l'article. TypeScript exige les trois niveaux et les deux langues.
3. **Les afficher** : `<Passages items={ATLAS[id].levels[level]} />` et `<Formulas {...ATLAS[id].formulas} />`.
4. **Localiser dans la scène** : fournir `locate(entry)` dans le `ModuleBundle`. L'Atlas affiche alors « Montrer dans la scène ».
5. **Calculer les formules** : fournir `live`. Un module qui a d'autres grandeurs étend `LiveValues` et `SYMBOLS`.
6. **Étiqueter les objets 3D** : entourer le texte d'une annotation avec `<Explain entry="…">`.
7. **Comparer à d'autres objets** : ajouter une référence sourcée à `references.ts`.

## Règles d'écriture

- Découverte : une idée par phrase, pas de formule (vérifié par test), une image concrète, et dire quand l'image est fausse.
- Simplifier n'est pas déformer : la phrase simple doit rester vraie pour l'expert.
- Distinguer le lieu et l'image. L'horizon et la sphère de photons sont des lieux ; l'ombre et l'anneau de photons sont des images.
- Un repère qui montre ce que l'on ne verrait pas est en pointillé, et son libellé le dit.
- Une source n'est citée que si elle dit la chose. Son champ `access` indique jusqu'où elle a été vérifiée, et l'interface l'affiche.

## Accessibilité

- Souris : une pause affiche, un clic conserve. Clavier : `Entrée` ouvre et place le focus dans l'explication, `Échap` ferme et le rend. Tactile : un appui.
- Pas d'icône « i » : l'unité ou le mot porte un discret soulignement pointillé.
- L'équation est doublée d'une liste de symboles accessible ; KaTeX fournit aussi du MathML.
- Interface masquée (`H`) : il ne reste que la scène, sans repère ni bouton.
