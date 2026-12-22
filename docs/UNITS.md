# Unités, constantes et comparaisons

Source de vérité : `src/knowledge/units.ts`. Aucun composant ne contient un symbole d'unité, un facteur de conversion ou une définition. Les tests vérifient que chaque entrée est complète dans les deux langues, sourcée, et présente dans ce document.

## Registre

### Unités

| Identifiant | Symbole | Nom | Valeur SI | Exacte par définition |
| --- | --- | --- | --- | --- |
| `kilogram` | kg | Kilogramme | 1 kg | oui |
| `solarMass` | M☉ | Masse solaire | ≈ 1,988409871 × 10³⁰ kg | non |
| `earthMass` | M⊕ | Masse terrestre | ≈ 5,972167868 × 10²⁴ kg | non |
| `metre` | m | Mètre | 1 m | oui |
| `kilometre` | km | Kilomètre | 1 000 m | oui |
| `nanometre` | nm | Nanomètre | 1 × 10⁻⁹ m | oui |
| `astronomicalUnit` | ua / au | Unité astronomique | 1,495978707 × 10¹¹ m | oui |
| `lightYear` | al / ly | Année-lumière | 9,460730473 × 10¹⁵ m | oui |
| `parsec` | pc | Parsec | 3,085677581 × 10¹⁶ m | oui |
| `schwarzschildRadius` | r_s | Rayon de Schwarzschild | selon le contexte | non |
| `second` | s | Seconde | 1 s | oui |
| `millisecond` | ms | Milliseconde | 0,001 s | oui |
| `minute` | min | Minute | 60 s | oui |
| `hour` | h | Heure | 3 600 s | oui |
| `day` | jours / days | Jour | 86 400 s | oui |
| `year` | ans / years | Année | 3,15576 × 10⁷ s | oui |
| `kilometrePerSecond` | km/s | Kilomètre par seconde | 1 000 m/s | oui |
| `standardGravity` | g | Pesanteur terrestre normale | 9,80665 m/s² | oui |
| `kelvin` | K | Kelvin | 1 K | oui |
| `hertz` | Hz | Hertz | 1 Hz | oui |
| `degree` | ° | Degré d’angle | 0,01745329252 rad | oui |
| `radian` | rad | Radian | 1 rad | oui |
| `microarcsecond` | µas | Microseconde d’arc | 4,848136811 × 10⁻¹² rad | oui |
| `watt` | W | Watt | 1 W | oui |
| `solarLuminosity` | L☉ | Luminosité solaire | 3,828 × 10²⁶ W | oui |
| `magnitude` | mag | Magnitude apparente | selon le contexte | non |

### Constantes

| Identifiant | Symbole | Nom | Valeur SI | Exacte par définition |
| --- | --- | --- | --- | --- |
| `speedOfLight` | c | Vitesse de la lumière dans le vide | 2,99792458 × 10⁸ m/s | oui |
| `gravitationalConstant` | G | Constante gravitationnelle | ≈ 6,6743 × 10⁻¹¹ m³·kg⁻¹·s⁻² | non |
| `planckConstant` | h | Constante de Planck | 6,62607015 × 10⁻³⁴ J·s | oui |
| `boltzmannConstant` | k_B | Constante de Boltzmann | 1,380649 × 10⁻²³ J/K | oui |
| `stefanBoltzmannConstant` | σ | Constante de Stefan-Boltzmann | 5,670374419 × 10⁻⁸ W·m⁻²·K⁻⁴ | oui |
| `thomsonCrossSection` | σ_T | Section efficace de Thomson | ≈ 6,652458732 × 10⁻²⁹ m² | non |
| `protonMass` | m_p | Masse du proton | ≈ 1,672621924 × 10⁻²⁷ kg | non |
| `wienConstant` | b | Constante de Wien | 0,002897771955 m·K | oui |

### Notations

| Identifiant | Symbole | Nom | Valeur SI | Exacte par définition |
| --- | --- | --- | --- | --- |
| `percent` | % | Pour cent | 0,01 | oui |
| `ratio` | × | Rapport sans dimension | 1 | oui |
| `powerOfTen` | 10ⁿ | Puissances de dix et notation scientifique | selon le contexte | oui |

Chaque entrée porte aussi : une définition simple, une définition scientifique, la grandeur physique, au moins un exemple, ses sources, ses autres orthographes pour la recherche, en français et en anglais.

**Valeurs CODATA.** Le registre suit l'ajustement 2018, dont les chiffres ont été confirmés par des extraits du document du NIST. L'ajustement 2022 l'a remplacé en mai 2024 ; ses nouvelles valeurs n'ont pas pu être confirmées à la source. À notre connaissance, l'écart porte sur m_p et σ_T, bien au-delà des chiffres affichés, et G est inchangé.

**Symboles.** `ua` en français et `au` en anglais ; la recherche accepte les deux, ainsi que `al`, `a.-l.` et `ly`.

## Inventaire de l'interface

| Où | Unités | Expliquées |
| --- | --- | --- |
| Mesures (à la demande au niveau Découverte) | r_s, km / ua / al, °, × | Oui, valeur et libellé |
| Panneau, onglet Observer | km / ua, °, K, nm, c, ms / s / min / h / jours, ×, µas, r_s | Oui |
| Panneau, onglet Expérimenter | M☉, %, r_s, K, ×, L☉, g, km, temps | Oui |
| Panneau, onglet Modèle | r_s, rad, ° , constantes SI | Oui ; les unités composées des constantes sont écrites, pas expliquées une à une |
| Formules | SI, puissances de dix | Oui, symbole par symbole |
| Annotations 3D | r_s, min, h, % | Oui, par l'article du phénomène |
| Règle de distance (Passionné, Expert) | r_s | Non : c'est un curseur ; la même valeur est expliquée dans les mesures |
| Approche de l'introduction (Passionné, Expert) | r_s | Non : l'écran dure huit secondes et ne porte aucun bouton d'aide |
| Paramètres | FPS, px | Non : unités techniques d'affichage, sans contenu scientifique |

`Hz`, `pc`, `rad`, `W` et `M⊕` apparaissent dans l'Atlas, les conversions ou les textes.

## Mesures

Une valeur est un `Measure` : un nombre en SI et un **aspect** (`mass`, `radius`, `diameter`, `distance`, `period`, `duration`…). L'aspect est plus étroit que la grandeur : un rayon et un diamètre sont deux longueurs, mais les comparer trompe d'un facteur deux.

`write` et `formatMeasure` choisissent l'unité selon l'ordre de grandeur et la langue. Au niveau Découverte, les nombres d'un million à un million de milliards s'écrivent en mots (« 12,7 millions de km »).

## Comparaisons

`src/knowledge/compare.ts`, objets de référence dans `references.ts`.

1. On ne compare qu'à l'intérieur d'un même aspect. Un rayon n'a donc aucune comparaison : on compare le diamètre.
2. La référence retenue est celle qui donne le rapport le plus facile à se représenter, de l'ordre de 1 à 30.
3. Une masse est toujours rapportée au Soleil, puis à la Terre tant que le nombre reste dicible, sinon à Sagittarius A*.
4. « Environ », deux chiffres significatifs. Entre 0,95 et 1,05 : « à peu près ».
5. Au-delà d'un rapport de 10¹³, rien n'est affiché.
6. Le temps de trajet de la lumière suppose un espace plat et vide.
7. « Une vie de 80 ans » est une valeur ronde, la seule référence sans source.

Les comparaisons sont calculées à chaque affichage : elles suivent les curseurs sans délai.

## Figures

`src/knowledge/scale.ts` calcule, `Figures.tsx` dessine. Deux disques partagent toujours la même échelle. Si le plus petit devient invisible, il est agrandi **et la légende le dit**, avec la taille qu'il aurait eue.

## Ajouter une unité

1. L'ajouter à `UNIT_IDS` et à `DRAFTS`. TypeScript exige tous les champs.
2. Si elle sert aux conversions, l'ajouter à `CONVERSIONS`, et à `naturalUnit` si elle doit être choisie d'office.
3. Lui donner des voisins dans `RELATED` (`src/knowledge/atlas/index.ts`).
4. L'ajouter à ce document. L'entrée d'Atlas, l'infobulle et la recherche suivent d'elles-mêmes.
