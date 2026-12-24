# Phase D.1 : le calcul de Kerr dans le shader

**Rien ici n'est importé par l'application.** Conclusions : [docs/singularity-ii/KERR_D1.md](../../../docs/singularity-ii/KERR_D1.md).

| Fichier | Rôle |
| --- | --- |
| `mismatch.mjs` | E-23 : les mélanges de spins, avant et après |
| `validate.glsl`, `shade.mjs` | Exécute `src/shaders/kerr-rays.glsl` sur une liste de rayons, un dessin par observateur |
| `../b/matrix.mjs d` | Les 36 000 rayons de la phase B, face au shader de l'application |
| `fresh.py` | Un tirage neuf, même référence indépendante. `results/fresh.bin` n'est pas versionné |
| `checks.mjs` | Tirage neuf, sous 4 GM/c², bord de l'ombre, arrondi, budget, gaz, invariants |
| `spin0.mjs` | Moteur actuel, Kerr à spin nul et trajet exact |
| `pictures.mjs` | Images, coût, stabilité, avec les classes de l'application |
| `figures.py` | Figures et planches |

```bash
python research/kerr/d/fresh.py && node --max-old-space-size=6000 research/kerr/b/matrix.mjs d && node research/kerr/d/checks.mjs && node research/kerr/d/spin0.mjs
```

```bash
node research/accretion/build.mjs && for a in -0.998 -0.9 -0.5 0 0.5 0.9 0.998; do node research/kerr/d/pictures.mjs SORTIE views $a; done && node research/kerr/d/pictures.mjs SORTIE zero
```

```bash
python research/kerr/d/figures.py SORTIE PLANCHES
```
