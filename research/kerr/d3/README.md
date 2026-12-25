# Phase D.3 : la rotation dans l'application

**Rien ici n'est importé par l'application.** Conclusions : [docs/singularity-ii/KERR_D3.md](../../../docs/singularity-ii/KERR_D3.md).

| Fichier | Rôle |
| --- | --- |
| `open.mjs` | Ouvre la page qui dessine avec les classes de l'application |
| `counter.mjs` | E-27 : pixels sans réponse, comptés par couleur et par rapport, à sept expositions |
| `lost.mjs`, `summary.mjs` | Rayons indéterminés, avec le budget actuel ou, avec `before`, celui de D.2 : combien, quelle part de lumière, où, et ce qu'ils auraient changé |
| *`converge.mjs`, `flicker.mjs`* | *Retirés en D.3.1 : défauts de méthode. Voir [../d31](../d31/README.md). Leurs résultats restent ici* |
| `figures.py` | Figures et planches |

Construire la page d'abord, avec `node research/accretion/build.mjs`. Une commande dure de une à deux minutes.

```bash
for q in high low; do for a in -0.998 -0.9 -0.5 0 0.5 0.9 0.998; do node research/kerr/d3/lost.mjs $a $q; node research/kerr/d3/lost.mjs $a $q before; done; done; node research/kerr/d3/summary.mjs
```

Pour l'état d'avant d'E-27 : construire la page depuis le commit `d829227`, puis `node research/kerr/d3/counter.mjs CHEMIN/compare.html`.
