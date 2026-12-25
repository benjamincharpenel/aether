"""Figures of phase D.3.1, from results/. Same style as ../figures.py.
   python research/kerr/d31/figures.py [CAPTURES]    CAPTURES: folder of the interface captures, before and after"""
import json
import sys
from pathlib import Path

import numpy as np

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
import figures as F  # noqa: E402

plt, SOFT, BLUE, ORANGE, AQUA = F.plt, F.SOFT, F.BLUE, F.ORANGE, F.AQUA
load = lambda name: json.loads((here / f'results/{name}.json').read_text())
out = here.parent / 'figures'
FILMS = [('approche-0', 'Avance, repos'), ('approche-0.9', 'Avance, 0,9'), ('approche-0.998', 'Avance, 0,998'), ('approche--0.998', 'Avance, −0,998'),
         ('tour-0', 'Tour, repos'), ('tour-0.9', 'Tour, 0,9'), ('tour-0.998', 'Tour, 0,998'), ('tour--0.998', 'Tour, −0,998'),
         ('rotation-0-0.9', 'Rotation de 0 à 0,9'), ('par-zero', 'Rotation de −0,15 à 0,15'), ('extreme+', 'Rotation de 0,9 à 0,998'), ('extreme-', 'Rotation de −0,9 à −0,998')]
CASES = [(s, v, f'{sn}, {vn}') for s, sn in [('0', 'Repos'), ('0.5', '0,5'), ('0.9', '0,9'), ('0.998', '0,998'), ('-0.9', '−0,9'), ('-0.998', '−0,998')] for v, vn in [('face', 'de face'), ('pres', 'de près'), ('tranche', 'tranche')]]
CASES += [('0.998', 'contact', '0,998, au contact'), ('-0.998', 'contact', '−0,998, au contact')]


def dots(ax, rows, series):
    y = np.arange(len(rows))[::-1]
    ax.hlines(y, [min(v) for v in zip(*[s[0] for s in series])], [max(v) for v in zip(*[s[0] for s in series])], color='#cfcfcf', lw=2, zorder=1)
    for values, color, label, size in series:
        ax.plot(values, y, 'o', color=color, ms=size, mec='white', mew=1.5, label=label)
    ax.set_yticks(y, rows)


def finish(fig, ax, name, room, columns):
    fig.legend(*ax.get_legend_handles_labels(), frameon=False, loc='lower center', ncol=columns)
    fig.tight_layout(rect=(0, room, 1, 1))
    fig.savefig(out / f'{name}.png', dpi=150)
    plt.close(fig)


def flicker():
    d = [load(f'flicker-{k}')['series'] for k, _ in FILMS]
    p = lambda who: [100 * x[who]['60']['reversal']['p99'] for x in d]
    fig, (left, right) = plt.subplots(1, 2, figsize=(12.5, 6), gridspec_kw={'width_ratios': [1.35, 1]}, sharey=True)
    dots(left, [n for _, n in FILMS], [(p('one ray'), ORANGE, 'Un rayon par pixel (D.1)', 11), (p('mean of 256'), AQUA, 'Référence, 256 images', 14), (p('engine'), BLUE, 'Moteur d’AETHER', 8)])
    left.set(title='Aller-retour d’un pixel, centile 99', xlabel='En % de l’échelle d’éclat, à 60 images par seconde', xlim=(0, None))
    y = np.arange(len(FILMS))[::-1]
    gap = np.array(p('engine')) - np.array(p('mean of 256'))
    doubt = np.array([max(abs(a - r), abs(b - r)) for a, b, r in zip(p('mean of 64'), p('mean of 64, elsewhere'), p('mean of 256'))])
    right.axvspan(-0.5, 0.5, color='#eeeeee', zorder=0)
    right.axvline(0, color='#999999', lw=1)
    right.hlines(y, -doubt, doubt, color=AQUA, lw=7, alpha=0.35, label='Ce qu’une référence de 64 images doit à sa grille')
    right.plot(gap, y, 'o', color=BLUE, ms=9, mec='white', mew=1.5, label='_')
    for v, k in zip(gap, y):
        right.annotate(f'{v:+.2f}'.replace('.', ',').replace('-', '−'), (v, k), xytext=(0, 8), textcoords='offset points', ha='center', fontsize=8.5, color=SOFT)
    right.set(title='Moteur moins référence, en points', xlabel='Bande grise : un demi-point, l’affirmation de D.3')
    fig.legend(*[a + b for a, b in zip(left.get_legend_handles_labels(), right.get_legend_handles_labels())], frameon=False, loc='lower center', ncol=4, fontsize=9)
    fig.tight_layout(rect=(0, 0.06, 1, 1))
    fig.savefig(out / 'd31-flicker.png', dpi=150)
    plt.close(fig)


def grid():
    d = [load(f'converge-{v}-{s}') for s, v, _ in CASES]
    e = lambda g, k: [100 * x[g][k]['edge']['rms'] for x in d]
    fig, ax = plt.subplots(figsize=(11, 7.4))
    dots(ax, [c[2] for c in CASES], [(e('left', 'grid of 4096, from its four quarters'), '#8a8f98', 'Incertitude de la grille de 4 096', 9), (e('grid', '1024 against 4096'), AQUA, 'Grille de 1 024', 10), (e('grid', '256 against 4096'), ORANGE, 'Grille de 256', 10), (e('engine', 'against the best'), BLUE, 'Moteur temps réel', 10)])
    ax.set(xscale='log', title='Au même pas : ce que chaque grille laisse d’écart, au bord de l’ombre', xlabel='Écart quadratique moyen, en % de l’échelle d’éclat (échelle logarithmique)')
    ticks = [0.0001, 0.001, 0.01, 0.1, 1]
    ax.set_xticks(ticks, ['0,0001', '0,001', '0,01', '0,1', '1'])
    finish(fig, ax, 'd31-grid', 0.05, 4)


def step():
    d = [load(f'converge-{v}-{s}') for s, v, _ in CASES]
    e = lambda g, k: [100 * x[g][k]['edge']['rms'] for x in d]
    fig, ax = plt.subplots(figsize=(11, 7.4))
    dots(ax, [c[2] for c in CASES], [(e('step', '0.05 against 0.025'), AQUA, 'Pas de 0,05', 10), (e('step', '0.1 against 0.025'), ORANGE, 'Pas de 0,1, qualité Haute', 10), (e('engine', 'against the best'), BLUE, 'Moteur temps réel', 10)])
    ax.set(xscale='log', title='Sur la même grille : ce que chaque pas d’intégration laisse d’écart', xlabel='Écart quadratique moyen au pas de 0,025, en % de l’échelle d’éclat (échelle logarithmique)')
    ticks = [0.00001, 0.0001, 0.001, 0.01, 0.1, 1]
    ax.set_xticks(ticks, ['0,00001', '0,0001', '0,001', '0,01', '0,1', '1'])
    finish(fig, ax, 'd31-step', 0.05, 3)


for make in (flicker, grid, step):
    make()


# ---------------------------------------------------------------- plates made of captures of the interface
def plates(folder):
    from PIL import Image, ImageDraw, ImageFont
    font = lambda size: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', size)
    picture = lambda name: Image.open(folder / f'{name}.png').convert('RGB')
    PANEL, DOCK, GAP = (976, 76, 1420, 876), (380, 805, 1060, 885), 28

    def plate(name, cells, columns, title):
        """cells: (picture, legend), laid out in rows of `columns`."""
        rows = [cells[i:i + columns] for i in range(0, len(cells), columns)]
        width = max(sum(c.width + GAP for c, _ in r) for r in rows) + GAP
        height = 80 + sum(max(c.height for c, _ in r) + 62 for r in rows)
        sheet = Image.new('RGB', (width, height), (22, 23, 27))
        pen = ImageDraw.Draw(sheet)
        pen.text((GAP, 24), title, font=font(26), fill=(238, 238, 238))
        y = 80
        for r in rows:
            x = GAP
            for cell, legend in r:
                pen.text((x, y), legend, font=font(17), fill=(200, 204, 212))
                sheet.paste(cell, (x, y + 30))
                x += cell.width + GAP
            y += max(c.height for c, _ in r) + 62
        sheet.save(out / name, quality=90)

    phone = lambda name: picture(name).resize((390, 844), Image.LANCZOS)
    plate('d31-commandes.jpg', [
        (picture('fr-scene').crop(DOCK), 'Barre de la scène, français'), (picture('en-scene').crop(DOCK), 'Barre de la scène, anglais'),
        (picture('fr-rotation').crop(PANEL), 'Paramètre physique, français'), (picture('en-rotation').crop(PANEL), 'Paramètre physique, anglais'),
    ], 2, 'Deux gestes, deux noms : tourner autour du trou noir, ou choisir un trou noir qui tourne')
    plate('d31-telephone.jpg', [(phone('fr-phone-scene'), 'Scène en pause, français'), (phone('fr-phone-rotation'), 'Expérimenter, français'), (phone('en-phone-scene'), 'Scène en pause, anglais'), (phone('en-phone-rotation'), 'Expérimenter, anglais')], 4, 'Téléphone, 390 pixels')
    for language, word in [('fr', 'français'), ('en', 'anglais')]:
        plate(f'd31-textes-{language}.jpg', [(picture(f'{language}-{n}').crop(PANEL), legend) for n, legend in [
            ('horizon', 'Deux tailles de l’horizon'), ('bord', 'Bord impossible'), ('coupee', 'Courbure coupée'),
            ('photons', 'Région photonique'), ('doppler-passionne', 'Doppler, niveau Passionné'), ('doppler-expert', 'Doppler, niveau Expert')]], 3, f'Corrections pédagogiques, {word}')


if len(sys.argv) > 1:
    plates(Path(sys.argv[1]))
