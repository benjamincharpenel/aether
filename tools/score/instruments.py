"""The recorded instruments of the score, and how a note is played on each."""
import glob
import os
import re
import numpy as np
from sampler import RATE, hertz, midi, pitch_of, read_wav, resample

VSCO, VCSL = 'VSCO-2-CE', 'VCSL'
# folder, pattern, layers from soft to loud, octaves between the written name and the sound
INSTRUMENTS = {
    'violins': (f'{VSCO}/Strings/Violin Section/susVib', r'_([A-G]#?\d)_(v\d)\.wav', ['v1', 'v2'], 1),
    'violas': (f'{VSCO}/Strings/Viola Section/susvib', r'_([A-G]#?\d)_(v\d)_1\.wav', ['v1', 'v2'], 1),
    'cellos': (f'{VSCO}/Strings/Cello Section/susvib', r'_([A-G]#?\d)_(v\d)_1\.wav', ['v1', 'v3'], 1),
    'bass': (f'{VSCO}/Strings/Solo Contrabass/SusVib', r'_([A-G]#?\d)_(v\d)_rr1\.wav', ['v1', 'v3'], 1),
    'horn': (f'{VSCO}/Brass/F Horn/sus', r'_([A-G]#?\d)_(v\d)_1\.wav', ['v1', 'v2'], 1),
    'flute': (f'{VSCO}/Woodwinds/Flute/susvib', r'_([A-G]#?\d)_(v\d)_1\.wav', ['v1'], 1),
    'piano': (f'{VCSL}/Chordophones/Zithers/Grand Piano, Steinway B/Sus', r'_([A-G]#?\d)_(vl\d)_rr1\.wav', ['vl2', 'vl3'], 0),
    'harp': (f'{VCSL}/Chordophones/Composite Chordophones/Concert Harp', r'_([A-G]#?\d)_(mf)\d?\.wav', ['mf'], 0),
    'chimes': (f'{VCSL}/Idiophones/Struck Idiophones/Hand Chimes', r'_([A-G]#?\d)_(r01)_main\.wav', ['r01'], 1),
    'glass': (f'{VCSL}/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow', r'_([A-G]#?\d)_(Slow)_\d_Main\.wav', ['Slow'], 1),
    'bowed': (f'{VCSL}/Idiophones/Struck Idiophones/Vibraphone/Bowed', r'_([A-G]#?\d)_(rr1)_Main\.wav', ['rr1'], 1),
    'vibes': (f'{VCSL}/Idiophones/Struck Idiophones/Vibraphone/Soft Mallets', r'_([A-G]#?\d)_(v\d)_rr1_Main\.wav', ['v1'], 1),
}
BOWED = {'violins', 'violas', 'cellos', 'bass', 'horn', 'flute', 'glass', 'bowed'}


def window_level(x, seconds=0.8):
    """RMS of the loudest stretch, so that quiet and loud recordings come out even."""
    e = (x ** 2).mean(axis=1)
    n = int(seconds * RATE)
    c = np.concatenate([[0], np.cumsum(e)])
    if len(e) <= n:
        return float(np.sqrt(e.mean()) + 1e-9)
    return float(np.sqrt((c[n:] - c[:-n]).max() / n) + 1e-9)


class Instrument:
    def __init__(self, library, name, used):
        folder, pattern, self.layers, octave = INSTRUMENTS[name]
        self.name, self.used = name, used
        self.library = library
        self.files = {}
        for path in sorted(glob.glob(os.path.join(glob.escape(os.path.join(library, folder)), '*.wav'))):
            m = re.search(pattern, os.path.basename(path))
            if m and m[2] in self.layers:
                self.files.setdefault(m[2], {})[midi(m[1]) + 12 * octave] = path
        if not self.files:
            raise FileNotFoundError(f'{name}: nothing in {folder}')
        self.cache = {}

    def sample(self, layer, note):
        """Nearest recording: its samples, its true pitch, its level."""
        notes = self.files[layer]
        # Bringing a sound down keeps it natural better than bringing it up.
        near = min(notes, key=lambda n: (abs(n - note) + (0.4 if n < note else 0)))
        key = (layer, near)
        if key not in self.cache:
            path = notes[near]
            x = read_wav(path)
            e = np.abs(x).max(axis=1)
            start = max(0, int(np.argmax(e > e.max() * (0.02 if self.name in BOWED else 0.05))) - int(0.004 * RATE))
            x = x[start:]
            x = x - x.mean(axis=0)
            true = 69 + 12 * np.log2(pitch_of(x, hertz(near)) / 440)
            if abs(true - near) > 0.7:
                true = near
            self.used.add(os.path.relpath(path, self.library))
            self.cache[key] = (x, true, window_level(x))
        return self.cache[key]

    def play(self, note, seconds, dyn, attack, release, rng):
        """One note as stereo samples, at a level that depends on `dyn` (0 to 1) alone."""
        k = float(np.clip((dyn - 0.35) / 0.4, 0, 1)) if len(self.layers) > 1 else 0.0
        parts = [(self.layers[0], np.cos(k * np.pi / 2)), (self.layers[-1], np.sin(k * np.pi / 2))] if len(self.layers) > 1 else [(self.layers[0], 1.0)]
        n = int((seconds + release) * RATE)
        out = np.zeros((n, 2))
        for layer, weight in parts:
            if weight < 0.03:
                continue
            x, true, level = self.sample(layer, note)
            step = 2 ** ((note - true + rng.normal(0, 0.02)) / 12)
            y = resample(x, step, min(n, int((len(x) - 8) / step)))
            # A bowed note longer than its recording goes on with a second bow, without a seam.
            if self.name in BOWED and len(y) < n:
                y = self.extend(y, n)
            out[:len(y)] += y * (weight / level)
        t = np.arange(n) / RATE
        env = np.ones(n)
        if attack > 0:
            a = np.clip(t / attack, 0, 1)
            env *= a * a * (3 - 2 * a)
        r = np.clip((t - seconds) / release, 0, 1)
        env *= np.cos(r * np.pi / 2) ** 2
        return out * env[:, None] * 10 ** ((-26 + 24 * dyn) / 20)

    @staticmethod
    def extend(y, n):
        fade = min(int(1.6 * RATE), len(y) // 4)
        body = y[int(0.8 * RATE):len(y) - int(0.6 * RATE)]
        fade = min(fade, len(body) // 3)
        out = np.zeros((n + len(body), 2))
        at = len(y) - int(0.6 * RATE)
        out[:at] = y[:at]
        up = np.sin(np.linspace(0, np.pi / 2, fade))[:, None]
        while at < n:
            begin = at - fade
            out[begin:at] *= up[::-1]
            piece = body.copy()
            piece[:fade] *= up
            out[begin:begin + len(piece)] += piece
            at = begin + len(piece)
        return out[:n]
