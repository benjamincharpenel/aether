# Phase D.3 : la rotation dans l'application

**Rien ici n'est importé par l'application.** Conclusions : [docs/singularity-ii/KERR_D3.md](../../../docs/singularity-ii/KERR_D3.md).

| Fichier | Rôle |
| --- | --- |
| `open.mjs` | Ouvre la page qui dessine avec les classes de l'application |
| `counter.mjs` | E-27 : pixels sans réponse, comptés par couleur et par rapport, à sept expositions |
| `lost.mjs`, `summary.mjs` | Rayons indéterminés : combien, quelle part de lumière, où, et ce qu'ils auraient changé |
| `converge.mjs` | La référence de 256 images face à 1 024, avec un pas plus fin |
| `flicker.mjs` | Scintillement au bord réel de l'ombre, douze films, face à l'image idéale |
| `figures.py` | Figures et planches |

Construire la page d'abord, avec `node research/accretion/build.mjs`. Une commande dure de une à deux minutes.

```bash
for q in high low; do for a in -0.998 -0.9 -0.5 0 0.5 0.9 0.998; do node research/kerr/d3/lost.mjs $a $q; done; done; node research/kerr/d3/summary.mjs
```

```bash
for a in 0 0.5 0.9 0.998 -0.9 -0.998; do for v in face pres tranche; do node research/kerr/d3/converge.mjs $a $v; done; done
```

```bash
for f in approche-0 approche-0.9 approche-0.998 approche--0.998 tour-0 tour-0.9 tour-0.998 tour--0.998 rotation-0-0.9 par-zero extreme+ extreme-; do node research/kerr/d3/flicker.mjs $f; done
```

Pour l'état d'avant d'E-27 : construire la page depuis le commit `d829227`, puis `node research/kerr/d3/counter.mjs CHEMIN/compare.html`.
