"""How two versions differ where softness is heard: edges, brightness, weight, swells. Measures, not taste."""
import sys
import numpy as np
from analyse import loudness
from sampler import RATE, read_wav


def portrait(path):
    x = read_wav(path)
    mono = x.mean(axis=1)
    hop, size = 480, 2048
    frames = np.lib.stride_tricks.sliding_window_view(mono, size)[::hop] * np.hanning(size)
    spec = np.abs(np.fft.rfft(frames, axis=1))
    f = np.fft.rfftfreq(size, 1 / RATE)
    power = (spec ** 2).sum(axis=1)
    loud = power > np.percentile(power, 20)
    # Edge of the attacks: how much louder the sound gets within 40 ms, for its sharpest moments.
    env = 10 * np.log10(np.convolve(power, np.ones(2) / 2, 'same') + 1e-9)
    rise = env[4:] - env[:-4]
    share = lambda a, b: 10 * np.log10((spec[:, (f >= a) & (f < b)] ** 2).sum() / (spec ** 2).sum())
    whole, spread = loudness(path)
    level = [10 * np.log10((x[i:i + 21 * RATE] ** 2).mean()) for i in range(21 * RATE, 336 * RATE, 21 * RATE)]
    return {
        'loudness, LUFS': whole, 'range, LU': spread,
        'sharpest rises in 40 ms, dB (99th centile)': np.percentile(rise[loud[4:]], 99),
        'sudden rises over 4 dB, per minute': (np.diff((rise > 4).astype(int)) == 1).sum() / (len(x) / RATE / 60),
        'brightness: spectral centroid, Hz': ((spec[loud] * f).sum(axis=1) / spec[loud].sum(axis=1)).mean(),
        'share of 2 to 5 kHz, dB': share(2000, 5000), 'share of 5 to 12 kHz, dB': share(5000, 12000), 'share under 90 Hz, dB': share(20, 90),
        'loudest page over the average one, dB': max(level) - np.mean(level),
    }


if __name__ == '__main__':
    a, b = portrait(sys.argv[1]), portrait(sys.argv[2])
    for k in a:
        print(f'{k:46s} {a[k]:9.1f} {b[k]:9.1f}')
