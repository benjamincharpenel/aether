"""Figures and plates of phase D.3, from results/. Same style as ../figures.py.
   python research/kerr/d3/figures.py [PICTURES OUT]    PICTURES: written by ../d2/pictures.mjs brightness"""
import json
import sys
from pathlib import Path

import numpy as np

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
import figures as F  # noqa: E402

plt, SOFT, BLUE, ORANGE, AQUA = F.plt, F.SOFT, F.BLUE, F.ORANGE, F.AQUA
load = lambda name: json.loads((here / f'results/{name}.json').read_text())
FILMS = [('approche-0', 'Avance vite, repos'), ('approche-0.9', 'Avance vite, 0,9'), ('approche-0.998', 'Avance vite, 0,998'), ('approche--0.998', 'Avance vite, −0,998'),
         ('tour-0', 'Tourne vite, repos'), ('tour-0.9', 'Tourne vite, 0,9'), ('tour-0.998', 'Tourne vite, 0,998'), ('tour--0.998', 'Tourne vite, −0,998'),
         ('rotation-0-0.9', 'Rotation de 0 à 0,9'), ('par-zero', 'Rotation de −0,15 à 0,15'), ('extreme+', 'Rotation de 0,9 à 0,998'), ('extreme-', 'Rotation de −0,9 à −0,998')]
SPINS = [('0', 'repos'), ('0.5', '0,5'), ('0.9', '0,9'), ('0.998', '0,998'), ('-0.9', '−0,9'), ('-0.998', '−0,998')]
VIEWS = [('face', 'de face'), ('pres', 'de près'), ('tranche', 'tranche')]


def dots(ax, rows, series):
    y = np.arange(len(rows))[::-1]
    ax.hlines(y, [min(v) for v in zip(*[s[0] for s in series])], [max(v) for v in zip(*[s[0] for s in series])], color='#cfcfcf', lw=2, zorder=1)
    for values, color, label, size in series:
        ax.plot(values, y, 'o', color=color, ms=size, mec='white', mew=1.5, label=label)
    ax.set_yticks(y, rows)


def motion():
    d = [load(f'flicker-{k}') for k, _ in FILMS]
    get = lambda who: [100 * x[who]['60']['reversal']['p99'] for x in d]
    fig, ax = plt.subplots(figsize=(10.5, 6))
    dots(ax, [n for _, n in FILMS], [(get('one ray'), ORANGE, 'Un rayon par pixel (D.1)', 11), (get('mean'), AQUA, 'Image idéale : moyenne de 64 images', 14), (get('engine'), BLUE, 'Moteur d’AETHER', 8)])
    ax.set(title='Au bord réel de l’ombre, le moteur suit l’image idéale à un demi-point près', xlabel='Aller-retour d’un pixel en trois images, à 60 par seconde, en % (centile 99)', xlim=(0, None))
    fig.legend(*ax.get_legend_handles_labels(), frameon=False, loc='lower center', ncol=3)
    fig.tight_layout(rect=(0, 0.06, 1, 1))
    fig.savefig(here.parent / 'figures/d3-motion.png', dpi=150)
    plt.close(fig)


def convergence():
    rows, one, engine, reference = [], [], [], []
    for s, sn in SPINS:
        for v, vn in VIEWS:
            d = load(f'converge-{v}-{s}')
            rows.append(f'{sn}, {vn}'.capitalize())
            one.append(100 * d['single']['edge']['rms'])
            engine.append(100 * d['engine']['against fine']['edge']['rms'])
            reference.append(100 * d['references']['256 against fine']['edge']['rms'])
    fig, ax = plt.subplots(figsize=(10.5, 7))
    dots(ax, rows, [(one, ORANGE, 'Un rayon par pixel (D.1)', 10), (reference, AQUA, 'Ancienne référence, 256 images', 10), (engine, BLUE, 'Moteur d’AETHER', 10)])
    ax.set(xscale='log', title='Écart à une moyenne de 1 024 images, au bord de l’ombre', xlabel='Écart moyen, en % de l’échelle d’éclat (échelle logarithmique)')
    ax.set_xticks([0.001, 0.01, 0.1, 1, 5], ['0,001', '0,01', '0,1', '1', '5'])
    fig.legend(*ax.get_legend_handles_labels(), frameon=False, loc='lower center', ncol=3)
    fig.tight_layout(rect=(0, 0.05, 1, 1))
    fig.savefig(here.parent / 'figures/d3-convergence.png', dpi=150)
    plt.close(fig)


def plates(pictures, out):
    from PIL import Image, ImageDraw, ImageFont
    font = lambda size: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', size)
    out.mkdir(parents=True, exist_ok=True)
    paper, ink, soft = (12, 13, 17), (237, 239, 244), (170, 175, 186)
    shot = lambda way, view, s, size: Image.open(pictures / f'{way}-{view}-{s}.png').convert('RGB').resize(size, Image.LANCZOS)
    ways = [('aether', 'AETHER, par défaut'), ('camera', 'Photographique'), ('fixed', 'Scientifique')]
    seven = [('-0.998', '−0,998'), ('-0.9', '−0,9'), ('-0.5', '−0,5'), ('0', '0'), ('0.5', '+0,5'), ('0.9', '+0,9'), ('0.998', '+0,998')]
    w, h = 688, 288
    views = [('face', 'De face, 23 r_s'), ('pres', 'De près, 8 r_s'), ('haut', 'En hauteur, 30 r_s')]
    for way, wn in ways:
        sheet = Image.new('RGB', (3 * (w + 8) - 8, 100 + 7 * (h + 36)), paper)
        d = ImageDraw.Draw(sheet)
        d.text((16, 12), f'Sept rotations. Traitement {wn}', font=font(28), fill=ink)
        for j, (v, vn) in enumerate(views):
            d.text((j * (w + 8) + 12, 58), vn, font=font(22), fill=soft)
            for i, (s, sn) in enumerate(seven):
                y = 96 + i * (h + 36)
                if j == 0:
                    d.text((12, y + 4), f'Rotation {sn}', font=font(20), fill=ink)
                sheet.paste(shot(way, v, s, (w, h)), (j * (w + 8), y + 32))
        sheet.save(out / f'rotations-{way}.png', optimize=True)
        if way == 'aether':
            sheet.resize((sheet.width // 2, sheet.height // 2), Image.LANCZOS).save(here.parent / 'figures/d3-rotations.jpg', quality=84)
    some = [('-0.9', '−0,9'), ('0', '0'), ('0.9', '+0,9'), ('0.998', '+0,998')]
    for v, vn in views:
        sheet = Image.new('RGB', (3 * (w + 8) - 8, 100 + 4 * (h + 36)), paper)
        d = ImageDraw.Draw(sheet)
        d.text((16, 12), f'Trois traitements de la même lumière calculée. {vn}', font=font(28), fill=ink)
        for j, (way, wn) in enumerate(ways):
            d.text((j * (w + 8) + 12, 58), wn, font=font(22), fill=ink)
            for i, (s, sn) in enumerate(some):
                y = 96 + i * (h + 36)
                if j == 0:
                    d.text((12, y + 4), f'Rotation {sn}', font=font(20), fill=soft)
                sheet.paste(shot(way, v, s, (w, h)), (j * (w + 8), y + 32))
        sheet.save(out / f'traitements-{v}.png', optimize=True)
        if v == 'face':
            sheet.resize((sheet.width // 2, sheet.height // 2), Image.LANCZOS).save(here.parent / 'figures/d3-traitements.jpg', quality=84)


for make in (motion, convergence):
    make()
if len(sys.argv) > 2:
    plates(Path(sys.argv[1]), Path(sys.argv[2]))
