"""Figures of phase D.2, from results/. Same style as ../figures.py."""
import json
import sys
from pathlib import Path

import numpy as np

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
import figures as F  # noqa: E402

plt, INK, SOFT, BLUE, ORANGE, AQUA = F.plt, F.INK, F.SOFT, F.BLUE, F.ORANGE, F.AQUA
load = lambda name: json.loads((here / f'results/{name}.json').read_text())
FR = lambda s: F.comma(s).replace('-', '−')


def save(fig, name):
    fig.tight_layout()
    fig.savefig(here.parent / f'figures/{name}.png', dpi=150)
    plt.close(fig)


def dots(ax, rows, series):
    y = np.arange(len(rows))[::-1]
    known = [[v for v in line if v is not None] for line in zip(*[s[0] for s in series])]
    ax.hlines(y, [min(k) for k in known], [max(k) for k in known], color='#cfcfcf', lw=2, zorder=1)
    for values, color, label in series:
        at = [(v, k) for v, k in zip(values, y) if v is not None]
        ax.plot(*zip(*at), 'o', color=color, ms=10, mec='white', mew=2, label=label)
    ax.set_yticks(y, rows)


def smoothing():
    cases = [('0', 'face', 'Repos, de face'), ('0', 'pres', 'Repos, de près'), ('0.9', 'face', '0,9, de face'), ('0.9', 'pres', '0,9, de près'), ('0.9', 'tranche', '0,9, tranche'), ('0.998', 'pres', '0,998, de près'), ('-0.9', 'pres', '−0,9, de près')]
    data = [load(f'edge-{v}-{s}') for s, v, _ in cases]
    get = lambda who: [100 * d[who]['edge']['rms'] if who in d else None for d in data]
    fig, ax = plt.subplots(1, 2, figsize=(11.5, 4.8), gridspec_kw={'width_ratios': [1.1, 1]})
    dots(ax[0], [c[2] for c in cases], [(get('d1'), ORANGE, 'D.1, un rayon'), (get('today'), AQUA, 'Moteur actuel'), (get('d2, 8'), BLUE, 'D.2')])
    ax[0].set(title='Écart à l’image idéale, au bord de l’ombre', xlabel='Écart moyen, en % de l’échelle d’éclat', xlim=(0, None))
    motions = [('approach-0', 'Avance vite, repos'), ('orbit-0', 'Tourne vite, repos'), ('approach', 'Avance vite, 0,9'), ('orbit', 'Tourne vite, 0,9'), ('spin', 'Rotation de 0 à 0,9')]
    move = [load(f'motion-{m}') for m, _ in motions]
    back = lambda who: [100 * d[who]['photonRing']['reversal'] if who in d else None for d in move]
    dots(ax[1], [m[1] for m in motions], [(back('d1'), ORANGE, 'D.1, un rayon'), (back('today'), AQUA, 'Moteur actuel'), (back('d2'), BLUE, 'D.2')])
    ax[1].set(title='Pire clignotement de l’anneau, en mouvement', xlabel='Aller-retour d’un pixel en trois images, en %', xlim=(0, None))
    fig.legend(*ax[0].get_legend_handles_labels(), frameon=False, loc='lower center', ncol=3)
    fig.tight_layout(rect=(0, 0.07, 1, 1))
    fig.savefig(here.parent / 'figures/d2-smoothing.png', dpi=150)
    plt.close(fig)


def brightness():
    d = load('curves')
    r = np.array(d['radii'])
    fig, ax = plt.subplots(1, 2, figsize=(11.5, 4.8), gridspec_kw={'width_ratios': [1.35, 1]})
    for disk, c, name, at in zip([d['disks'][1], d['disks'][3], d['disks'][4]], (INK, BLUE, ORANGE), ('repos', '0,9', '0,998'), (0, 0, 0)):
        f = np.array(disk['flux'])
        ok = f > 1e-5
        ax[0].plot(r[ok], f[ok], color=c, lw=2, label=f'Rotation {name}, calculé' if name != 'repos' else 'Au repos : le même des deux façons')
        if name != 'repos':
            ax[0].plot(r[ok], f[ok] ** disk['compression'], color=c, lw=2, ls=(0, (4, 2)), label=f'Rotation {name}, interprétation AETHER')
    ax[0].axvline(10, color='#999999', lw=1, ls=(0, (2, 4)))
    ax[0].annotate('rayon de comparaison', (9.6, 1e-5), color=SOFT, fontsize=10, ha='right')
    ax[0].set(xscale='log', yscale='log', ylim=(6e-6, 1.6), xlim=(0.6, 15), title='Éclat du disque, rapporté à son maximum', xlabel='Distance au centre (r_s)')
    ax[0].set_xticks([1, 2, 5, 10], ['1', '2', '5', '10'])
    ax[0].xaxis.set_minor_formatter(F.matplotlib.ticker.NullFormatter())
    ax[0].legend(frameon=False, fontsize=9, loc='lower left')
    ax[1].plot(d['light'], d['stops'], color=BLUE, lw=2)
    for name, at in (('repos, de face', 0.13), ('0,998, de face', 0.021), ('0,998, de haut', 0.00195)):
        stop = float(np.interp(at, d['light'], d['stops']))
        ax[1].plot([at], [stop], 'o', color=BLUE, ms=9, mec='white', mew=2)
        ax[1].annotate(name, (at * 1.2, stop + 0.15), fontsize=10, color=INK)
    ax[1].set(xscale='log', xlim=(1e-3, 2.5), ylim=(-2.4, 4.6), title='Appareil photo : ouverture selon la lumière', xlabel='Lumière moyenne reçue', ylabel='Diaphragmes (un de plus : deux fois plus clair)')
    save(fig, 'd2-brightness')


for make in (smoothing, brightness):
    make()


def plates(pictures, out):
    from PIL import Image, ImageDraw, ImageFont
    font = lambda size: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', size)
    out.mkdir(parents=True, exist_ok=True)
    paper, ink, soft = (12, 13, 17), (237, 239, 244), (170, 175, 186)
    views = [('face', 'De face, 23 r_s'), ('pres', 'Rapprochée, 8 r_s'), ('haut', 'En hauteur, 30 r_s'), ('tranche', 'Presque par la tranche, 34 r_s'), ('dessous', 'Par-dessous, 21 r_s')]
    ways = [('fixed', '1. Exposition fixe'), ('camera', '2. Appareil photo'), ('aether', '3. Interprétation AETHER')]
    w, h = 688, 288
    for s, name in (('0', 'nulle'), ('0.5', '0,5'), ('0.9', '0,9'), ('0.998', '0,998'), ('-0.9', '−0,9, contraire au disque')):
        sheet = Image.new('RGB', (3 * (w + 8) - 8, 100 + 5 * (h + 36)), paper)
        d = ImageDraw.Draw(sheet)
        d.text((16, 12), f'Rotation {name} : trois façons de montrer la même lumière calculée', font=font(28), fill=ink)
        for j, (t, tn) in enumerate(ways):
            d.text((j * (w + 8) + 12, 58), tn, font=font(24), fill=ink)
            for i, (v, vn) in enumerate(views):
                y = 96 + i * (h + 36)
                if j == 0:
                    d.text((12, y + 4), vn, font=font(19), fill=soft)
                sheet.paste(Image.open(pictures / f'{t}-{v}-{s}.png').convert('RGB').resize((w, h), Image.LANCZOS), (j * (w + 8), y + 32))
        sheet.save(out / f'eclat-rotation-{s}.png', optimize=True)
        if s in ('0.9', '0.998'):
            sheet.resize((sheet.width // 2, sheet.height // 2), Image.LANCZOS).save(here.parent / f'figures/d2-eclat-{s}.jpg', quality=82)
    rows = [('repos', 'Au repos, de près', ('actuel', 'd1', 'd2')), ('contraire', 'Rotation −0,9, de près', (None, 'd1', 'd2'))]
    names = {'actuel': 'Moteur actuel', 'd1': 'D.1 : un rayon par pixel', 'd2': 'D.2 : bord lissé'}
    sheet = Image.new('RGB', (3 * 808 - 8, 90 + 2 * 540), paper)
    d = ImageDraw.Draw(sheet)
    d.text((16, 12), 'L’anneau de lumière, agrandi cinq fois, image de 640 × 268. Rien n’est retouché.', font=font(26), fill=ink)
    for i, (k, name, shots) in enumerate(rows):
        for j, shot in enumerate(shots):
            if shot:
                d.text((j * 808 + 12, 58 + i * 540), f'{name}. {names[shot]}', font=font(20), fill=soft)
                sheet.paste(Image.open(pictures / f'anneau-{k}-{shot}.png').convert('RGB'), (j * 808, 90 + i * 540))
    sheet.save(out / 'anneau-avant-apres.png', optimize=True)
    sheet.resize((sheet.width // 2, sheet.height // 2), Image.LANCZOS).save(here.parent / 'figures/d2-anneau.jpg', quality=88)
    sheet = Image.new('RGB', (2 * 1000 - 8, 60 + 2 * 455), paper)
    d = ImageDraw.Draw(sheet)
    for i, (k, name) in enumerate((('pres-0', 'Au repos, de près'), ('pres--0.9', 'Rotation −0,9, de près'), ('face-0.9', 'Rotation 0,9, de face'), ('face-0.998', 'Rotation 0,998, de face'))):
        x, y = (i % 2) * 1000, 20 + (i // 2) * 470
        d.text((x + 12, y), name, font=font(20), fill=soft)
        sheet.paste(Image.open(pictures / f'doute-{k}.png').convert('RGB').resize((992, 415), Image.LANCZOS), (x, y + 34))
    sheet.save(out / 'confiance.png', optimize=True)
    sheet.resize((sheet.width // 2, sheet.height // 2), Image.LANCZOS).save(here.parent / 'figures/d2-confiance.jpg', quality=85)


if len(sys.argv) > 2:
    plates(Path(sys.argv[1]), Path(sys.argv[2]))
