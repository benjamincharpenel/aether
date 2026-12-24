"""
Two small companions to Poppins, made from Poppins itself (SIL OFL 1.1, no reserved name).

Poppins has neither figures of equal width, so that a live value would move with each digit, nor the
signs a scientific text needs. Both are derived here from its own glyphs, so that they match its strokes:
  - figures 0 to 9 on one common width;
  - superscripts and subscripts, primes, arrows, approximate and inequality signs, the signs of the
    Sun and of the Earth, h-bar, M-dot, the non-breaking hyphen.

  pip install fonttools brotli && python scripts/build-figures-font.py
"""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

SOURCE = 'node_modules/@fontsource/poppins/files/poppins-latin-%d-normal.woff2'
TARGET = 'src/assets/fonts/aether-figures-%d.woff2'
FIGURE_WIDTH = 640
SUP = dict(zip('⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ', '0123456789−n'))
SUB = dict(zip('₀₁₂ₛ', '012s'))


def build(weight: int) -> None:
    font = TTFont(SOURCE % weight)
    cmap, glyphs, metrics = font.getBestCmap(), font.getGlyphSet(), font['hmtx']
    box = lambda c: (lambda p: (glyphs[cmap[ord(c)]].draw(p), p.bounds)[1])(BoundsPen(glyphs))
    # The minus sign gives the thickness of a stroke and the height of the middle.
    _, y0, _, y1 = box('−')
    stroke, axis = y1 - y0, (y0 + y1) / 2
    out, widths = {}, {}

    def make(char, width, draw):
        pen = TTGlyphPen(None)
        # Poppins may be stored in either outline format: everything is written in quadratics.
        draw(Cu2QuPen(pen, 0.6))
        out[char], widths[char] = pen.glyph(), round(width)

    def put(pen, char, scale=1.0, dx=0.0, dy=0.0):
        # Some glyphs are made of others: they are taken apart first.
        parts = DecomposingRecordingPen(glyphs)
        glyphs[cmap[ord(char)]].draw(parts)
        parts.replay(TransformPen(pen, (scale, 0, 0, scale, dx, dy)))

    def poly(pen, points):
        area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(points, points[1:] + points[:1]))
        points = points if area < 0 else points[::-1]
        pen.moveTo(points[0])
        for p in points[1:]:
            pen.lineTo(p)
        pen.closePath()

    def bar(pen, ax, ay, bx, by, t=stroke):
        length = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5
        nx, ny = -(by - ay) / length * t / 2, (bx - ax) / length * t / 2
        poly(pen, [(ax + nx, ay + ny), (bx + nx, by + ny), (bx - nx, by - ny), (ax - nx, ay - ny)])

    def ring(pen, cx, cy, r, hole=0.0):
        k = 0.5522847498
        for radius, turn in ((r, 1), (hole, -1)):
            if radius <= 0:
                continue
            q = k * radius
            pen.moveTo((cx + radius, cy))
            for (a, b, c) in [((radius, -q), (q, -radius), (0, -radius)), ((-q, -radius), (-radius, -q), (-radius, 0)), ((-radius, q), (-q, radius), (0, radius)), ((q, radius), (radius, q), (radius, 0))]:
                pen.curveTo(*[(cx + x, cy + turn * y) for x, y in (a, b, c)])
            pen.closePath()

    for d in '0123456789':
        a, _, b, _ = box(d)
        make(d, FIGURE_WIDTH, lambda p, d=d, dx=(FIGURE_WIDTH - a - b) / 2: put(p, d, dx=dx))
    # Strokes of small signs are scaled with them: 0.62 keeps them readable at text size.
    s = 0.62
    for char, base in SUP.items():
        lift = 330 if base != '−' else 320
        make(char, metrics[cmap[ord(base)]][0] * s + 14, lambda p, b=base, l=lift: put(p, b, s, 7, l))
    for char, base in SUB.items():
        make(char, metrics[cmap[ord(base)]][0] * s + 14, lambda p, b=base: put(p, b, s, 7, -140))
    make('\u2011', metrics[cmap[ord('-')]][0], lambda p: put(p, '-'))
    make('′', 230, lambda p: bar(p, 90, 480, 150, 720))
    make('″', 370, lambda p: (bar(p, 90, 480, 150, 720), bar(p, 230, 480, 290, 720)))
    wave = metrics[cmap[ord('~')]][0]
    _, w0, _, w1 = box('~')
    make('≈', wave, lambda p: (put(p, '~', dy=axis - (w0 + w1) / 2 + 95), put(p, '~', dy=axis - (w0 + w1) / 2 - 95)))
    for char, base in (('≤', '<'), ('≥', '>')):
        a, b0, b, b1 = box(base)
        make(char, metrics[cmap[ord(base)]][0], lambda p, c=base, a=a, b=b, y=b0: (put(p, c, dy=70), bar(p, a, y - 25, b, y - 25)))
    w, m, h = 760, 60, 170
    make('→', w, lambda p: (bar(p, m, axis, w - m - stroke * 0.7, axis), bar(p, w - m, axis, w - m - h, axis + h), bar(p, w - m, axis, w - m - h, axis - h)))
    make('←', w, lambda p: (bar(p, m + stroke * 0.7, axis, w - m, axis), bar(p, m, axis, m + h, axis + h), bar(p, m, axis, m + h, axis - h)))
    v, low, high = 520, axis - 320, axis + 320
    make('↑', v, lambda p: (bar(p, v / 2, low, v / 2, high - stroke * 0.7), bar(p, v / 2, high, v / 2 - h, high - h), bar(p, v / 2, high, v / 2 + h, high - h)))
    make('↓', v, lambda p: (bar(p, v / 2, low + stroke * 0.7, v / 2, high), bar(p, v / 2, low, v / 2 - h, low + h), bar(p, v / 2, low, v / 2 + h, low + h)))
    r, c = 330, 350
    make('☉', 2 * r + 80, lambda p: (ring(p, r + 40, c, r, r - stroke), ring(p, r + 40, c, 75)))
    make('⊕', 2 * r + 80, lambda p: (ring(p, r + 40, c, r, r - stroke), bar(p, 60, c, 2 * r + 20, c), bar(p, r + 40, c - r + 20, r + 40, c + r - 20)))
    ha, _, hb, htop = box('h')
    make('ħ', metrics[cmap[ord('h')]][0], lambda p: (put(p, 'h'), bar(p, ha - 60, htop - 130, ha + 250, htop - 130, stroke * 0.85)))
    ma, _, mb, mtop = box('M')
    make('Ṁ', metrics[cmap[ord('M')]][0], lambda p: (put(p, 'M'), ring(p, (ma + mb) / 2, mtop + 130, 58)))

    names = {c: 'uni%04X' % ord(c) for c in out}
    fb = FontBuilder(font['head'].unitsPerEm, isTTF=True)
    order = ['.notdef', *names.values()]
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap({ord(c): n for c, n in names.items()})
    fb.setupGlyf({'.notdef': TTGlyphPen(None).glyph(), **{names[c]: g for c, g in out.items()}})
    glyf = fb.font['glyf']
    fb.setupHorizontalMetrics({'.notdef': (500, 0), **{names[c]: (widths[c], glyf[names[c]].xMin if hasattr(glyf[names[c]], 'xMin') else 0) for c in out}})
    hhea, os2 = font['hhea'], font['OS/2']
    fb.setupHorizontalHeader(ascent=hhea.ascent, descent=hhea.descent, lineGap=hhea.lineGap)
    fb.setupNameTable({
        'familyName': 'AETHER Figures', 'styleName': 'Regular' if weight == 400 else 'Medium',
        'copyright': 'Derived from Poppins. Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins)',
        'licenseDescription': 'This Font Software is licensed under the SIL Open Font License, Version 1.1.',
        'licenseInfoURL': 'https://openfontlicense.org',
    })
    fb.setupOS2(sTypoAscender=os2.sTypoAscender, sTypoDescender=os2.sTypoDescender, sTypoLineGap=os2.sTypoLineGap, usWinAscent=os2.usWinAscent, usWinDescent=os2.usWinDescent, usWeightClass=weight, sxHeight=os2.sxHeight, sCapHeight=os2.sCapHeight)
    fb.setupPost()
    # Same file at every run: a date would make it differ.
    fb.font['head'].created = fb.font['head'].modified = 0
    fb.font.recalcTimestamp = False
    fb.font.flavor = 'woff2'
    fb.save(TARGET % weight)


for w in (400, 500):
    build(w)
