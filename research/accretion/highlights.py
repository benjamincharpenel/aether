"""The brightest parts of the pictures of capture.mjs, before and after. Usage: highlights.py PICTURES

Four counts that must not be confused: one channel at 235 or more is a vivid pixel, not a white one; three
channels are; 255 alone means that numbers are cut. Then how luminance is spread, and how much detail is left:
local contrast is the standard deviation of luminance over 9 x 9 pixels, over its mean, on the pixels where one
of the two pictures has its three channels at 235 or more. Writes results/highlights.json.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

pictures = Path(sys.argv[1])
results = Path(__file__).resolve().parent / 'results'
LUMA = np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
SIDE = 9


def mean(a):
    """Over SIDE x SIDE pixels around each one."""
    p = np.pad(a.astype(np.float64), SIDE // 2 + 1, mode='edge').cumsum(0).cumsum(1)
    return (p[SIDE:, SIDE:] - p[:-SIDE, SIDE:] - p[SIDE:, :-SIDE] + p[:-SIDE, :-SIDE])[:a.shape[0], :a.shape[1]] / SIDE**2


out = {}
for f in sorted(results.glob('[1-8]-*-image.json')) + sorted(results.glob('[1-8]-*-thermal.json')):
    m = json.loads(f.read_text())
    shots = {k: np.asarray(Image.open(pictures / m['files'][k]['file']).convert('RGB')) for k in ('old', 'new', 'difference')}
    exact = bool((np.minimum(255, np.abs(shots['new'].astype(int) - shots['old']) * m['gain']) == shots['difference']).all())
    row = {'differenceIsExact': exact}
    lum = {}
    for k in ('old', 'new'):
        rgb = shots[k]
        low, high = rgb.min(2), rgb.max(2)
        lum[k] = rgb @ LUMA
        row[k] = {
            'oneChannel235': int((high >= 235).sum()), 'threeChannels235': int((low >= 235).sum()),
            'oneChannel255': int((high == 255).sum()), 'threeChannels255': int((low == 255).sum()), 'highest': int(high.max()),
            'luminance': {p: round(float(np.percentile(lum[k], float(p))), 2) for p in ('50', '90', '99', '99.9', '100')},
            'histogram': np.histogram(lum[k], bins=np.arange(0, 257, 16))[0].tolist(),
        }
    where = (shots['old'].min(2) >= 235) | (shots['new'].min(2) >= 235)
    if where.sum() >= 1000:
        for k in ('old', 'new'):
            mu = mean(lum[k])
            row[k]['localContrast'] = round(float((np.sqrt(np.maximum(0, mean(lum[k] ** 2) - mu**2)) / mu)[where].mean()), 5)
    out[f.stem] = row
    a, b = row['old'], row['new']
    print(f.stem, *(f'{key} {a[key]} -> {b[key]}' for key in ('oneChannel235', 'threeChannels235', 'oneChannel255', 'highest', 'localContrast') if key in a), 'exact' if exact else 'NOT EXACT', a['luminance']['99'], b['luminance']['99'])
(results / 'highlights.json').write_text(json.dumps(out, indent=1))
