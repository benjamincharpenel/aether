"""What can be checked without ears: levels, balance, clashes written in the score, clicks. It does not judge the music."""
import re
import subprocess
import sys
import numpy as np
import horizon
from mixing import true_peak
from sampler import RATE, read_wav


def loudness(path):
    """EBU R128, measured by ffmpeg: integrated, range, momentary curve."""
    log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=framelog=verbose', '-f', 'null', '-'], capture_output=True, text=True).stderr
    whole = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1])
    spread = float(re.findall(r'LRA:\s+(-?[\d.]+) LU', log)[-1])
    return whole, spread


def short_term(x, seconds=3.0):
    n = int(seconds * RATE)
    return [10 * np.log10((x[i:i + n] ** 2).mean() + 1e-12) for i in range(0, len(x) - n, n)]


def clashes():
    """Semitones and minor ninths held together for a beat or more, below or around the tune."""
    score = [(w, horizon.NOTE(n), b, b + l) for w, n, b, l, *_ in horizon.build() if w not in ('harp', 'chimes')]
    found = []
    for i, (w1, n1, a1, z1) in enumerate(score):
        for w2, n2, a2, z2 in score[i + 1:]:
            shared = min(z1, z2) - max(a1, a2)
            if shared >= 1.0 and abs(n1 - n2) in (1, 13):
                at = max(a1, a2)
                found.append((int(at // 40), at % 40 // 4 + 1, w1, horizon.SCALE[n1 % 12] + str(n1 // 12 - 1), w2, horizon.SCALE[n2 % 12] + str(n2 // 12 - 1), round(shared, 1)))
    return found


if __name__ == '__main__':
    for path in sys.argv[1:]:
        x = read_wav(path)
        whole, spread = loudness(path)
        print(f'{path.split("/")[-1]}: {len(x) / RATE:.1f} s, {whole} LUFS, range {spread} LU, true peak {20 * np.log10(true_peak(x)):.1f} dB')
        curve = short_term(x)
        jumps = max((abs(a - b) for a, b in zip(curve[1:-3], curve[2:-2])), default=0)
        print('  level every 21 s:', ' '.join(f'{np.mean(curve[i:i + 7]):.0f}' for i in range(0, len(curve), 7)), f'| largest step between 3 s windows {jumps:.1f} dB')
        spec = np.abs(np.fft.rfft(x.mean(axis=1)[:2 ** 24])) ** 2
        f = np.fft.rfftfreq(min(2 ** 24, len(x)), 1 / RATE)
        bands = [(20, 60), (60, 250), (250, 1000), (1000, 2500), (2500, 5000), (5000, 12000)]
        print('  share by band:', ', '.join(f'{a}-{b} Hz {10 * np.log10(spec[(f >= a) & (f < b)].sum() / spec.sum()):.0f} dB' for a, b in bands))
        d = np.abs(np.diff(x, axis=0)).max(axis=1)
        local = np.convolve(d, np.ones(2400) / 2400, 'same')
        print('  clicks:', int((d > 14 * local + 0.004).sum()), '| left/right', f'{10 * np.log10((x[:, 0] ** 2).mean() / (x[:, 1] ** 2).mean()):+.1f} dB', '| mono loss', f'{10 * np.log10((x.mean(axis=1) ** 2).mean() / (x ** 2).mean()):.1f} dB')
    if any('horizon' in p for p in sys.argv[1:]):
        for c in clashes():
            print('  clash', *c)
