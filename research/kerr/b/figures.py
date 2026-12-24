"""Figures of phase B, from results/. Same style as ../figures.py."""
import json
import sys
from pathlib import Path

import numpy as np

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
import figures as F  # noqa: E402

plt, INK, SOFT, BLUE, ORANGE, AQUA = F.plt, F.INK, F.SOFT, F.BLUE, F.ORANGE, F.AQUA
load = lambda name: json.loads((here / f'results/{name}.json').read_text())
PIXEL = np.radians(40) / 1080


def save(fig, name):
    fig.tight_layout()
    fig.savefig(here.parent / f'figures/{name}.png', dpi=150)
    plt.close(fig)


def errors():
    margin, sky, screen = np.array(load('cloud')).T
    fig, ax = plt.subplots(1, 2, figsize=(11, 4.8), sharey=True, sharex=True)
    for x, y, c, title in ((ax[0], sky, ORANGE, 'Erreur sur la direction du ciel (pixels)'), (ax[1], screen, BLUE, 'Déplacement dans l’image, estimé (pixels)')):
        x.plot(margin, np.maximum(y / PIXEL, 1e-6), 'o', color=c, ms=2.5, alpha=0.35, mew=0)
        x.axhline(1, color='#999999', lw=1, ls=(0, (4, 4)))
        x.annotate('un pixel', (30, 1.4), color=SOFT, fontsize=10)
        x.set(xscale='log', yscale='log', title=title, xlabel='Distance au bord de l’ombre (potentiel radial)', ylim=(1e-6, 1e3), xlim=(1e-6, 1e3))
    save(fig, 'b-errors')


def observers():
    rows = [r for r in load('observers') if r['inclination'] == 89]
    fig, ax = plt.subplots(figsize=(7, 4.6))
    for a, c in ((0.5, AQUA), (0.9, BLUE), (0.998, ORANGE)):
        d = [(r['distance'], r['shiftPixels1080']['max']) for r in rows if r['spin'] == a]
        ax.plot(*zip(*d), 'o-', color=c, ms=8, mec='white', mew=2, label=f'spin {F.comma(a)}')
    ax.axhline(1, color='#999999', lw=1, ls=(0, (4, 4)))
    ax.annotate('un pixel', (2, 1.25), color=SOFT, fontsize=10)
    ax.set(xscale='log', yscale='log', title='Écart entre les deux observateurs (pixels, 1080p)', xlabel='Distance (r_s)')
    ax.set_xticks([2, 8, 23, 60], ['2', '8', '23', '60'])
    ax.xaxis.set_minor_formatter(F.matplotlib.ticker.NullFormatter())
    ax.yaxis.set_major_formatter(F.comma)
    ax.legend()
    save(fig, 'b-observers')


def trigonometry():
    m = load('matrix')
    own, card = m['shader']['main']['0.1']['byBand']['field of the application']['sky'], m['builtinTrigonometry']['sky']
    fig, ax = plt.subplots(figsize=(7, 3.6))
    keys = [('median', 'médiane'), ('p95', 'centile 95'), ('p99', 'centile 99'), ('max', 'maximum')]
    y = np.arange(4)[::-1]
    for i, (k, _) in enumerate(keys):
        ax.plot([own[k], card[k]], [y[i]] * 2, color='#cccccc', lw=2, zorder=1)
    ax.plot([card[k] for k, _ in keys], y, 'o', color=ORANGE, ms=9, mec='white', mew=2, label='sinus et cosinus du rendu logiciel')
    ax.plot([own[k] for k, _ in keys], y, 'o', color=BLUE, ms=9, mec='white', mew=2, label='polynômes')
    ax.set_yticks(y, [n for _, n in keys])
    ax.set(xscale='log', title='Erreur sur le ciel, champ de l’application (rad)')
    ax.legend(loc='upper left', bbox_to_anchor=(0, -0.12), ncols=2)
    save(fig, 'b-trigonometry')


if __name__ == '__main__':
    for f in (errors, observers, trigonometry):
        f()
