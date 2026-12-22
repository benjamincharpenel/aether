"""Reads recorded instruments and plays notes with them. numpy only."""
import re
import struct
import numpy as np

RATE = 48000
NAMES = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def midi(name):
    """'A4' is 69."""
    m = re.fullmatch(r'([A-G][#b]?)(-?\d)', name)
    return NAMES[m[1]] + 12 * (int(m[2]) + 1)


def hertz(note):
    return 440.0 * 2 ** ((note - 69) / 12)


def read_wav(path):
    """Stereo float samples at RATE."""
    data = open(path, 'rb').read()
    at, fmt, raw = 12, None, None
    while at < len(data) - 8:
        kind, size = data[at:at + 4], struct.unpack('<I', data[at + 4:at + 8])[0]
        if kind == b'fmt ':
            fmt = struct.unpack('<HHIIHH', data[at + 8:at + 24])
        elif kind == b'data':
            raw = data[at + 8:at + 8 + size]
        at += 8 + size + (size & 1)
    channels, rate, bits = fmt[1], fmt[2], fmt[5]
    if bits == 24:
        b = np.frombuffer(raw[:len(raw) // 3 * 3], np.uint8).reshape(-1, 3).astype(np.int32)
        x = ((b[:, 0] << 8 | b[:, 1] << 16 | b[:, 2] << 24) >> 8) / 2 ** 23
    elif bits == 16:
        x = np.frombuffer(raw[:len(raw) // 2 * 2], np.int16) / 2 ** 15
    elif fmt[0] == 3 or bits == 32:
        x = np.frombuffer(raw[:len(raw) // 4 * 4], np.float32 if fmt[0] in (3, 65534) else np.int32).astype(float)
        if fmt[0] == 1:
            x = x / 2 ** 31
    else:
        raise ValueError(f'{path}: {bits} bits')
    x = x[:len(x) // channels * channels].reshape(-1, channels)
    x = np.repeat(x, 2, axis=1) if channels == 1 else x[:, :2]
    return resample(x, rate / RATE) if rate != RATE else x.astype(np.float64)


def resample(x, step, length=None):
    """Reads x at `step` source samples per output sample: a constant, or one value per output sample."""
    if np.isscalar(step):
        n = int((len(x) - 4) / step) if length is None else length
        pos = np.arange(n) * step
    else:
        pos = np.concatenate([[0], np.cumsum(step)[:-1]])
    pos = np.clip(pos, 0, len(x) - 4) + 1
    i = pos.astype(np.int64)
    f = (pos - i)[:, None]
    i = np.clip(i, 1, len(x) - 3)
    a, b, c, d = x[i - 1], x[i], x[i + 1], x[i + 2]
    # Catmull-Rom interpolation.
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))


def pitch_of(x, around=None):
    """Fundamental of a steady tone in hertz, by normalised autocorrelation of its middle."""
    mono = x.mean(axis=1)
    e = np.abs(mono)
    start = int(np.argmax(e > e.max() * 0.2)) + RATE // 5
    piece = mono[start:start + 32768]
    if len(piece) < 8192:
        piece = mono[-8192:]
    piece = piece - piece.mean()
    n = 2 ** int(np.ceil(np.log2(2 * len(piece))))
    spec = np.fft.rfft(piece * np.hanning(len(piece)), n)
    ac = np.fft.irfft(np.abs(spec) ** 2)
    lo, hi = (int(RATE / 4500), int(RATE / 28)) if around is None else (int(RATE / (around * 1.06)), int(RATE / (around * 0.94)) + 2)
    ac = ac / ac[0]
    w = ac[lo:hi]
    if around is None:
        peaks = [k for k in range(1, len(w) - 1) if w[k] > w[k - 1] and w[k] >= w[k + 1]]
        best = max((w[k] for k in peaks), default=0)
        k = next((k for k in peaks if w[k] > 0.9 * best), int(np.argmax(w)))
    else:
        k = int(np.clip(np.argmax(w), 1, len(w) - 2))
    y0, y1, y2 = w[k - 1], w[k], w[k + 1]
    shift = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2 + 1e-12)
    return RATE / (lo + k + shift)
