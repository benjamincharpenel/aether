"""Figures of phase D.1, from results/. Same style as ../figures.py. Usage: figures.py [PICTURES OUT], for the plates too."""
import json
import sys
from pathlib import Path

import numpy as np

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
import figures as F  # noqa: E402

plt, INK, SOFT, BLUE, ORANGE, AQUA = F.plt, F.INK, F.SOFT, F.BLUE, F.ORANGE, F.AQUA
load = lambda name, folder='d': json.loads((here.parent / folder / f'results/{name}.json').read_text())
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
    save(fig, 'd-errors')


def edge():
    rows = load('checks')['edge']
    x = [r['offset'] for r in rows['0.1']]
    fig, ax = plt.subplots(figsize=(8, 5.4))
    share = lambda step, f: [100 * f(r) / r['rays'] for r in rows[step]]
    ax.plot(x, share('0.1', lambda r: r['verdict']['undecided']), 'o-', color=BLUE, lw=2, ms=8, mec='white', mew=2, label='Verdict direct : se dit indécis')
    ax.plot(x, share('0.2', lambda r: r['wrong']), 'o-', color=ORANGE, lw=2, ms=8, mec='white', mew=2, label='Rayon suivi au pas 0,2 : mal classé')
    ax.plot(x, share('0.1', lambda r: r['wrong']), 'o-', color=AQUA, lw=2, ms=8, mec='white', mew=2, label='Rayon suivi au pas 0,1 : mal classé')
    ax.axvline(1e-3, color='#999999', lw=1, ls=(0, (4, 4)))
    ax.annotate('critère du projet', (1.15e-3, 62), color=SOFT, fontsize=10)
    ax.set(xscale='log', xlabel='Écart au bord de l’ombre, rapporté à sa taille', ylim=(-3, 104), title='Au bord de l’ombre, simple précision (% de 1 792 rayons)')
    ax.legend(frameon=False, loc='upper center', bbox_to_anchor=(0.5, -0.17))
    save(fig, 'd-edge')


def horizon():
    before, after = load('matrix', 'b')['horizonBands'], load('matrix')['horizonBands']
    keep = [i for i, b in enumerate(after) if b['shader']['n'] >= 40]
    names = [f"{F.comma(after[i]['from'])} à {F.comma(after[i]['to'])}" for i in keep]
    fig, ax = plt.subplots(figsize=(8, 4.2))
    y = np.arange(len(keep))[::-1]
    a, b = ([m[i]['shader']['max'] for i in keep] for m in (before, after))
    ax.hlines(y, np.minimum(a, b), np.maximum(a, b), color='#cfcfcf', lw=2, zorder=1)
    ax.plot(a, y, 'o', color=ORANGE, ms=10, mec='white', mew=2, label='Phase B')
    ax.plot(b, y, 'o', color=BLUE, ms=10, mec='white', mew=2, label='Phase D.1')
    ax.set_yticks(y, names)
    ax.set(xscale='log', xlabel='Pire erreur d’azimut (radian)', title='Passages dans le plan du disque, par rayon rapporté à l’horizon')
    ax.legend(frameon=False, loc='upper center', bbox_to_anchor=(0.5, -0.2), ncol=2)
    save(fig, 'd-horizon')


def spin0():
    rows = {k: v for k, v in load('spin0').items() if v['today']['high']['sky']['n']}
    names = {'face': 'De face, 23', 'arch': 'Sous l’arche, 12', 'vertical': 'En hauteur, 30', 'far': 'Au loin, 62', 'edge': 'Tranche, 34', 'close': 'Rapprochée, 8'}
    fig, ax = plt.subplots(1, 2, figsize=(11, 4.2), sharey=True)
    y = np.arange(len(rows))[::-1]
    for x, key, title in ((ax[0], 'sky', 'Direction du ciel (radian)'), (ax[1], 'disk', 'Point du disque (écart relatif)')):
        a, b = ([v[who]['high'][key]['p99'] for v in rows.values()] for who in ('today', 'kerr'))
        x.hlines(y, b, a, color='#cfcfcf', lw=2, zorder=1)
        x.plot(a, y, 'o', color=ORANGE, ms=10, mec='white', mew=2, label='Moteur actuel')
        x.plot(b, y, 'o', color=BLUE, ms=10, mec='white', mew=2, label='Moteur Kerr, spin nul')
        x.set(xscale='log', title=title, xlabel='Centile 99 de l’écart au trajet exact')
    ax[0].set_yticks(y, [f'{names[k]} r_s' for k in rows])
    ax[1].legend(frameon=False, loc='upper center', bbox_to_anchor=(0.5, -0.2), ncol=2)
    save(fig, 'd-spin0')


def plates(pictures, out):
    from PIL import Image, ImageDraw, ImageFont
    font = lambda size: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', size)
    out.mkdir(parents=True, exist_ok=True)
    paper, ink, soft = (12, 13, 17), (237, 239, 244), (170, 175, 186)
    spins = ['-0.998', '-0.9', '-0.5', '0', '0.5', '0.9', '0.998']
    views = {'face': 'De face, 23 r_s', 'pres': 'Rapprochée, 8 r_s', 'haut': 'En hauteur, 30 r_s', 'tranche': 'Presque par la tranche, 34 r_s', 'dessous': 'Par-dessous, 21 r_s'}
    show = lambda s: s.replace('.', ',').replace('-', '−')
    w, h = 688, 288
    sheet = Image.new('RGB', (len(views) * (w + 8) - 8, 130 + len(spins) * (h + 40)), paper)
    d = ImageDraw.Draw(sheet)
    d.text((20, 14), 'Moteur Kerr de diagnostic, phase D.1. Même exposition, même instant, bord du disque à la dernière orbite stable.', font=font(30), fill=ink)
    d.text((20, 56), 'Qualité Haute, sans lissage de l’anneau. Rendu logiciel, pas une carte graphique. Un éclat faible à rotation élevée est un résultat, pas un réglage.', font=font(24), fill=soft)
    for j, (v, name) in enumerate(views.items()):
        d.text((j * (w + 8) + 12, 96), name, font=font(22), fill=soft)
        for i, s in enumerate(spins):
            top = 130 + i * (h + 40)
            if j == 0:
                d.text((12, top + 4), f'Spin {show(s)}', font=font(22), fill=ink)
            sheet.paste(Image.open(pictures / f'{v}-{s}.png').convert('RGB').resize((w, h), Image.LANCZOS), (j * (w + 8), top + 36))
    sheet.save(out / 'kerr-tous-les-spins.png', optimize=True)
    sheet.resize((sheet.width // 2, sheet.height // 2), Image.LANCZOS).save(here.parent / 'figures/d-spins.jpg', quality=82)
    w, h = 1100, 460
    sheet = Image.new('RGB', (3 * w + 16, 110 + len(views) * (h + 38)), paper)
    d = ImageDraw.Draw(sheet)
    d.text((20, 14), 'Spin nul : moteur actuel, moteur Kerr, et leur différence amplifiée × 4', font=font(30), fill=ink)
    for i, (v, name) in enumerate(views.items()):
        top = 70 + i * (h + 38)
        d.text((12, top + 6), name, font=font(22), fill=soft)
        for k, key in enumerate(('today', 'kerr', 'difference')):
            sheet.paste(Image.open(pictures / f'zero-{v}-{key}.png').convert('RGB').resize((w, h), Image.LANCZOS), (k * (w + 8), top + 36))
    sheet.save(out / 'kerr-spin-nul.png', optimize=True)
    sheet.resize((sheet.width // 2, sheet.height // 2), Image.LANCZOS).save(here.parent / 'figures/d-zero.jpg', quality=82)


for make in (errors, edge, horizon, spin0):
    make()
if len(sys.argv) > 2:
    plates(Path(sys.argv[1]), Path(sys.argv[2]))
