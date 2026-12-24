"""Plates of comparison, from the pictures of capture.mjs. Usage: plates.py PICTURES OUT

One plate per configuration and series: before, after, difference, and the inner edge of each at full size. PNG,
without loss apart from the reduction to a readable size, which is written on the plate.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

pictures, out = map(Path, sys.argv[1:3])
out.mkdir(parents=True, exist_ok=True)
results = Path(__file__).resolve().parent / 'results'
FONT = next(p for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf') if Path(p).exists())
text = lambda size: ImageFont.truetype(FONT, size)
comma = lambda x, n=1: f'{x:.{n}f}'.replace('.', ',')
W, H = 1720, 720
PAPER, INK, SOFT = (12, 11, 16), (236, 230, 220), (170, 162, 176)
SERIES = {'image': 'Image d’AETHER', 'thermal': 'Série thermique : Doppler et décalage gravitationnel coupés'}
# Centre of the detail in the 3440 x 1440 picture: the inner edge on the approaching side.
DETAIL = {'1-face-3': (1440, 660), '2-face-6': (1180, 660), '3-pres-3': (900, 560), '4-haut-3': (1500, 720), '5-haut-6': (1300, 720), '6-tranche-3': (1520, 680), '7-pres-6': (700, 700), '8-tranche-6': (1360, 690)}


def plate(m):
    c, series = m['configuration'], m['series']
    shots = [Image.open(pictures / m['files'][k]['file']).convert('RGB') for k in ('old', 'new', 'difference')]
    names = ['A. Ancien profil (newtonien)', 'B. Nouveau profil (relativiste)', f'C. Différence absolue, amplifiée × {m["gain"]}']
    side = 860
    sheet = Image.new('RGB', (W + 20 + side, 130 + 3 * (H + 46)), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((24, 18), f'{c["id"][0]}. {c["name"]}, bord interne à {c["inner"]} r_s', font=text(36), fill=INK)
    d.text((24, 68), f'{SERIES[series]}. Qualité Ultra, 3440 × 1440, exposition inchangée, même instant, même grain. Rendu logiciel, pas une carte graphique.', font=text(21), fill=SOFT)
    x, y = DETAIL[c['id']]
    w, h = side, H
    box = (max(0, min(3440 - w, x - w // 2)), max(0, min(1440 - h, y - h // 2)))
    for i, (shot, name) in enumerate(zip(shots, names)):
        top = 116 + i * (H + 46)
        d.text((24, top), name, font=text(24), fill=INK)
        sheet.paste(shot.resize((W, H), Image.LANCZOS), (0, top + 34))
        d.text((W + 34, top), 'Détail du bord interne, sans réduction' if i == 0 else '', font=text(21), fill=SOFT)
        sheet.paste(shot.crop((*box, box[0] + w, box[1] + h)), (W + 20, top + 34))
    gain = m['sum']['after'] / m['sum']['before'] - 1
    d.text((W + 34, 24), f'Lumière du disque : {comma(100 * gain, 1 if abs(gain) > 0.02 else 2)} %'.replace(': ', ': +' if gain > 0 else ': '), font=text(24), fill=INK)
    d.text((W + 34, 62), f'Écran : écart maximal {m["screenStep"]["max"]} sur 255', font=text(21), fill=SOFT)
    sheet.save(out / f'planche-{c["id"]}-{series}.png', optimize=True)


for f in sorted(results.glob('[1-8]-*.json')):
    plate(json.loads(f.read_text()))
    print(f.stem)

# All eight on one sheet, to see them together.
for series in SERIES:
    files = [json.loads((results / f'{i}-{series}.json').read_text()) for i in DETAIL]
    w, h = 1000, 419
    sheet = Image.new('RGB', (3 * w + 20, 90 + 8 * (h + 34)), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((20, 14), SERIES[series], font=text(30), fill=INK)
    for k, title in enumerate(('Avant', 'Après', 'Différence amplifiée')):
        d.text((k * (w + 10) + 20, 56), title, font=text(22), fill=SOFT)
    for i, m in enumerate(files):
        top = 90 + i * (h + 34)
        c = m['configuration']
        d.text((20, top + 2), f'{c["id"][0]}. {c["name"]}, bord à {c["inner"]} r_s', font=text(20), fill=INK)
        d.text((2 * (w + 10) + 20, top + 2), f'× {m["gain"]}', font=text(20), fill=SOFT)
        for k, key in enumerate(('old', 'new', 'difference')):
            sheet.paste(Image.open(pictures / m['files'][key]['file']).convert('RGB').resize((w, h), Image.LANCZOS), (k * (w + 10), top + 30))
    sheet.save(out / f'ensemble-{series}.png', optimize=True)
