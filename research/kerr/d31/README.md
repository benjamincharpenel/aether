# Phase D.3.1 : consolidation

**Rien ici n'est importé par l'application.** Conclusions : [docs/singularity-ii/KERR_D31.md](../../../docs/singularity-ii/KERR_D31.md).

| Fichier | Rôle |
| --- | --- |
| `converge.mjs` | Erreur de la grille et erreur du pas, séparées ; jusqu'à 4 096 échantillons |
| `flicker.mjs` | Scintillement, à des instants vérifiés dessin par dessin |
| `straight.mjs` | Courbure coupée : écart à une vraie droite |
| `loose.mjs` | E-24 : 124 entrées altérées, avant et après |
| `report.mjs` | Écrit les nombres du document à partir des résultats ; `--check` les compare |
| `figures.py` | Figures |

Remplace `converge.mjs` et `flicker.mjs` de D.3, retirés ; leurs résultats bruts restent dans `../d3/results`, et leur code dans le commit `e3374a7`.

Construire la page d'abord, avec `node research/accretion/build.mjs`. De trois à dix minutes par commande de rendu. Avec `fine` en deuxième mot, `flicker.mjs` compare à 1 024 images : fait pour `approche-0`, `rotation-0-0.9`, `par-zero` et `extreme-`.

```bash
for a in 0 0.5 0.9 0.998 -0.9 -0.998; do for v in face pres tranche; do node research/kerr/d31/converge.mjs $a $v; done; done; for a in 0.998 -0.998; do node research/kerr/d31/converge.mjs $a contact; done
```

```bash
for f in approche-0 approche-0.9 approche-0.998 approche--0.998 tour-0 tour-0.9 tour-0.998 tour--0.998 rotation-0-0.9 par-zero extreme+ extreme-; do node research/kerr/d31/flicker.mjs $f; done
```

```bash
node research/kerr/d31/straight.mjs && node research/kerr/d31/loose.mjs && node research/kerr/d31/report.mjs --check
```
