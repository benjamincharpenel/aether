"""Plates of phase E, from the captures of captures.mjs. Laid out and named, never retouched.
   python research/kerr/e/plates.py CAPTURES"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

folder = Path(sys.argv[1])
out = Path(__file__).resolve().parents[1] / 'figures'
font = lambda size: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', size)
picture = lambda name: Image.open(folder / f'{name}.png').convert('RGB')
GAP, PANEL = 28, (976, 76, 1420, 876)
NOTE = 'Captures de l’application, v0.3.0-dev.12, en rendu logiciel, sans retouche.'


def scaled(im, width):
    return im if im.width == width else im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


def plate(name, title, cells, columns):
    rows = [cells[i:i + columns] for i in range(0, len(cells), columns)]
    width = max(sum(c.width + GAP for c, _ in r) for r in rows) + GAP
    height = 104 + sum(max(c.height for c, _ in r) + 58 for r in rows)
    sheet = Image.new('RGB', (width, height), (22, 23, 27))
    pen = ImageDraw.Draw(sheet)
    pen.text((GAP, 20), title, font=font(27), fill=(238, 238, 238))
    pen.text((GAP, 60), NOTE, font=font(15), fill=(150, 156, 168))
    y = 100
    for r in rows:
        x = GAP
        for cell, legend in r:
            pen.text((x, y), legend, font=font(18), fill=(206, 210, 218))
            sheet.paste(cell, (x, y + 30))
            x += cell.width + GAP
        y += max(c.height for c, _ in r) + 58
    sheet.save(out / name, quality=90)
    print(name, sheet.size)


n = lambda a: a.replace('-', '−').replace('.', ',')
plate('e-comparaison.jpg', 'La même vue, avec et sans rotation', [
    (picture(f'compare-fr-{a}{b}'), f'{"Rotation " + n(sign + a.lstrip("-")) if not b else "« Voir sans rotation »"}')
    for a, sign in [('0.998', '+'), ('-0.998', '-')] for b in ['', '-without']], 2)
SPINS = [('0', '0 : rien n’est entraîné'), ('0.5', '+0,5'), ('0.9', '+0,9'), ('-0.9', '−0,9 : à contresens du gaz'), ('0.998', '+0,998'), ('-0.998', '−0,998')]
plate('e-entrainement.jpg', 'L’espace entraîné, schéma. En bleu, les repères ; en orange, le gaz', [(picture(f'dragging-fr-{a}').crop(PANEL), t) for a, t in SPINS], 3)
QUESTIONS = ['rotatingBlackHole', 'frameDragging', 'progradeDisk', 'ergosphere', 'shiftedShadow', 'retrogradeDisk']
for lang, word in [('fr', 'français'), ('en', 'anglais')]:
    plate(f'e-questions{"" if lang == "fr" else "-en"}.jpg', f'Six questions, six expériences : {word}', [(scaled(picture(f'questions-{lang}-{q}'), 1120), f'Question {i + 1}') for i, q in enumerate(QUESTIONS)], 2)
LEVELS = [('discovery', 'Découverte', 'Discovery'), ('enthusiast', 'Passionné', 'Enthusiast'), ('expert', 'Expert', 'Expert')]
for lang in ('fr', 'en'):
    plate(f'e-niveaux{"" if lang == "fr" else "-en"}.jpg', 'Trois niveaux de lecture, une seule question', [(picture(f'levels-{lang}-{l}-{k}').crop(PANEL), t[lang == 'en']) for k in ('diagram', 'text') for l, *t in LEVELS], 3)
plate('e-open-knowledge.jpg', 'De l’Atlas à la publication', [(scaled(picture(f'knowledge-{lang}-{k}'), 1120), f'{t}, {w}') for lang, w in [('fr', 'français'), ('en', 'anglais')] for k, t in [('atlas', 'Atlas, lumière de retour'), ('source', 'Open Knowledge, Gravity Probe B')]], 2)
plate('e-telephone.jpg', 'Téléphone, 390 pixels', [(scaled(picture(f'phone-{lang}-{k}'), 390), f'{t}, {w}') for lang, w in [('fr', 'français'), ('en', 'anglais')] for k, t in [('compare', 'Comparaison'), ('dragging', 'Schéma'), ('question', 'Question'), ('question-scene', 'Panneau fermé')]], 4)
plate('e-ultralarge.jpg', 'Écran ultralarge, 3440 × 1440', [(scaled(picture('wide-fr-question'), 2400), 'Qu’est-ce qui décale et aplatit l’ombre ?')], 1)
