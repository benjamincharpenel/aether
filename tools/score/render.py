"""Turns the score into sound. See README.md."""
import json
import os
import sys
import time
import wave
from multiprocessing import Pool
import numpy as np
import horizon
import places
import weightless
from instruments import Instrument
from mixing import bell, convolve, hall, high_cut, low_cut, place, shape, shelf, tame, true_peak
from sampler import RATE

# Balance in decibels, place from left (-1) to right (1), width, share of hall, delay before the beat for slow bows.
MIX = {
    'violins': (-6.0, -0.35, 0.8, 0.55, 0.10), 'violins2': (-7.5, 0.10, 0.8, 0.55, 0.10), 'violas': (-6.5, 0.25, 0.8, 0.5, 0.10),
    # The desks that carry the tune: closer, drier.
    'cello': (-0.5, 0.12, 0.6, 0.4, 0.09), 'viola': (-1.0, 0.1, 0.6, 0.42, 0.10),
    'cellos': (-4.5, 0.32, 0.7, 0.45, 0.09), 'bass': (-5.5, 0.12, 0.4, 0.3, 0.09), 'horn': (-9.0, -0.25, 0.6, 0.7, 0.07),
    'flute': (-8.5, 0.15, 0.6, 0.65, 0.05), 'piano': (-1.0, -0.05, 0.75, 0.38, 0.0), 'harp': (-7.0, 0.4, 0.8, 0.5, 0.0),
    'chimes': (-9.0, -0.3, 0.9, 0.75, 0.0), 'glass': (-14.0, 0.3, 1.0, 0.8, 0.2), 'bowed': (-13.0, -0.4, 1.0, 0.8, 0.15),
}
TONE = {
    'violins': lambda f: low_cut(f, 170) * shelf(f, 3800, -5) * bell(f, 2600, -2.5, 0.6),
    'violins2': lambda f: low_cut(f, 170) * shelf(f, 3600, -5) * bell(f, 2600, -2.5, 0.6),
    'violas': lambda f: low_cut(f, 110) * shelf(f, 3600, -4) * bell(f, 1100, -1.5, 0.6),
    'cellos': lambda f: low_cut(f, 60) * shelf(f, 4000, -3) * bell(f, 280, -1.5, 0.7),
    'bass': lambda f: low_cut(f, 34) * high_cut(f, 1800),
    'horn': lambda f: low_cut(f, 90) * high_cut(f, 3200),
    'flute': lambda f: low_cut(f, 220) * shelf(f, 5000, -5),
    'piano': lambda f: low_cut(f, 32) * bell(f, 260, -2.0, 0.8) * shelf(f, 5200, -3.5),
    'harp': lambda f: low_cut(f, 90) * shelf(f, 5000, -3),
    'chimes': lambda f: low_cut(f, 200) * high_cut(f, 5200),
    'glass': lambda f: low_cut(f, 300) * high_cut(f, 4200),
    'bowed': lambda f: low_cut(f, 200) * high_cut(f, 4200),
}


# Highest value of a sound of the interface, in decibels: well under the music.
SIGN_PEAK = -17


def write_wav(path, x):
    """24 bits, stereo."""
    y = np.clip(np.round(x * (2 ** 23 - 1)), -2 ** 23, 2 ** 23 - 1).astype(np.int32)
    raw = y.astype('<i4').view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(RATE)
        w.writeframes(raw)


def clock(beat):
    """Seconds of a beat. Phrases lean forward, then linger; every section still starts on its 42 seconds."""
    section, inside = divmod(beat, 40)
    u = inside / 40
    return (section + u - 0.0045 * np.sin(2 * np.pi * u) - 0.0014 * np.sin(8 * np.pi * u)) * horizon.SECTION


ALIAS = {'violins2': 'violins', 'cello': 'cellos', 'viola': 'violas', 'halo': 'violins', 'lead': 'violins'}
TONE['cello'] = lambda f: low_cut(f, 60) * bell(f, 260, -1.5, 0.7) * shelf(f, 4500, -2)
TONE['viola'] = lambda f: low_cut(f, 110) * shelf(f, 4200, -3)


class Style:
    """How a piece is balanced: sounds, room, and the hand on the fader."""
    piece, mix, tone = horizon, MIX, TONE
    room = {'seconds': 5.2, 'seed': 7}
    wet, late = 0.95, 0.0
    finish = staticmethod(lambda f: low_cut(f, 28, 3) * bell(f, 320, -1.5, 0.8) * shelf(f, 9000, -2))
    # The quiet pages come forward, the summit stays gentle.
    fader = ([0, 25, 45, 85, 130, 168, 205, 215, 252, 262, 292, 302, 336, 392], [4.5, 3, 1.5, 0, 0.5, 2.5, 2.5, 0.5, -0.5, -1.8, -1.8, 1.5, 2, 2.5])


def veiled(tone, at, db):
    return lambda f: tone(f) * shelf(f, at, db)


class Weightless(Style):
    """Further, darker, rounder. The tune is not louder than in the original: what surrounds it makes room."""
    piece = weightless
    mix = {
        **MIX,
        'piano': (-1.5, -0.04, 0.8, 0.52, 0.0), 'vibes': (-8.0, 0.25, 0.8, 0.7, 0.0), 'harp': (-9.0, 0.35, 0.8, 0.62, 0.0),
        'violins': (-8.5, -0.35, 0.9, 0.68, 0.16), 'violins2': (-9.0, 0.12, 0.9, 0.68, 0.16), 'violas': (-7.5, 0.25, 0.9, 0.62, 0.16),
        'cellos': (-6.0, 0.3, 0.8, 0.55, 0.14), 'bass': (-8.5, 0.1, 0.4, 0.4, 0.14), 'halo': (-9.0, 0.05, 1.0, 0.8, 0.0),
        'lead': (-2.0, -0.1, 0.8, 0.58, 0.12), 'cello': (1.5, 0.12, 0.7, 0.48, 0.12), 'viola': (1.5, 0.08, 0.7, 0.5, 0.12),
        'flute': (-9.5, 0.12, 0.7, 0.74, 0.08), 'horn': (-11.0, -0.25, 0.7, 0.8, 0.1), 'glass': (-14.5, 0.3, 1.0, 0.85, 0.2),
    }
    tone = {
        **TONE,
        'piano': veiled(TONE['piano'], 2000, -5.5), 'vibes': lambda f: low_cut(f, 170) * high_cut(f, 3200), 'harp': veiled(TONE['harp'], 2200, -7),
        'violins': veiled(TONE['violins'], 2400, -4), 'violins2': veiled(TONE['violins2'], 2400, -4), 'violas': veiled(TONE['violas'], 2200, -4),
        'cellos': veiled(TONE['cellos'], 2000, -4), 'cello': veiled(TONE['cello'], 2500, -2.5), 'viola': veiled(TONE['viola'], 2600, -2.5),
        'halo': veiled(TONE['violins'], 1900, -6), 'lead': veiled(TONE['violins'], 2800, -3), 'flute': veiled(TONE['flute'], 2600, -5), 'horn': veiled(TONE['horn'], 1500, -4),
    }
    room = {'seconds': 6.8, 'seed': 7, 'high': 0.24, 'predelay': 0.045}
    wet, late = 1.05, 0.025
    finish = staticmethod(lambda f: low_cut(f, 32, 3) * bell(f, 190, 1.0, 0.8) * bell(f, 340, -1.0, 0.6) * bell(f, 2800, -1.0, 0.7) * shelf(f, 7000, -2))
    fader = ([0, 25, 42, 60, 84, 100, 126, 145, 168, 180, 205, 214, 250, 262, 292, 302, 336, 392], [3.5, 2.5, 1, 1, 0, -1, -2, -2, 0, 2.5, 2.5, -1.5, -1.5, -1.5, -1.5, 0.5, 2, 2.5])


def perform(job):
    """One instrument, alone, dry. Each has its own randomness: the others never change it."""
    library, who, score, start, total, style = job
    MIX, TONE, piece = style.mix, style.tone, style.piece
    used = set()
    rng = np.random.default_rng([1915, sum(map(ord, who))])
    player = Instrument(library, ALIAS.get(who, who), used)
    track = np.zeros((total, 2), np.float32)
    early = MIX[who][4]
    for name, beat, beats, dyn, attack, release in score:
        at = clock(beat) - clock(start) - early + abs(rng.normal(0, 0.012 if early == 0 else 0.03)) + style.late * (early == 0)
        y = player.play(piece.NOTE(name), clock(beat + beats) - clock(beat), dyn + rng.normal(0, 0.012), attack, release, rng)
        i = max(0, int(at * RATE))
        y = y[:total - i]
        track[i:i + len(y)] += y
    db, pan, width, _, _ = MIX[who]
    return who, (place(shape(track, TONE[who]), pan, width) * 10 ** (db / 20)).astype(np.float32), used


def music(library, used, only=None, style=Style):
    score, start = {}, only[0] if only else 0
    MIX = style.mix
    for who, *note in style.piece.build():
        if only is None or only[0] <= note[1] < only[1]:
            score.setdefault(who, []).append(note)
    total = int((clock(only[1]) - clock(start) if only else 9 * horizon.SECTION) * RATE) + 14 * RATE
    dry, wet = np.zeros((total, 2)), np.zeros((total, 2))
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        jobs = sorted(((library, who, notes, start, total, style) for who, notes in score.items()), key=lambda j: -len(j[2]))
        for who, y, files in pool.imap_unordered(perform, jobs):
            used |= files
            send = MIX[who][3]
            dry += y * np.sqrt(1 - send ** 2)
            wet += y * send
    room = convolve(wet, hall(**style.room))[:total]
    x = dry + style.wet * shape(room, lambda f: low_cut(f, 110) * shelf(f, 4500, -3))
    x = shape(x, style.finish)
    fade = np.ones(total)
    if only is None:
        at, db = style.fader
        x = x * 10 ** (np.interp(np.arange(total) / RATE, at, db) / 20)[:, None]
        tail = int(6 * RATE)
        fade[-tail:] = np.cos(np.linspace(0, np.pi / 2, tail)) ** 2
    return x * fade[:, None]


def level(x, target, ceiling=0.63):
    """Brings to a loudness (EBU R128, approximated by its weighting and gate), then rides down what would pass -4 dB."""
    w = shape(x, lambda f: low_cut(f, 60, 1) * shelf(f, 1700, 4.0))
    n = int(0.4 * RATE)
    p = np.add.reduceat((w ** 2).sum(axis=1), np.arange(0, len(w), n)) / n
    db = -0.691 + 10 * np.log10(p + 1e-12)
    p = p[db > -70]
    gate = -0.691 + 10 * np.log10(p.mean()) - 10
    p = p[-0.691 + 10 * np.log10(p) > gate]
    return tame(x * 10 ** ((target + 0.691 - 10 * np.log10(p.mean())) / 20), ceiling)


def one(job):
    library, out, what = job
    used, t = set(), time.time()
    if what == 'beyond-the-horizon':
        x = level(music(library, used), -20.0)
    elif what == 'beyond-the-horizon-weightless':
        x = level(music(library, used, style=Weightless), -20.0)
    elif what in ('horizon-air', 'horizon-depth'):
        x = level(getattr(places, what.replace('-', '_'))(library, used), -30.0)
    else:
        x = places.sign(library, used, what)
        x = x / np.abs(x).max() * 10 ** (SIGN_PEAK / 20)
    write_wav(os.path.join(out, f'{what}.wav'), x)
    print(f'{what}: {len(x) / RATE:.1f} s, rendered in {time.time() - t:.0f} s', flush=True)
    return used


if __name__ == '__main__':
    library, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    wanted = sys.argv[3:] or ['beyond-the-horizon', 'beyond-the-horizon-weightless', 'horizon-air', 'horizon-depth', *places.SIGNS]
    used = set()
    for what in wanted:
        used |= one((library, out, what))
    if not sys.argv[3:]:
        json.dump(sorted(used), open(os.path.join(out, 'used.json'), 'w'), indent=1)
