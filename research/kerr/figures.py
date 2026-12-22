"""Figures of docs/singularity-ii, drawn from results/ and from the closed forms. Nothing is drawn by hand."""
import json

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np

import kerr as K
from disk import flux, newton, peak

INK, SOFT = '#191919', '#666666'
BLUE, ORANGE, AQUA = '#257de0', '#f47230', '#00b894'
plt.rcParams.update({'font.size': 11, 'text.color': INK, 'axes.labelcolor': SOFT, 'xtick.color': SOFT, 'ytick.color': SOFT, 'axes.edgecolor': '#cccccc',
                     'axes.spines.top': False, 'axes.spines.right': False, 'axes.grid': True, 'grid.color': '#ececec', 'grid.linewidth': 0.8, 'axes.axisbelow': True,
                     'lines.linewidth': 2, 'axes.titlesize': 12, 'axes.titlelocation': 'left', 'legend.frameon': False, 'figure.facecolor': 'white'})


def save(fig, name):
    fig.tight_layout()
    fig.savefig(f'figures/{name}.png', dpi=150)
    plt.close(fig)


def comma(v, _=None):
    return f'{v:g}'.replace('.', ',')


def disk_profiles():
    fig, ax = plt.subplots(1, 2, figsize=(11, 4.4))
    r = np.linspace(3.0005, 20, 1500)
    fn, fp = newton(2 * r, 6.0), flux(2 * r, 0.0, 6.0)
    top = peak(lambda q: flux(q, 0.0, 6.0), 6.0)[1]
    for f, c, name, at, dy in ((fn, ORANGE, 'Actuel (Shakura-Sunyaev)', 6.0, 0.10), (fp, BLUE, 'Relativiste (Page-Thorne)', 5.2, -0.52)):
        t = (f / top) ** 0.25
        ax[0].plot(r, t, color=c)
        ax[0].annotate(name, (at, np.interp(at, r, t)), xytext=(at + 1, np.interp(at, r, t) + dy), color=INK)
        i = np.argmax(t)
        ax[0].plot(r[i], t[i], 'o', color=c, ms=8, mec='white', mew=2)
    ax[0].set(title='Température, même débit, bord à 3 r_s', xlabel='Rayon (r_s)', ylabel='T / T_max relativiste', xlim=(2.5, 20), ylim=(0, 1.35))
    rows = json.load(open('results/disk.json'))['E-17']
    x = np.linspace(3, 9, 61)
    curves = {'same_mdot': ('même débit', AQUA), 'same_power': ('même puissance', BLUE), 'shown_today': ('affiché aujourd’hui', ORANGE)}
    fixed = 1 - np.sqrt(8 / 9)
    val = {k: [] for k in curves}
    for q in x:
        m = 2 * q
        a, b = peak(lambda r: newton(r, m), m)[1], peak(lambda r: flux(r, 0.0, m), m)[1]
        eta = 1 - K.orbit_energy(m, 0.0)
        val['same_mdot'].append((a / b) ** 0.25)
        val['same_power'].append((a * 2 * m / (b / eta)) ** 0.25)
        val['shown_today'].append((a / fixed / (b / eta)) ** 0.25)
    for k, (name, c) in curves.items():
        y = 100 * (np.array(val[k]) - 1)
        ax[1].plot(x, y, color=c)
        ax[1].annotate(name, (9, y[-1]), xytext=(6, {'same_mdot': 5, 'same_power': -5, 'shown_today': 0}[k]), textcoords='offset points', va='center', color=INK, annotation_clip=False)
    ax[1].axhline(0, color='#999999', lw=1)
    ax[1].set(title='Écart de la température maximale (%)', xlabel='Bord interne (r_s)', xlim=(3, 9))
    fig.subplots_adjust(right=0.85)
    del rows
    save(fig, 'e17')


def radii():
    fig, ax = plt.subplots(1, 2, figsize=(11, 4.6))
    a = np.concatenate([np.linspace(-1, 0.9, 400), 1 - np.geomspace(0.1, 1e-7, 400)])
    lines = [(K.isco(a), ORANGE, 'dernière orbite stable', (-0.55, 7.9)), (K.photon_orbit(a), BLUE, 'orbite de la lumière', (-0.75, 4.15)),
             (np.full_like(a, 2), AQUA, 'limite statique (équateur)', (-0.93, 2.15)), (K.horizon(a), '#6a4ce2', 'horizon', (-0.2, 1.5))]
    for y, c, name, at in lines:
        ax[0].plot(a, y, color=c)
        ax[0].annotate(name, at, color=INK)
    ax[0].set(title='Rayons à l’équateur, selon le spin', xlabel='Spin (positif : même sens que le disque)', ylabel='Rayon (GM/c²)', xlim=(-1, 1), ylim=(0, 9.3))
    ax[1].plot(a, 100 * (1 - K.orbit_energy(K.isco(a), a)), color=BLUE)
    rows = [r for r in json.load(open('results/disk.json'))['spins']]
    ax[1].plot([r['a'] for r in rows], [100 * r['with_capture'] for r in rows], 'o', color=ORANGE, ms=8, mec='white', mew=2)
    ax[1].annotate('énergie de liaison', (0.55, 11), color=INK, ha='right')
    ax[1].annotate('lumière avalée déduite', (0.93, 25), color=INK, ha='right')
    ax[1].set(title='Rendement du disque (%)', xlabel='Spin', xlim=(-1, 1), ylim=(0, 43))
    save(fig, 'radii')


def meridian():
    fig, axes = plt.subplots(1, 3, figsize=(11, 4.2), sharey=True)
    t = np.linspace(0, 2 * np.pi, 600)
    for ax, a in zip(axes, (0.0, 0.9, 0.998)):
        # Cartesian Kerr-Schild: x = sqrt(r^2 + a^2) sin(theta), z = r cos(theta).
        plot = lambda r: (np.sqrt(r * r + a * a) * np.sin(t), r * np.cos(t))
        ex, ez = plot(K.static_limit(a, np.cos(t)))
        hx, hz = plot(np.full_like(t, K.horizon(a)))
        ax.fill(ex, ez, color='#cde2fb')
        ax.fill(hx, hz, color='#191919')
        ax.plot(ex, ez, color=BLUE)
        for s in (-1, 1):
            m = np.sqrt(K.isco(a) ** 2 + a * a)
            ax.plot([s * m, s * 7], [0, 0], color=ORANGE, lw=4, solid_capstyle='butt')
        ax.set(title=f'spin {comma(a)}', aspect='equal', xlim=(-7, 7), ylim=(-3, 3), xlabel='GM/c²')
    axes[1].annotate('ergosphère', (1.2, 1.35), xytext=(2.6, 2.3), color=INK, arrowprops=dict(arrowstyle='-', color=SOFT))
    axes[1].annotate('horizon', (0.3, -0.7), xytext=(2.4, -2.4), color=INK, arrowprops=dict(arrowstyle='-', color='#999999'))
    axes[1].annotate('disque', (-5.2, 0.35), color=INK)
    save(fig, 'meridian')


def shadows():
    fig, ax = plt.subplots(1, 2, figsize=(10.5, 5.2), sharey=True)
    def curve(a, inc):
        s, c = np.sin(np.radians(inc)), np.cos(np.radians(inc))
        r = np.linspace(K.photon_orbit(a), K.photon_orbit(-a), 200001)
        lam, eta = K.critical_constants(r, a)
        b2 = eta + a * a * c * c - (lam * c / s) ** 2
        ok = b2 >= 0
        return np.concatenate([-lam[ok] / s, (-lam[ok] / s)[::-1]]), np.concatenate([np.sqrt(b2[ok]), -np.sqrt(b2[ok])[::-1]])
    t = np.linspace(0, 2 * np.pi, 400)
    ax[0].plot(np.sqrt(27) * np.cos(t), np.sqrt(27) * np.sin(t), color='#999999', label='spin 0')
    for a, c in ((0.5, AQUA), (0.9, BLUE), (0.998, ORANGE)):
        ax[0].plot(*curve(a, 90), color=c, label=f'spin {comma(a)}')
    ax[0].set(title='Vu dans le plan du disque', xlabel='α (GM/c²)', ylabel='β (GM/c²)')
    for inc, c in ((30, AQUA), (60, BLUE), (89, ORANGE)):
        ax[1].plot(*curve(0.998, inc), color=c, label=f'{inc}° de l’axe')
    ax[1].set(title='Spin 0,998, selon l’inclinaison', xlabel='α (GM/c²)')
    for x in ax:
        x.set_aspect('equal')
        x.set(xlim=(-7, 8), ylim=(-6.3, 6.3))
        x.legend(loc='center', fontsize=10)
    save(fig, 'shadows')


def accuracy():
    table = json.load(open('results/compare.json'))['table']
    conv = json.load(open('results/validate.json'))['convergence, median exit error (rad)']
    fig, ax = plt.subplots(1, 2, figsize=(11, 4.6))
    for kind, c, name, at in (('mino', BLUE, 'temps de Mino, sans pôle', (9, 9e-6)), ('schild', ORANGE, 'Kerr-Schild', (80, 2.2e-3)), ('hamilton', AQUA, 'Boyer-Lindquist', (95, 0.75))):
        rows = [(v['steps'][0], v['exit'][2]) for k, v in table.items() if k.startswith(kind + ' f32')]
        ax[0].plot(*zip(*rows), 'o-', color=c, ms=8, mec='white', mew=2)
        ax[0].annotate(name, at, color=INK)
    ax[0].axhline(np.radians(40) / 1080, color='#999999', lw=1, ls=(0, (4, 4)))
    ax[0].annotate('un pixel en 1080p', (115, 8.2e-4), color=SOFT, fontsize=10)
    ax[0].set(yscale='log', xscale='log', title='Simple précision : erreur du centile 99 (rad)', xlabel='Pas par rayon, médiane', xlim=(8, 330), ylim=(5e-6, 6))
    ax[0].xaxis.set_major_locator(matplotlib.ticker.FixedLocator([10, 30, 100, 200]))
    ax[0].xaxis.set_major_formatter(comma)
    ax[0].xaxis.set_minor_formatter(matplotlib.ticker.NullFormatter())
    h, e = conv['steps'], conv['errors']
    ax[1].plot(h, e, 'o-', color=BLUE, ms=8, mec='white', mew=2)
    ax[1].plot(h, [e[1] * (x / h[1]) ** 4 for x in h], color='#999999', lw=1, ls=(0, (4, 4)))
    ax[1].annotate('pente d’ordre 4', (0.075, 1.6e-7), color=SOFT, fontsize=10)
    ax[1].set(yscale='log', xscale='log', title='Double précision : convergence (rad, médiane)', xlabel='Pas (radians)')
    ax[1].xaxis.set_major_locator(matplotlib.ticker.FixedLocator(h))
    ax[1].xaxis.set_major_formatter(comma)
    ax[1].xaxis.set_minor_formatter(matplotlib.ticker.NullFormatter())
    save(fig, 'accuracy')


if __name__ == '__main__':
    np.seterr(all='ignore')
    for f in (disk_profiles, radii, meridian, shadows, accuracy):
        f()
