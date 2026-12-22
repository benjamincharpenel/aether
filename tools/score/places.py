"""
The ambience and the sounds of the interface, from the same instruments as the score.

Everything holds on D, A and E, the notes shared by every page of Beyond the Horizon: whatever is
playing, the two agree. ARTISTIC: none of this is a signal, and nothing is heard in the void of space.
"""
import numpy as np
from instruments import Instrument
from mixing import convolve, hall, high_cut, low_cut, place, shape, shelf
from sampler import RATE, midi, read_wav, resample


def drift(n, seconds, rng, low, high):
    """A slow, smooth, endless wandering between two values: its end meets its start."""
    points = max(4, round(n / RATE / seconds))
    v = rng.uniform(size=points)
    t = np.arange(n) / n * points
    i = t.astype(int)
    f = t - i
    f = f * f * (3 - 2 * f)
    return low + (high - low) * (v[i % points] * (1 - f) + v[(i + 1) % points] * f)


def circle(events, n):
    """Lays sounds on a closed loop: what passes the end goes on at the start."""
    out = np.zeros((n, 2))
    for at, y in events:
        i = int(at * RATE) % n
        while len(y):
            part = y[:n - i]
            out[i:i + len(part)] += part
            y, i = y[len(part):], 0
    return out


def round_room(x, ir):
    """Reverberation whose tail also goes round the loop."""
    y = convolve(x, ir)
    out = y[:len(x)].copy()
    rest = y[len(x):]
    while len(rest):
        out[:len(rest[:len(x)])] += rest[:len(x)]
        rest = rest[len(x):]
    return out


def breath(n, rng, low, high, slow):
    """Moving air: noise in a wide band, swelling and fading, its colour changing."""
    out = np.zeros((n, 2))
    edges = np.geomspace(low, high, 5)
    f = np.maximum(np.fft.rfftfreq(n, 1 / RATE), 1)
    for a, b in zip(edges[:-1], edges[1:]):
        gate = low_cut(f, a, 2) * high_cut(f, b, 2) / np.sqrt(f)
        for c in range(2):
            y = np.fft.irfft(np.fft.rfft(rng.normal(size=n)) * gate, n)
            out[:, c] += y / np.sqrt((y ** 2).mean()) * drift(n, slow, rng, 0.0, 1.0) ** 2
    return out / np.sqrt((out ** 2).mean())


def even(x, amount=0.6, seconds=6.0):
    """Brings slow swells closer to their average, by `amount`, and left closer to right. Goes round the loop."""
    n = int(seconds * RATE)
    k = np.fft.rfft(np.ones(n) / n, len(x))
    p = np.stack([np.maximum(np.fft.irfft(np.fft.rfft(x[:, c] ** 2) * k, len(x)), 1e-12) for c in range(2)], axis=1)
    p = np.roll(p, -n // 2, axis=0)
    both = np.log(p.mean(axis=1))
    x = x * np.exp(-0.5 * amount * (both - both.mean()))[:, None]
    side = np.sqrt((x ** 2).mean(axis=0))
    return x * (side.mean() / side)


def horizon_air(library, used):
    """The far layer: air, bowed metal, glass, a very distant section of violins. 204 seconds."""
    rng = np.random.default_rng(204)
    n = 204 * RATE
    who = {k: Instrument(library, k, used) for k in ('bowed', 'glass', 'violins')}
    # Always two sounds at once, each entering while the last one leaves.
    order = [('bowed', 'D4', 0.3), ('violins', 'A4', 0.24), ('glass', 'D5', 0.26), ('bowed', 'A4', 0.27), ('violins', 'E5', 0.2), ('bowed', 'D4', 0.28),
             ('glass', 'A4', 0.27), ('violins', 'D5', 0.21), ('bowed', 'A4', 0.27), ('glass', 'E5', 0.22), ('violins', 'A4', 0.24), ('bowed', 'E5', 0.2)]
    plan = [(k, note, i * 17, 21, dyn, 0.45 * (-1) ** i) for i, (k, note, dyn) in enumerate(order)]
    events = [(at, place(who[k].play(midi(note), length, dyn, 5.0, 6.0, rng), pan)) for k, note, at, length, dyn, pan in plan]
    tones = shape(circle(events, n), lambda f: low_cut(f, 180) * high_cut(f, 3000))
    air = shape(breath(n, rng, 260, 2600, 17), lambda f: high_cut(f, 1800)) * 0.02
    wet = round_room(tones + 0.4 * air, hall(8.0, 11, high=0.25))
    return even(0.35 * tones + 1.0 * wet, 0.85, 4.0) + 1.0 * air


def horizon_depth(library, used):
    """The near layer: low strings that swell and rest, a struck gong slowed down fourfold. 170 seconds."""
    rng = np.random.default_rng(170)
    n = 170 * RATE
    who = {k: Instrument(library, k, used) for k in ('bass', 'cellos')}
    plan = [('bass', 'D2', 0, 15, 0.3, 0.1), ('cellos', 'A2', 11, 15, 0.22, 0.4), ('cellos', 'D2', 29, 14, 0.24, -0.3), ('bass', 'A1', 44, 15, 0.28, 0.0),
            ('cellos', 'E3', 55, 13, 0.16, 0.3), ('cellos', 'A2', 72, 15, 0.22, -0.2), ('bass', 'D2', 85, 16, 0.3, 0.1), ('cellos', 'D3', 101, 14, 0.18, 0.35),
            ('bass', 'A1', 118, 14, 0.26, -0.1), ('cellos', 'A2', 130, 15, 0.2, 0.2), ('cellos', 'D2', 148, 15, 0.24, -0.35)]
    events = [(at, place(who[k].play(midi(note), length, dyn, 5.0, 6.0, rng), pan)) for k, note, at, length, dyn, pan in plan]
    gong = 'VCSL/Idiophones/Struck Idiophones/Gong 1/gong_p.wav'
    used.add(gong)
    g = resample(read_wav(f'{library}/{gong}'), 0.25)
    g = g / np.abs(g).max() * np.minimum(1, np.arange(len(g)) / (5 * RATE))[:, None] * 0.05
    events += [(at, place(g, pan)) for at, pan in ((20, 0.2), (76, -0.3), (133, 0.1))]
    tones = shape(circle(events, n), lambda f: low_cut(f, 36) * high_cut(f, 520))
    ground = shape(breath(n, rng, 45, 220, 23), lambda f: high_cut(f, 160)) * 0.006
    wet = round_room(tones, hall(7.0, 13, high=0.2))
    return even(0.6 * tones + 0.8 * wet) + ground


# Interface: two or three notes at most, taken from the motif (A, E, F#) and from D.
SIGNS = {
    'open': ([('harp', 'A4', 0.0, 0.34, -0.15), ('harp', 'E5', 0.075, 0.3, 0.15)], 1.0),
    'close': ([('harp', 'E5', 0.0, 0.28, 0.15), ('harp', 'A4', 0.075, 0.28, -0.15)], 0.9),
    'select': ([('vibes', 'A4', 0.0, 0.32, 0.0), ('harp', 'F#5', 0.05, 0.3, 0.1)], 1.2),
    'confirm': ([('vibes', 'D5', 0.0, 0.32, -0.05), ('vibes', 'A5', 0.09, 0.26, 0.1)], 1.3),
    'on': ([('vibes', 'E5', 0.0, 0.3, 0.05)], 0.9),
    'off': ([('vibes', 'A4', 0.0, 0.28, -0.05)], 0.8),
    'enter': ([('vibes', 'A4', 0.0, 0.34, -0.25), ('vibes', 'E5', 0.24, 0.32, 0.2), ('harp', 'F#5', 0.52, 0.3, 0.0), ('chimes', 'D5', 0.52, 0.16, 0.1)], 3.0),
    'leave': ([('harp', 'F#5', 0.0, 0.28, 0.1), ('vibes', 'A4', 0.2, 0.3, -0.15)], 2.0),
}


def sign(library, used, name):
    rng = np.random.default_rng(sum(map(ord, name)))
    notes, seconds = SIGNS[name]
    n = int((seconds + 0.6) * RATE)
    x = np.zeros((n, 2))
    for who, note, at, dyn, pan in notes:
        y = place(Instrument(library, who, used).play(midi(note), seconds * 0.55, dyn, 0.006, seconds * 0.6, rng), pan, 0.6)
        i = int(at * RATE)
        x[i:i + len(y)] += y[:n - i]
    x = shape(x, lambda f: low_cut(f, 170) * shelf(f, 3500, -7))
    y = 0.8 * x + 0.5 * convolve(x, hall(1.7, 5, high=0.3, predelay=0.012))[:n]
    tail = int(0.35 * RATE)
    y[-tail:] *= np.linspace(1, 0, tail)[:, None] ** 2
    return y
