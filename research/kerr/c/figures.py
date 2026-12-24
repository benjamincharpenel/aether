"""Figures of phase C.1, from results/. Same style as ../figures.py. Nothing is drawn by hand."""
import json
import sys
from pathlib import Path

import numpy as np

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
import figures as F  # noqa: E402

plt, INK, SOFT, BLUE, ORANGE, AQUA = F.plt, F.INK, F.SOFT, F.BLUE, F.ORANGE, F.AQUA
load = lambda name: json.loads((here / f'results/{name}.json').read_text())
C = load('curves')
SHADES = ('#9ec5f0', '#5fa0e8', BLUE, '#17508f', '#0b2a4d')  # one hue, darker as the spin grows
plain = F.matplotlib.ticker.NullFormatter()


def save(fig, name, tight=True):
    if tight:
        fig.tight_layout()
    fig.savefig(here.parent / f'figures/{name}.png', dpi=150)
    plt.close(fig)


def radii(ax, ticks, label='Rayon (GM/c²)'):
    ax.set_xscale('log')
    ax.set_xticks(ticks, [F.comma(t) for t in ticks])
    ax.xaxis.set_minor_formatter(plain)
    ax.set_xlabel(label)


def flux():
    r, rel, new = np.array(C['flux']).T
    fig, ax = plt.subplots(1, 2, figsize=(11, 4.6))
    ax[0].plot(r, new * 1e4, color=ORANGE, label='Newtonien (Shakura-Sunyaev)')
    ax[0].plot(r, rel * 1e4, color=BLUE, label='Relativiste (Page-Thorne)')
    for y, top, c, dy in ((new, 49 / 6, ORANGE, 6), (rel, load('checks')['published'][0]['here'], BLUE, -30)):
        ax[0].plot(top, np.interp(top, r, y) * 1e4, 'o', color=c, ms=8, mec='white', mew=2)
        ax[0].annotate(f'{F.comma(round(top, 2))} GM/c²', (top, np.interp(top, r, y) * 1e4), xytext=(10 if dy > 0 else -20, dy), textcoords='offset points')
    ax[0].set(title='Flux d’une face, spin nul, bord à 6 GM/c²\n(unité : 10⁻⁴ × 3Ṁc⁶/8πG²M², même débit)', xlim=(5.5, 60), ylim=(0, 3))
    radii(ax[0], [6, 10, 20, 40, 60])
    ax[0].legend()
    ax[1].plot(r[1:], (rel / np.where(new > 0, new, np.nan))[1:], color=BLUE)
    ax[1].plot(r[r > 15], 1 - 1.52658 / np.sqrt(r[r > 15]), color=SOFT, lw=1.4, ls=(0, (4, 3)), label='1 − 1,527/√r')
    ax[1].axhline(1, color='#999999', lw=1)
    ax[1].set(title='Relativiste sur newtonien :\nle retour à 1 est lent', ylim=(0, 1.05))
    radii(ax[1], [6, 10, 30, 100, 300, 600])
    ax[1].legend(loc='lower right')
    save(fig, 'c-flux')


def temperature():
    fig, ax = plt.subplots(figsize=(7.4, 4.6))
    r, t = np.array(C['today']).T
    ax.plot(r / 2, t / 1e3, color=ORANGE, label='Affiché aujourd’hui')
    r, t = np.array(C['spins']['0']['rows']).T
    ax.plot(r / 2, t / 1e3, color=BLUE, label='Relativiste')
    ax.set(title='Température effective, 4,3 millions de masses solaires,\n10 % d’Eddington, spin nul (milliers de kelvins)', xlabel='Rayon (r_s)', xlim=(2.5, 25), ylim=(0, 210))
    ax.set_xticks([3, 5, 10, 15, 20, 25])
    ax.legend()
    save(fig, 'c-temperature')


def spins():
    fig, ax = plt.subplots(1, 2, figsize=(11, 4.8))
    for (a, d), c in zip(sorted(C['spins'].items(), key=lambda q: float(q[0])), SHADES):
        r, t = np.array(d['rows']).T
        name = 'spin ' + F.comma(float(a)).replace('-', '−')
        ax[0].plot(r, t / 1e3, color=c, label=name)
        ax[1].plot(r, t / d['top']['temperature'], color=c, label=name)
    ax[0].set(title='Température absolue, même luminosité\n(milliers de kelvins ; 4,3 × 10⁶ M☉, 10 % d’Eddington)', ylim=(0, None))
    ax[1].set(title='Mêmes profils, chacun ramené à son maximum\n(sans unité)', ylim=(0, 1.05))
    for x in ax:
        radii(x, [1.2, 2, 5, 10, 20, 50, 100])
    ax[0].legend()
    save(fig, 'c-spins')


def edges():
    fig, ax = plt.subplots(figsize=(7.8, 4.8))
    whole = np.array(C['edges']['3'])
    for (rs, rows), c in zip(C['edges'].items(), SHADES[::-1]):
        r, f = np.array(rows).T
        ax.plot(r, f * 1e4, color=c, label=f'bord à {rs} r_s' + (' (dernière orbite stable)' if rs == '3' else ', sans couple'))
        if rs != '3':
            ax.plot([r[0]] * 2, [0, np.interp(r[0], *whole.T) * 1e4], color=c, lw=1.2, ls=(0, (3, 3)))
    ax.set(title='Tronquer le disque n’est pas le masquer : flux d’une face, spin nul, même débit\n(10⁻⁴ × 3Ṁc⁶/8πG²M²)', ylim=(0, 1.25))
    ax.title.set_fontsize(11)
    ax.annotate('un disque seulement masqué\ngarderait la courbe du haut\njusqu’au trait pointillé', (18, np.interp(18, *whole.T) * 1e4), xytext=(27, 0.62), color=SOFT, fontsize=10, arrowprops=dict(arrowstyle='-', color='#bbbbbb'))
    radii(ax, [6, 8, 12, 18, 30, 60])
    ax.legend(loc='upper right')
    save(fig, 'c-edges')


def efficiency():
    fig, ax = plt.subplots(figsize=(7.6, 4.8))
    a, e = np.array(C['efficiency']).T
    ax.plot(a, 100 * e, color=BLUE, label='1 − E(bord) : lumière émise')
    rows = [q for q in load('light')['rows'] if q['spin'] not in (0.9978, 0.9982) and abs(q['inner'] - next(x['inner'] for x in load('light')['rows'] if x['spin'] == q['spin'])) < 1e-9]
    ax.plot([q['spin'] for q in rows], [100 * q['even']['afterCapture'] for q in rows], 'o', color=ORANGE, ms=8, mec='white', mew=2, label='après capture par le trou noir')
    ax.plot([0, 0.9978], [5.70, 30.2], 'o', color='none', mec=INK, mew=1.4, ms=13, label='Thorne 1974, après capture')
    ax.set(title='Rendement selon le spin (%), bord à la dernière orbite stable', xlabel='Spin, compté par rapport au disque', ylim=(0, 35), xlim=(-1.05, 1.05))
    ax.xaxis.set_major_formatter(lambda v, _: F.comma(round(v, 2)).replace('-', '−'))
    ax.legend(loc='upper left')
    save(fig, 'c-efficiency')


def table():
    fig, ax = plt.subplots(1, 2, figsize=(11.5, 4.8))
    names = {'temperature, crowded at the edge': ('température, points serrés au bord', '#bbbbbb'), 'ratio to Newton, even in xi': ('rapport au profil newtonien', AQUA), 'ratio less its zero, even in xi': ('le même, zéro écrit à part', ORANGE), 'smooth part only, even in xi': ('partie lisse seule (retenue)', BLUE)}
    for way, (name, c) in names.items():
        d = [(q['values'], q['flux']['max']) for q in load('tables')['ways'] if q['way'] == way]
        ax[0].plot(*zip(*d), 'o-', color=c, ms=7, mec='white', mew=1.5, label=name)
    ax[0].axhline(1e-3, color='#999999', lw=1, ls=(0, (4, 4)))
    ax[0].annotate('critère fixé d’avance', (34, 1.2e-3), color=SOFT, fontsize=10)
    ax[0].set(xscale='log', yscale='log', title='Pire erreur relative sur le flux,\nselon le nombre de valeurs', xlabel='Valeurs dans la table', ylim=(1e-4, 3))
    ax[0].set_xticks([32, 64, 128, 256, 512], ['32', '64', '128', '256', '512'])
    ax[0].xaxis.set_minor_formatter(plain)
    ax[0].legend(fontsize=9.5, loc='upper center', bbox_to_anchor=(0.5, -0.16), ncols=2)
    s, closed, own = np.array(load('single')).T
    for e, c, n in ((closed, ORANGE, 'formule publiée (15n)'), (own, BLUE, 'table retenue')):
        ax[1].plot(s, np.maximum(np.abs(e), 1e-9), 'o', color=c, ms=2.6, mew=0, alpha=0.6, label=n)
    ax[1].axhline(1e-3, color='#999999', lw=1, ls=(0, (4, 4)))
    ax[1].set(xscale='log', yscale='log', title='Erreur relative sur le flux en simple précision,\nshader exécuté en rendu logiciel', xlabel='Distance relative au bord, r/r_bord − 1')
    ax[1].legend(markerscale=4, loc='upper center', bbox_to_anchor=(0.5, -0.16), ncols=2)
    save(fig, 'c-table')


def e17():
    rs, shown, rate, power = np.array(C['e17']).T
    fig, ax = plt.subplots(1, 2, figsize=(11.5, 4.6))
    for y, c, n in ((rate, AQUA, 'même débit : le profil seul'), (power, BLUE, 'même puissance rayonnée'), (shown, ORANGE, 'affiché aujourd’hui')):
        ax[0].plot(rs, 100 * (y - 1), color=c, label=n)
    ax[0].axhline(0, color='#999999', lw=1)
    for x, y, dx in ((3, 23, 12), (3, 12, 6), (9, -16.6, -44)):
        ax[0].annotate(f'{y:+g} %'.replace('.', ',').replace('-', '−'), (x, y), xytext=(dx, {23: -2, 12: -44}.get(y, 14)), textcoords='offset points')
    ax[0].set(title='E-17 : température maximale newtonienne\nsur relativiste (écart en %), spin nul', xlabel='Bord interne (r_s)', xlim=(3, 9), ylim=(-19, 26))
    ax[0].legend()
    d = load('e17')['image']
    for part, c, n in ((d[0], BLUE, 'bord à 3 r_s'), (d[1], AQUA, 'bord à 6 r_s')):
        ax[1].plot([q['r'] / part['inner'] for q in part['rows']], [q['newOverOld'] for q in part['rows']], 'o-', color=c, ms=7, mec='white', mew=1.5, label=n)
    ax[1].axhline(1, color='#999999', lw=1)
    ax[1].set(title='Ce que C.2 changera dans l’image : éclat nouveau\nsur éclat actuel, à maximum égal', xlabel='Rayon / bord interne', ylim=(0, 1.9))
    ax[1].legend(loc='lower right')
    save(fig, 'c-e17')


if __name__ == '__main__':
    for f in (flux, temperature, spins, edges, efficiency, table, e17):
        f()
