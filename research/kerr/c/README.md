# Phase C.1 : le disque relativiste

**Rien ici n'est importé par l'application.** Conclusions : [docs/singularity-ii/ACCRETION.md](../../../docs/singularity-ii/ACCRETION.md).

| Fichier | Rôle |
| --- | --- |
| `gold.py` | Référence : le flux depuis la métrique seule, par deux voies. Écrit `tests/unit/fixtures/accretion-gold.json`, figé |
| `checks.py` | Algèbre, valeurs publiées, décroissance, bord tronqué |
| `compare.mjs`, `disk.glsl` | Le TypeScript contre la référence ; simple précision dans un shader |
| `tables.mjs` | Sept façons de ranger le profil |
| `light.mjs` | Lumière avalée, revenue, échappée |
| `e17.mjs` | E-17, avec le code actuel de l'application |
| `curves.mjs`, `figures.py` | Figures |
| `../b/near-horizon.mjs` | E-22 |

Tout se refait en deux minutes, avec un Python qui a numpy, scipy, sympy, mpmath et matplotlib :

```bash
python research/kerr/c/gold.py && python research/kerr/c/checks.py
```

```bash
for f in compare tables light e17 curves; do node research/kerr/c/$f.mjs; done && node research/kerr/b/near-horizon.mjs && python research/kerr/c/figures.py && node research/consolidate-accretion.mjs
```
