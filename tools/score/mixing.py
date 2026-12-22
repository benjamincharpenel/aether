"""Room, balance and level."""
import numpy as np
from sampler import RATE


def convolve(x, ir):
    n = len(x) + len(ir)
    size = 2 ** int(np.ceil(np.log2(n)))
    return np.stack([np.fft.irfft(np.fft.rfft(x[:, c], size) * np.fft.rfft(ir[:, c], size))[:n] for c in range(2)], axis=1)


def shape(x, curve):
    """Applies a gain that depends on frequency, `curve(hertz)`, without shifting anything in time."""
    size = 2 ** int(np.ceil(np.log2(len(x) + RATE)))
    f = np.fft.rfftfreq(size, 1 / RATE)
    g = curve(np.maximum(f, 1.0))
    return np.stack([np.fft.irfft(np.fft.rfft(x[:, c], size) * g)[:len(x)] for c in range(2)], axis=1)


def low_cut(f, at, order=2):
    r = (f / at) ** (2 * order)
    return np.sqrt(r / (1 + r))


def high_cut(f, at, order=1):
    return 1 / np.sqrt(1 + (f / at) ** (2 * order))


def shelf(f, at, db):
    """Gain in decibels reached well above `at`."""
    k = 1 / (1 + (at / f) ** 2)
    return 10 ** (db * k / 20)


def bell(f, at, db, width=1.0):
    return 10 ** (db * np.exp(-0.5 * (np.log2(f / at) / width) ** 2) / 20)


def hall(seconds, seed, low=1.25, high=0.32, predelay=0.03):
    """A large, dark hall: noise whose highs die first. `seconds` is the decay by 60 dB around 500 Hz."""
    rng = np.random.default_rng(seed)
    n = int(seconds * 1.35 * RATE)
    t = np.arange(n) / RATE
    ir = np.zeros((n, 2))
    edges = [30, 90, 180, 355, 710, 1400, 2800, 5600, 11000]
    size = 2 ** int(np.ceil(np.log2(n)))
    f = np.fft.rfftfreq(size, 1 / RATE)
    for i in range(len(edges) - 1):
        lo, hi = edges[i], edges[i + 1]
        centre = np.sqrt(lo * hi)
        k = np.log2(centre / 500)
        decay = seconds * (1 + (low - 1) * min(1, -k / 2) if k < 0 else 1 + (high - 1) * min(1, k / 4.2))
        band = low_cut(np.maximum(f, 1), lo, 3) * high_cut(np.maximum(f, 1), hi, 3)
        tone = 10 ** (-1.7 * max(0, k) / 20)
        for c in range(2):
            noise = np.fft.irfft(np.fft.rfft(rng.normal(size=n), size) * band)[:n]
            ir[:, c] += noise * np.exp(-6.91 * t / decay) * tone
    # The sound builds up over a few tens of milliseconds, as it does in a hall.
    ir *= (1 - np.exp(-t / 0.045))[:, None]
    ir = np.concatenate([np.zeros((int(predelay * RATE), 2)), ir])
    return ir / np.sqrt((ir ** 2).sum(axis=0)).mean()


def place(x, pan, width=1.0):
    """Constant-power balance, after narrowing the stereo image of the recording."""
    mid, side = x.mean(axis=1), (x[:, 0] - x[:, 1]) / 2 * width
    a = (pan + 1) * np.pi / 4
    return np.stack([(mid + side) * np.cos(a), (mid - side) * np.sin(a)], axis=1) * np.sqrt(2)


def true_peak(x):
    """Highest level between samples, by fourfold oversampling around the loudest places."""
    peak = 0.0
    e = np.abs(x).max(axis=1)
    for at in np.argsort(e)[-400:]:
        a, b = max(0, at - 64), min(len(x), at + 64)
        seg = x[a:b]
        size = len(seg)
        for c in range(2):
            s = np.fft.rfft(seg[:, c] * np.hanning(size) ** 0.02 if size > 8 else seg[:, c])
            peak = max(peak, np.abs(np.fft.irfft(np.concatenate([s, np.zeros(size * 3 // 2)]), size * 4) * 4).max())
    return max(peak, e.max())


def tame(x, ceiling=0.7, look=0.02, release=0.6):
    """Slow limiter: only rides down the few moments that would pass the ceiling."""
    e = np.abs(x).max(axis=1)
    block = 240
    m = e[:len(e) // block * block].reshape(-1, block).max(axis=1)
    need = np.minimum(1, ceiling / np.maximum(m, 1e-9))
    ahead = max(1, int(look * RATE / block))
    need = np.minimum.reduce([np.concatenate([need[k:], np.ones(k)]) for k in range(ahead + 1)])
    g, out, a = 1.0, np.empty(len(need)), np.exp(-block / RATE / release)
    for i, v in enumerate(need):
        g = v if v < g else 1 - (1 - g) * a if 1 - (1 - g) * a < v else v
        out[i] = g
    gain = np.interp(np.arange(len(x)), np.arange(len(out)) * block + block / 2, out)
    return x * gain[:, None]
