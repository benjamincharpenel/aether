"""
Beyond the Horizon, weightless. A softer variation of the same piece.

Same theme, same harmony, same ten bars per view: what changes is how it is played. After the first
listening by the founder, who liked the piece and missed some softness:

  touch        only the softest strokes of the piano, their edge rounded, their highs veiled;
               a breath of violins blooms behind each note of the tune and carries it
  breathing    strings enter over two seconds and more, leave over three, and hold what two chords share
  weight       the bass keeps silent for whole phrases, and enters an octave higher or barely at all
  harmony      fewer dominants: they float on their fourth or ninth and dissolve instead of resolving
  summit       becomes a clearing: the theme opens upwards, thinner and lighter, instead of growing louder
  room         longer, darker, further away
"""
from horizon import BAR, SECTION, SCALE, NOTE, STRINGS, chords, down, notes, raise_octave  # noqa: F401
import horizon

# Bass, cellos, violas, second violins, first violins. A dash is a rest: the air in the piece.
THEME = [
    '- A2 F#3 A3 E4', '- A2 E3 A3 E4', '- B2 F#3 A3 D4', '- B2 F#3 A3 D4', 'D2 D3 F#3 A3 E4',
    'D2 D3 G3 B3 E4', '- E3 G3 B3 D4', '- E3 G3 B3 D4', '- D3 F#3 A3 E4', '- D3 F#3 A3 E4',
]
ANSWER = [
    '- - F#3 A3 F#4', '- - E3 A3 E4', '- - F#3 A3 F#4', '- - D3 A3 D4', 'D2 - F#3 A3 D4',
    'D2 - G3 B3 B4', '- - G3 B3 A4', '- - G3 B3 E4', '- - F#3 A3 E4', '- - F#3 A3 F#4',
]
DESCENT = [
    'Bb1 - D3 F3 C4', 'A1 - C3 F3 C4', 'G1 - D3 F3 D4', 'F1 - D3 A3 C4', '- - Bb2 D3 G3',
    '- - Bb2 F3 Bb3', '- - G3 C4 D4', '- - G3 B3 D4', 'D2 A2 E3 A3 E4', 'D2 A2 E3 A3 E4',
]
RISE = [
    '- - F#3 A3 D4', '- - G3 B3 D4', '- - F#3 A3 D4', '- - E3 A3 E4', 'B1 - F#3 A3 D4',
    'G1 - G3 B3 D4', '- - G3 B3 E4', '- - G3 B3 E4', '- F3 Bb3 D4 F4', '- G3 C4 D4 G4',
]
CLEARING = [
    'D2 A2 F#3 A3 -', 'D2 A2 E3 A3 -', 'B1 B2 D3 A3 -', 'G1 D3 F#3 B3 -', '- D3 A3 D4 -',
    '- D3 G3 B3 -', '- E3 G3 D4 -', '- E3 G3 B3 -', '- F3 Bb3 D4 -', '- G3 C4 E4 -',
]
RISE_TONES = ['B D F# A', 'G A B D', 'F# A D E', 'A E B', 'B D F# A', 'G A B D', 'E G B D', 'A B E', 'Bb C D F', 'C E G D']
CLEARING_TONES = ['D F# A E', 'A E D', 'B D F# A', 'G A B D', 'F# A D E', 'G B D', 'A E D', 'A B E', 'Bb C D F', 'C E G D']


def lingering(tune, beats):
    """How long each note stays over the next: long when they agree, hardly at all when a semitone apart."""
    after = [*tune[1:], None]
    return [0.1 if n and abs(NOTE(n[0]) - NOTE(t[0])) == 1 else beats for t, n in zip(tune, after)]


def build():
    """Every note as (instrument, name, beat, beats, dynamics 0 to 1, attack in seconds, release in seconds)."""
    score = []

    def put(who, name, section, beat, length, dyn, attack=0.0, release=2.0):
        score.append((who, name, section * 40 + beat, length, dyn, attack, release))

    def pads(section, table, dyn, swell=None, only=STRINGS, attack=2.4, release=3.2):
        rows = chords(table)
        for line, who in enumerate(STRINGS):
            bar = 0
            while who in only and bar < len(rows):
                name, last = rows[bar][line], bar
                # What two chords share is held through both: only what changes moves.
                while last + 1 < len(rows) and rows[last + 1][line] == name and last + 1 - bar < 3:
                    last += 1
                if name:
                    put(who, name, section, bar * 4 - 0.4 * (bar > 0), (last - bar + 1) * 4 + 0.8, dyn + (swell[bar] if swell else 0), attack, release)
                bar = last + 1

    def sing(section, text, dyn, halo=0.17, arc=0.03):
        """The tune at the piano, each note followed by a breath of violins that holds it in the air."""
        tune = notes(text)
        low, top = min(NOTE(n) for n, _, _ in tune), max(NOTE(n) for n, _, _ in tune)
        for (name, start, length), linger in zip(tune, lingering(tune, 1.2)):
            lift = arc * (NOTE(name) - low) / max(1, top - low)
            put('piano', name, section, start, length + linger, dyn + lift, 0.022, 2.4)
            if halo and length >= 1.5:
                put('halo', name, section, start + 0.35, length + 0.4, halo + lift, 1.3, 2.6)

    def line(who, section, text, dyn, attack=0.6, release=1.8, legato=0.5, arc=0.04):
        tune = notes(text)
        low, top = min(NOTE(n) for n, _, _ in tune), max(NOTE(n) for n, _, _ in tune)
        for (name, start, length), linger in zip(tune, lingering(tune, legato)):
            put(who, name, section, start, length + linger, dyn + arc * (NOTE(name) - low) / max(1, top - low), attack, release)

    def left_hand(section, table, dyn, bars=range(8), figure=((0, 0), (2, 1))):
        """Two notes a bar at most, and none too low."""
        for bar in bars:
            tones = [n for n in chords(table)[bar] if n]
            root = tones[0]
            while NOTE(root) < NOTE('D2'):
                root = raise_octave(root)
            picks = [root, *tones[1:]]
            for at, i in figure:
                put('piano', picks[min(i, len(picks) - 1)], section, bar * 4 + at, 4.6 - at, dyn - 0.03 * (i > 0), 0.025, 2.4)

    def ripples(who, section, table, dyn, bars, up=0, shape=(0, 2, 3, 4)):
        """Four slow notes a bar, one to a beat, where the original has eight."""
        for bar in bars:
            tones = {NOTE(n + '3') % 12 for n in table[bar].split()}
            ladder = [k for k in range(NOTE('D3') + up, NOTE('D3') + up + 36) if k % 12 in tones]
            for i, s in enumerate(shape):
                put(who, ladder[s], section, bar * 4 + i, min(3.4, 4.2 - i), dyn - 0.02 * (i % 2), 0.014, 2.0)

    # 0 Threshold: nothing begins, something is there.
    put('cellos', 'D3', 0, 0, 24, 0.17, 6.0, 4.0)
    put('cellos', 'A2', 0, 8, 24, 0.16, 5.0, 4.0)
    for name, at, length, dyn in (('D5', 1, 14, 0.18), ('A4', 13, 13, 0.17), ('D5', 25, 14, 0.18)):
        put('glass', name, 0, at, length, dyn, 5.0, 5.0)
    for name, at, dyn in (('A4', 7, 0.24), ('E5', 9, 0.25), ('A4', 17, 0.24), ('E5', 18.5, 0.25), ('F#5', 20, 0.26), ('E5', 26, 0.22), ('D5', 28, 0.22), ('A4', 34, 0.21)):
        put('vibes', name, 0, at, 6, dyn, 0.02, 3.0)
    for row, at, length in (('F#3 A3 E4', 14, 11), ('G3 B3 D4', 24, 9), ('G3 B3 D4', 32, 8.4)):
        for who, name in zip(('violas', 'violins2', 'violins'), row.split()):
            put(who, name, 0, at, length, 0.18, 4.0, 3.6)
    for name, at in (('D3', 16), ('A3', 17), ('D3', 24), ('B3', 25.5), ('E3', 32), ('B3', 33.5)):
        put('piano', name, 0, at, 6, 0.2, 0.025, 2.6)

    # 1 Theme
    pads(1, THEME, 0.2)
    sing(1, horizon.MELODY, 0.31, halo=0.15)
    left_hand(1, THEME, 0.2)
    for name, at in (('E4', 34), ('A4', 35.5), ('E5', 37)):
        put('vibes', name, 1, at, 4, 0.2, 0.02, 2.6)

    # 2 Answer: the cellos, held back, almost inside the strings.
    pads(2, ANSWER, 0.17)
    answer = horizon.MELODY.replace('A4', 'A3').replace('E5', 'E4').replace('F#5', 'F#4').replace('D5', 'D4').replace('C#5', 'C#4').replace('B4', 'B3').replace('G5', 'G4')
    line('cello', 2, answer, 0.33, 0.7, 1.9, 0.55)
    ripples('harp', 2, ['D F# A E', 'A E D', 'B D F# A', 'G A B D', 'F# A D E', 'E G B D', 'A E D', 'A B E'], 0.21, range(8), up=12)
    for name, at in (('F#5', 5), ('E5', 7), ('B4', 14), ('B5', 21), ('E5', 27), ('E5', 33), ('A5', 34.5)):
        put('piano', name, 2, at, 5, 0.25, 0.022, 2.6)

    # 3 Descent: warmer than dark. The bass goes down four steps, then lets go.
    pads(3, DESCENT, 0.15, swell=(0, 0, 0, 0, 0, 0.02, 0.04, 0.03, 0, -0.02))
    line('cello', 3, horizon.CELLO_SONG.replace('C#4 30 2', 'E4 30 2'), 0.35, 0.6, 1.9, 0.55)
    for name, at in (('F3', 0), ('F3', 4), ('D3', 8), ('F3', 12), ('G3', 16), ('F3', 20), ('G3', 24), ('G3', 28)):
        put('piano', name, 3, at, 5, 0.2, 0.025, 2.4)
    for name, at in (('F5', 2.5), ('C5', 6.5), ('D5', 10.5), ('C5', 14.5), ('D5', 18.5), ('Bb4', 22.5), ('D5', 25), ('G4', 29.5)):
        put('piano', name, 3, at, 5, 0.23, 0.022, 2.6)
    line('horn', 3, 'A3 33 1.5 | E4 34.5 5', 0.22, 0.8, 2.4)

    # 4 Open space: already the lightest page; it only needed less edge.
    put('cellos', 'D3', 4, 0, 40.5, 0.15, 4.0, 4.0)
    for low, high, at in (('A4', 'E5', 0), ('B4', 'D5', 8), ('A4', 'F#5', 16), ('Bb4', 'D5', 24), ('A4', 'D5', 32)):
        put('violins2', low, 4, at - 0.4 * (at > 0), 9, 0.16, 3.4, 3.4)
        put('violins', high, 4, at - 0.4 * (at > 0), 9, 0.14, 3.8, 3.4)
    line('flute', 4, horizon.FLUTE_CALL, 0.3, 0.5, 1.6, 0.35)
    for name, at in (('D4', 0), ('A4', 14), ('D4', 25), ('A4', 32)):
        put('bowed', name, 4, at, 11, 0.18, 3.0, 5.0)
    for name, at in (('D5', 7), ('B4', 11.5), ('A4', 19), ('D5', 27), ('E5', 36), ('A5', 37.5)):
        put('piano', name, 4, at, 4.5, 0.22, 0.025, 3.0)

    # 5 Rise: a tide rather than a climb.
    pads(5, RISE, 0.14, swell=(0, 0, 0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.08))
    line('viola', 5, horizon.CLIMB, 0.32, 0.6, 1.8, 0.55, 0.05)
    ripples('harp', 5, RISE_TONES, 0.2, range(10))
    ripples('piano', 5, RISE_TONES, 0.18, range(4, 10), up=12, shape=(4, 3, 2, 3))

    # 6 Clearing: the theme in the violins alone, very high in the light, nothing under it that pushes.
    pads(6, CLEARING, 0.2, swell=(0, 0, 0, 0.01, 0.02, 0.03, 0.03, 0.02, 0.03, 0.03), attack=2.0)
    line('lead', 6, horizon.SUMMIT, 0.33, 0.55, 2.0, 0.55, 0.05)
    line('cello', 6, down(horizon.SUMMIT), 0.24, 0.8, 2.0, 0.55, 0.03)
    ripples('harp', 6, CLEARING_TONES, 0.23, range(10), shape=(0, 2, 3, 5))
    summit = notes(horizon.SUMMIT)
    for (name, start, length), linger in zip(summit, lingering(summit, 1.5)):
        if length >= 2:
            put('piano', name, 6, start + 0.1, length + linger, 0.25, 0.022, 2.6)
    line('horn', 6, 'D4 0 8 | D4 12 6 | E4 20 6 | D4 32 4 | E4 36 4', 0.22, 1.2, 2.4)

    # 7 Return: the piano, and what is left of the strings.
    pads(7, THEME, 0.16, only=('cellos', 'violas', 'violins2'), attack=2.8)
    sing(7, horizon.MELODY, 0.28, halo=0.13)
    left_hand(7, THEME, 0.18, figure=((0, 0), (2.5, 2)))
    put('glass', 'D5', 7, 30, 13, 0.16, 5.0, 5.0)

    # 8 Beyond: it does not end, it goes out of sight.
    for row, at, length in (('D3 G3 B3 D4', 0, 9), ('D3 F#3 A3 E4', 8, 9), ('D3 G3 Bb3 E4', 16, 9), ('D3 F#3 A3 E4', 24, 14)):
        for who, name in zip(('cellos', 'violas', 'violins2', 'violins'), row.split()):
            put(who, name, 8, at, length, 0.17 if at < 24 else 0.15, 3.6, 3.6 if at < 24 else 8.0)
    for name, at, dyn in (('D3', 0, 0.2), ('B4', 1, 0.25), ('D5', 3, 0.26), ('D3', 8, 0.19), ('A4', 9, 0.25), ('E5', 10, 0.26), ('D3', 16, 0.19), ('Bb4', 17, 0.24), ('D5', 19, 0.24), ('D3', 24, 0.18), ('A4', 25, 0.25), ('E5', 26, 0.26), ('F#5', 28, 0.27)):
        put('piano', name, 8, at, 12 if at >= 24 else 8 - at % 8, dyn, 0.025, 3.4)
    for name, at in (('E5', 33), ('F#5', 35)):
        put('vibes', name, 8, at, 8, 0.18, 0.02, 4.0)
    for name, at in (('D5', 19), ('D5', 28)):
        put('glass', name, 8, at, 12, 0.16, 5.0, 6.0)
    return score
