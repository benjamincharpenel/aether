"""Turns results/picture-*.bin into figures/prototype.png. Same exposure for every picture."""
import json

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np

index = json.load(open('results/pictures.json'))
names = {'production': 'AETHER aujourd’hui', 'mino': 'Prototype Kerr', 'schild': 'Prototype Kerr-Schild'}
fig, axes = plt.subplots(3, 3, figsize=(14.4, 9.9), facecolor='#ffffff')
for ax, item in zip(axes.flat, index):
    w, h = item['size']
    px = np.fromfile('results/' + item['file'], np.float32).reshape(h, w, 4)[::-1, :, :3]
    x = np.maximum(np.nan_to_num(px), 0) * 0.9
    x = np.clip(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0, 1)
    ax.imshow(np.where(x <= 0.0031308, 12.92 * x, 1.055 * x ** (1 / 2.4) - 0.055))
    sky = ' · ciel quadrillé, sans disque' if item.get('uGrid') else ''
    spin = f"{item['a']:+.3g}".replace('.', ',') if item['a'] else '0'
    ax.set_title(f"{names[item['name']]} · spin {spin}{sky}", fontsize=10, color='#191919', loc='left')
    ax.axis('off')
fig.tight_layout()
fig.savefig('figures/prototype.png', dpi=100)
