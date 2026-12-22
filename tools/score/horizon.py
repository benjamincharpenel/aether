"""
Beyond the Horizon. Original score for SINGULARITY.

D major, 4/4. The contemplative camera takes 42 seconds from one view to the next: at 57.14 beats a
minute that is exactly ten bars, eight for the phrase and two to breathe. Nine sections, one per
view, in the order in which the camera meets them on its first loop:

  threshold   facing the disk      glasses, chimes, the motif only hinted at
  theme       under the arch       the theme, piano over strings
  answer      from above           the theme again, cellos and harp join
  descent     straight down        B flat, cellos sing over a falling bass
  open space  the wide view        one held D, flute, the theme twice as slow
  rise        edge-on              arpeggios, the motif climbs by steps
  height      from below           everyone, softly full, never loud
  return      facing the disk      piano alone with a cello line
  beyond      under the arch       the motif stops on its third: it does not close

The motif: a rising fifth, one more step up, a slow fall (A E F#, E D C# A B).
"""
BEAT = 1.05
BAR = 4 * BEAT
SECTION = 10 * BAR

# Strings, one line per bar: bass, cellos, violas, second violins, first violins.
THEME = [
    'D2 A2 F#3 A3 E4', 'C#2 A2 E3 F#3 C#4', 'B1 B2 F#3 A3 D4', 'G1 B2 F#3 A3 D4', 'F#1 D3 F#3 A3 E4',
    'E2 B2 G3 B3 D4', 'A1 E3 G3 B3 D4', 'A1 E3 A3 B3 C#4', 'D2 A2 E3 A3 D4', 'D2 A2 F#3 A3 D4',
]
# The cellos take the tune: the violins move above it.
ANSWER = [
    'D2 - F#3 A3 F#4', 'C#2 - E3 A3 E4', 'B1 - F#3 A3 F#4', 'G1 - D3 A3 D4', 'F#1 - F#3 A3 D4',
    'E2 - G3 B3 B4', 'A1 - G3 B3 A4', 'A1 - E3 A3 E4', 'D2 - E3 A3 E4', 'D2 - F#3 A3 F#4',
]
DESCENT = [
    'Bb1 - D3 F3 A3', 'A1 - C3 F3 G3', 'G1 - D3 F3 D4', 'F1 - D3 A3 C4', 'Eb2 - Bb2 D3 G3',
    'D2 - Bb2 F3 Bb3', 'C2 - G3 C4 D4', 'A1 - E3 G3 -', 'D2 A2 E3 A3 D4', 'D2 A2 E3 A3 D4',
]
RISE = [
    'B1 - - D4 A4', 'G1 - - D4 B4', 'F#1 - - D4 A4', 'C#2 - - E4 A4', 'B1 - - D4 F#4',
    'G1 - - B3 D4', 'E2 - - B3 G4', 'A1 - - D4 A4', 'Bb1 F3 Bb3 D4 F4', 'C2 G3 C4 D4 G4',
]
# What the arpeggios play over it.
RISE_TONES = ['B D F# A', 'G A B D', 'F# A D E', 'A C# E', 'B D F# A', 'G A B D', 'E G B D', 'A B E', 'Bb C D F', 'C E G D']
HEIGHT = [
    'D2 A2 F#3 A3 -', 'C#2 A2 E3 A3 -', 'B1 F#2 D3 A3 -', 'G1 D3 F#3 B3 -', 'F#1 D3 A3 D4 -',
    'G1 D3 G3 A3 -', 'A1 E3 G3 D4 -', 'A1 E3 A3 C#4 -', 'Bb1 F3 A3 D4 -', 'C2 G3 C4 E4 -',
]
# Melodies: note, start and length in beats, from the start of the section. '|' only helps the eye.
MELODY = '''A4 1 1 | E5 2 2 | F#5 4 3 | E5 7 1 | D5 8 2 | C#5 10 1 | A4 11 1 | B4 12 4
            A4 17 1 | F#5 18 2 | G5 20 2 | F#5 22 1 | E5 23 1 | D5 24 2 | E5 26 2 | C#5 28 1.5 | A4 29.5 4.5'''
CELLO_SONG = '''D4 0 3 | C4 3 1 | A3 4 2 | C4 6 2 | Bb3 8 3 | A3 11 1 | A3 12 2 | F3 14 2
                G3 16 2 | Bb3 18 2 | D4 20 3 | F4 23 1 | E4 24 2 | G4 26 2 | D4 28 2 | C#4 30 2 | D4 32 6'''
FLUTE_CALL = '''A4 2 2 | E5 4 4 | D5 8 2 | B4 10 2 | G5 12 4 | F#5 16 6 | E5 22 2 | D5 24 4 | Bb4 28 4 | A4 32 7'''
CLIMB = '''B3 1 1 | F#4 2 2 | G4 4 3 | F#4 7 1 | F#4 8 2 | A4 10 2 | E4 12 4 | D4 17 1 | A4 18 2 | B4 20 3 | A4 23 1
           G4 24 2 | B4 26 2 | D5 28 2 | C#5 30 2 | D5 32 4 | E5 36 2 | G5 38 2'''
SUMMIT = MELODY.replace('A4 29.5 4.5', 'E5 29.5 2.5') + ' | D5 32 2 | F5 34 2 | E5 36 2 | G5 38 2'
HORN = '''D4 0 4 | C#4 4 4 | B3 8 2 | A3 10 2 | D4 12 4 | D4 16 2 | E4 18 2 | E4 20 4 | D4 24 4 | C#4 28 2 | E4 30 2 | D4 32 4 | E4 36 4'''
COUNTER = '''F#3 0 4 | E3 4 4 | D3 8 2 | F#3 10 2 | D3 12 4 | F#3 16 2 | A3 18 2 | B3 20 4 | A3 24 2 | G3 26 2 | E3 28 4 | F#3 32 7'''


def notes(text):
    out = []
    for part in text.replace('\n', '|').split('|'):
        if part.strip():
            name, start, length = part.split()
            out.append((name, float(start), float(length)))
    return out


def chords(table):
    return [[None if n == '-' else n for n in row.split()] for row in table]


STRINGS = ('bass', 'cellos', 'violas', 'violins2', 'violins')


def build():
    """Every note as (instrument, name, beat, beats, dynamics 0 to 1, attack in seconds, release in seconds)."""
    score = []

    def put(who, name, section, beat, length, dyn, attack=0.0, release=1.2):
        score.append((who, name, section * 40 + beat, length, dyn, attack, release))

    def pads(section, table, dyn, swell=None, only=STRINGS, attack=1.3):
        rows = chords(table)
        for line, who in enumerate(STRINGS):
            if who not in only:
                continue
            bar = 0
            while bar < len(rows):
                name = rows[bar][line]
                # A note common to several bars is held, not bowed again.
                last = bar
                while last + 1 < len(rows) and rows[last + 1][line] == name and last + 1 - bar < 2:
                    last += 1
                if name:
                    level = dyn + (swell[bar] if swell else 0)
                    put(who, name, section, bar * 4, (last - bar + 1) * 4 + 0.35, level, attack, 1.9)
                bar = last + 1

    def line(who, section, text, dyn, attack=0.0, release=1.0, legato=0.25, arc=0.08):
        tune = notes(text)
        top = max(60, *(NOTE(n) for n, _, _ in tune))
        low = min(NOTE(n) for n, _, _ in tune)
        for name, start, length in tune:
            # Higher notes are sung a little more, as anyone would.
            lift = arc * (NOTE(name) - low) / max(1, top - low)
            put(who, name, section, start, length + legato, dyn + lift, attack, release)

    def left_hand(section, table, dyn, bars=range(8), figure=((0, 0), (1.5, 1), (2.5, 2), (3.5, 3))):
        for bar in bars:
            tones = [n for n in chords(table)[bar] if n]
            root, rest = tones[0], tones[1:]
            low = root if NOTE(root) >= NOTE('F#1') + 12 else raise_octave(root)
            picks = [low] + [rest[min(i, len(rest) - 1)] for i in (0, 1, 2)]
            for at, i in figure:
                put('piano', picks[i], section, bar * 4 + at, 4 - at + 0.4, dyn - 0.04 * (i > 0) - 0.02 * i, 0, 1.6)

    def arpeggio(who, section, table, dyn, bars, step=0.5, up=0, shape=(0, 1, 2, 3, 4, 3, 2, 1)):
        for bar in bars:
            tones = {NOTE(n if n[-1].isdigit() else n + '3') % 12 for n in table[bar].split() if n != '-'}
            ladder = [k for k in range(NOTE('D3') + up, NOTE('D3') + up + 36) if k % 12 in tones]
            for i, s in enumerate(shape):
                breath = 0.05 * (i / len(shape) - 0.5)
                put(who, ladder[s], section, bar * 4 + i * step, min(2.6, 4.5 - i * step), dyn + breath - 0.05 * (i % 2), 0, 1.4)

    # 0 Threshold
    put('bass', 'D2', 0, 0, 17, 0.2, 4.0, 3.0)
    put('cellos', 'A2', 0, 8, 16.5, 0.18, 4.0, 3.0)
    for name, at, length, dyn in (('D5', 1, 13, 0.2), ('A4', 12, 13, 0.18), ('D5', 24, 14, 0.2)):
        put('glass', name, 0, at, length, dyn, 3.5, 4.0)
    for name, at, dyn in (('A4', 6, 0.26), ('E5', 8, 0.28), ('A4', 17, 0.26), ('E5', 18.5, 0.27), ('F#5', 20, 0.3), ('E5', 26, 0.24), ('D5', 28, 0.24), ('A4', 34, 0.22)):
        put('chimes', name, 0, at, 7, dyn, 0, 3.0)
    for name, at, dyn in (('D2', 8, 0.22), ('D3', 8, 0.18), ('G2', 24, 0.22), ('D3', 24, 0.18), ('A2', 32, 0.24), ('E3', 32, 0.18)):
        put('piano', name, 0, at, 8, dyn, 0, 2.0)
    for row, at, length in (('D3 A3 E4', 16, 8.4), ('D3 B3 D4', 24, 8.4), ('E3 B3 D4', 32, 8.2)):
        for who, name in zip(('violas', 'violins2', 'violins'), row.split()):
            put(who, name, 0, at, length, 0.2, 3.2, 2.6)
    put('bass', 'G1', 0, 24, 8.4, 0.2, 2.5, 2.5)
    put('bass', 'A1', 0, 32, 8.2, 0.22, 2.5, 2.0)

    # 1 Theme
    pads(1, THEME, 0.24, attack=1.8)
    line('piano', 1, MELODY, 0.5, release=1.6, legato=0.6)
    left_hand(1, THEME, 0.3)
    for name, at, dyn in (('A3', 33, 0.28), ('E4', 34, 0.3), ('A4', 36.5, 0.28), ('E5', 38, 0.26)):
        put('piano', name, 1, at, 5, dyn, 0, 2.0)

    # 2 Answer
    pads(2, ANSWER, 0.32, swell=(0, 0.02, 0.04, 0.05, 0.07, 0.09, 0.07, 0.04, 0, -0.03), only=('bass', 'violas', 'violins2', 'violins'))
    line('cello', 2, MELODY.replace('A4', 'A3').replace('E5', 'E4').replace('F#5', 'F#4').replace('D5', 'D4').replace('C#5', 'C#4').replace('B4', 'B3').replace('G5', 'G4'), 0.42, 0.35, 1.1, 0.35)
    arpeggio('harp', 2, THEME, 0.3, range(0, 8), up=12)
    left_hand(2, THEME, 0.28, figure=((0, 0), (2, 1)))
    for name, at in (('F#5', 5), ('E5', 7), ('B4', 13), ('A4', 14), ('B5', 21), ('E5', 27), ('E5', 33), ('A5', 34.5)):
        put('piano', name, 2, at, 4, 0.34, 0, 2.0)

    # 3 Descent
    pads(3, DESCENT, 0.2, swell=(0, 0, -0.02, -0.03, 0, 0.05, 0.09, 0.06, 0, -0.04))
    line('violins', 3, 'D4 28 2 | C#4 30 2', 0.32, 0.8, 1.5)
    line('cello', 3, CELLO_SONG, 0.56, 0.3, 1.1, 0.35, 0.1)
    for name, at in (('Bb2', 0), ('A2', 4), ('G2', 8), ('F2', 12), ('Eb2', 16), ('D2', 20), ('C2', 24), ('A1', 28)):
        put('piano', name, 3, at, 4.4, 0.3, 0, 1.6)
    for name, at in (('F5', 2.5), ('C5', 6.5), ('D5', 10.5), ('C5', 14.5), ('D5', 18.5), ('Bb4', 22.5), ('D5', 25), ('G4', 29)):
        put('piano', name, 3, at, 4, 0.27, 0, 1.8)
    line('horn', 3, 'A3 33 1 | E4 34 5', 0.3, 0.25, 1.6)

    # 4 Open space
    put('bass', 'D2', 4, 0, 40.5, 0.24, 2.5, 3.0)
    put('cellos', 'D3', 4, 0, 40.5, 0.16, 3.0, 3.0)
    for low, high, at in (('A4', 'E5', 0), ('B4', 'D5', 8), ('A4', 'F#5', 16), ('Bb4', 'D5', 24), ('A4', 'D5', 32)):
        put('violins2', low, 4, at, 8.5, 0.18, 2.6, 2.6)
        put('violins', high, 4, at, 8.5, 0.16, 3.0, 2.6)
    line('flute', 4, FLUTE_CALL, 0.48, 0.22, 1.0, 0.2)
    for name, at in (('D4', 0), ('A4', 14), ('D4', 25), ('A4', 32)):
        put('bowed', name, 4, at, 10, 0.2, 2.0, 4.0)
    for name, at in (('D2', 0), ('D6', 7), ('B5', 11.5), ('A5', 19), ('D2', 16), ('D5', 27), ('D2', 32), ('E5', 36), ('A5', 37.5)):
        put('piano', name, 4, at, 7, 0.24 if NOTE(name) > 60 else 0.28, 0, 2.6)

    # 5 Rise
    pads(5, RISE, 0.2, swell=(0, 0.02, 0.04, 0.06, 0.07, 0.1, 0.13, 0.17, 0.22, 0.27))
    line('viola', 5, CLIMB, 0.56, 0.25, 1.0, 0.35, 0.14)
    line('cellos', 5, CLIMB, 0.42, 0.3, 1.0, 0.35, 0.1)
    line('horn', 5, 'B3 17 1 | F#4 18 2 | G4 20 4 | E4 24 4 | D4 28 2 | E4 30 2 | D4 32 4 | E4 36 4', 0.36, 0.25, 1.2, 0.25, 0.1)
    arpeggio('harp', 5, RISE_TONES, 0.28, range(0, 10), up=0, shape=(0, 1, 2, 3, 4, 5, 4, 3))
    arpeggio('piano', 5, RISE_TONES, 0.2, range(4, 10), up=12, shape=(4, 3, 2, 3, 5, 3, 2, 1))
    for bar, row in enumerate(chords(RISE)):
        put('piano', row[0] if NOTE(row[0]) >= 34 else raise_octave(row[0]), 5, bar * 4, 4.3, 0.32 + 0.015 * bar, 0, 1.4)

    # 6 Height
    pads(6, HEIGHT, 0.5, swell=(0, 0, 0.02, 0.03, 0.05, 0.07, 0.06, 0.04, 0.08, 0.1), attack=0.9)
    line('violins', 6, SUMMIT, 0.56, 0.22, 1.1, 0.35, 0.1)
    line('cello', 6, down(SUMMIT), 0.4, 0.25, 1.1, 0.35, 0.08)
    line('horn', 6, HORN, 0.42, 0.2, 1.2, 0.25, 0.08)
    line('piano', 6, SUMMIT, 0.46, release=1.6, legato=0.5)
    arpeggio('harp', 6, HEIGHT, 0.38, range(0, 10), up=0, shape=(0, 2, 3, 4, 5, 4, 3, 2))
    left_hand(6, HEIGHT, 0.42, bars=range(10), figure=((0, 0), (2, 1)))

    # 7 Return
    pads(7, THEME, 0.2, only=('violas', 'violins2'), attack=2.0)
    put('bass', 'D2', 7, 0, 4.4, 0.24, 1.2, 2.5)
    line('piano', 7, MELODY, 0.42, release=1.8, legato=0.8)
    left_hand(7, THEME, 0.26, figure=((0, 0), (2, 1), (3, 2)))
    line('cellos', 7, COUNTER, 0.3, 0.5, 1.4, 0.35, 0.05)
    put('glass', 'D5', 7, 30, 12, 0.18, 4.0, 4.0)

    # 8 Beyond
    put('bass', 'D2', 8, 0, 38, 0.22, 2.5, 6.0)
    for row, at, length in (('A2 G3 B3 D4', 0, 8.5), ('A2 F#3 A3 E4', 8, 8.5), ('Bb2 G3 Bb3 E4', 16, 8.5), ('A2 F#3 A3 E4', 24, 14)):
        for who, name in zip(('cellos', 'violas', 'violins2', 'violins'), row.split()):
            put(who, name, 8, at, length, 0.2 if at < 24 else 0.17, 2.6, 2.6 if at < 24 else 7.0)
    for name, at, dyn in (('G2', 0, 0.26), ('B4', 1, 0.32), ('D5', 3, 0.34), ('D2', 8, 0.24), ('A4', 9, 0.32), ('E5', 10, 0.34), ('Bb2', 16, 0.24), ('Bb4', 17, 0.3), ('D5', 19, 0.3), ('D2', 24, 0.24), ('A4', 25, 0.32), ('E5', 26, 0.33), ('F#5', 28, 0.36), ('D2', 32, 0.18)):
        put('piano', name, 8, at, 12 if at >= 24 else 8 - at % 8, dyn, 0, 2.6)
    for name, at, dyn in (('E5', 33, 0.22), ('F#5', 35, 0.22)):
        put('chimes', name, 8, at, 8, dyn, 0, 4.0)
    for name, at in (('D5', 19), ('D5', 28)):
        put('glass', name, 8, at, 12, 0.18, 4.0, 5.0)
    return score


from sampler import midi  # noqa: E402

SCALE = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']


def NOTE(name):
    return name if isinstance(name, int) else midi(name)


def raise_octave(name):
    return name[:-1] + str(int(name[-1]) + 1)


def down(text):
    """The same tune an octave lower."""
    return ' | '.join(f'{n[:-1]}{int(n[-1]) - 1} {s} {l}' for n, s, l in notes(text))
