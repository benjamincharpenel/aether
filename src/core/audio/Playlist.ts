import { addressOf } from './format';
import type { Track } from './types';

/** Seconds before the end of a piece when the next one starts to download. */
const AHEAD = 45;
/** Choosing another piece: the one that plays leaves, then the other comes. Never both. */
const LEAVE = 0.7;
const COME = 1.6;
/** A pause is a breath, not a cut. */
const BREATH = 0.4;
const POINTS = 65;

/**
 * Crossing of two finished pieces, each with its own beginning and end. The next one is there after half of the
 * time, while the first keeps its level for a third of it: a plain equal-power crossing would add its own fade to
 * the one already played, and leave a hole of several decibels. Measured in docs/AUDIO.md.
 */
export const RISE = Float32Array.from({ length: POINTS }, (_, i) => Math.sin((Math.min(1, i / (POINTS - 1) / 0.5) * Math.PI) / 2));
export const FALL = Float32Array.from({ length: POINTS }, (_, i) => Math.cos((Math.max(0, (i / (POINTS - 1) - 0.35) / 0.65) * Math.PI) / 2));

interface Deck {
  media: HTMLAudioElement;
  gain: GainNode;
  /** Track it holds, or null when it holds nothing at all: no address, no connection, no buffer. */
  index: number | null;
  /** Heard at least once since it was loaded. */
  entered: boolean;
}

export interface PlaylistOptions {
  tracks: readonly Track[];
  /** The piece now chosen, or null when none can be read. */
  onChange: (id: string | null) => void;
  onError: () => void;
}

/**
 * Plays compositions one after the other, for as long as one stays.
 *
 * Two players and no more, whatever the number of pieces: they are used in turn, and each forgets its file as
 * soon as it is done. A piece downloads when it plays, or shortly before. The files are streamed, never decoded
 * whole: five minutes would hold 110 MB of memory.
 */
export class Playlist {
  private readonly out: GainNode;
  private decks: [Deck, Deck] | null = null;
  /** The deck that carries the current piece; the other one is empty, ready, or leaving. */
  private front: 0 | 1 = 0;
  private index = 0;
  private wanted = false;
  private changing: ReturnType<typeof setTimeout> | undefined;
  private breath: ReturnType<typeof setTimeout> | undefined;
  private readonly unreadable = new Set<number>();

  constructor(
    private readonly context: AudioContext,
    destination: AudioNode,
    private readonly options: PlaylistOptions,
  ) {
    this.out = new GainNode(context, { gain: 1 });
    this.out.connect(destination);
  }

  /** False once every piece has failed. */
  get readable(): boolean {
    return this.unreadable.size < this.options.tracks.length;
  }

  /** Forgets what could not be read: the network may be back. */
  retry(): void {
    if (this.unreadable.size === 0) return;
    const lost = !this.readable;
    this.unreadable.clear();
    if (lost) this.choose(0);
  }

  play(): void {
    if (this.wanted || !this.readable) return;
    this.wanted = true;
    clearTimeout(this.breath);
    this.fade(this.out.gain, 1, BREATH);
    if (this.changing !== undefined) return;
    const decks = this.build();
    if (decks[this.front].index === null) this.load(this.front, this.index);
    this.run(this.front);
    // Paused in the middle of a crossing: the end of the other piece still has to be heard.
    const other = decks[this.other];
    if (other.entered) this.run(this.other);
  }

  /** @param at once when nothing can be heard any more, so that not a second is lost */
  pause(at: 'gently' | 'once' = 'gently'): void {
    clearTimeout(this.breath);
    if (this.wanted) this.fade(this.out.gain, 0, BREATH);
    this.wanted = false;
    if (at === 'once') this.hold();
    else this.breath = setTimeout(() => this.hold(), BREATH * 1000);
  }

  /** Another piece, by hand. However many times in a row, only the last one chosen is downloaded. */
  skip(by: number): void {
    // Asking again is a reason to try again.
    this.unreadable.clear();
    const { length } = this.options.tracks;
    if (length === 0) return;
    this.choose((((this.index + by) % length) + length) % length);
    for (const deck of this.build()) this.fade(deck.gain.gain, 0, LEAVE);
    clearTimeout(this.changing);
    this.changing = setTimeout(() => {
      this.changing = undefined;
      this.empty(this.other);
      this.load(this.front, this.index);
      if (this.wanted) this.run(this.front);
    }, LEAVE * 1000);
  }

  dispose(): void {
    this.wanted = false;
    clearTimeout(this.changing);
    clearTimeout(this.breath);
    for (const i of [0, 1] as const) {
      this.empty(i);
      this.decks?.[i].gain.disconnect();
    }
    this.decks = null;
    this.out.disconnect();
  }

  private get other(): 0 | 1 {
    return this.front === 0 ? 1 : 0;
  }

  private build(): [Deck, Deck] {
    if (this.decks) return this.decks;
    const make = (i: 0 | 1): Deck => {
      const media = new Audio();
      const gain = new GainNode(this.context, { gain: 0 });
      new MediaElementAudioSourceNode(this.context, { mediaElement: media }).connect(gain).connect(this.out);
      media.addEventListener('timeupdate', () => this.watch(i));
      media.addEventListener('playing', () => this.enter(i));
      media.addEventListener('ended', () => this.ended(i));
      media.addEventListener('error', () => this.fail(i));
      return { media, gain, index: null, entered: false };
    };
    return (this.decks = [make(0), make(1)]);
  }

  private choose(index: number): void {
    this.index = index;
    this.options.onChange(this.options.tracks[index]?.id ?? null);
  }

  /** Next piece that is not known to be unreadable. */
  private next(): number | null {
    const { length } = this.options.tracks;
    for (let k = 1; k <= length; k++) {
      const i = (this.index + k) % length;
      if (!this.unreadable.has(i)) return i;
    }
    return null;
  }

  private load(i: 0 | 1, index: number): void {
    const deck = this.build()[i];
    const track = this.options.tracks[index];
    if (!track) return;
    deck.media.pause();
    this.set(deck.gain.gain, 0);
    deck.index = index;
    deck.entered = false;
    deck.media.preload = 'auto';
    deck.media.src = addressOf(track.recording);
  }

  private empty(i: 0 | 1): void {
    const deck = this.decks?.[i];
    if (!deck || deck.index === null) return;
    deck.index = null;
    deck.entered = false;
    this.set(deck.gain.gain, 0);
    deck.media.pause();
    // Lets go of the connection and of what was buffered.
    deck.media.removeAttribute('src');
    deck.media.load();
  }

  private hold(): void {
    for (const deck of this.decks ?? []) deck.media.pause();
  }

  private run(i: 0 | 1): void {
    const deck = this.decks?.[i];
    const { index } = deck ?? {};
    // Refused when the page has not been touched, or cut short by a pause: neither is a fault.
    deck?.media.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'NotSupportedError' && deck.index === index) this.fail(i);
    });
  }

  /** A piece really sounds, the first time. A crossing waits for this: a slow network must not open a hole. */
  private enter(i: 0 | 1): void {
    const deck = this.decks?.[i];
    if (!deck || deck.entered || deck.index === null) return;
    deck.entered = true;
    if (this.changing !== undefined) return;
    const track = this.options.tracks[deck.index];
    if (!track) return;
    if (i === this.front) {
      this.fade(deck.gain.gain, track.gain, COME);
      return;
    }
    const leaving = this.decks?.[this.front];
    const from = leaving?.index === null || !leaving ? undefined : this.options.tracks[leaving.index];
    if (!leaving || !from) return;
    const left = leaving.media.duration - leaving.media.currentTime;
    const seconds = Math.max(COME, Math.min(from.overlap, Number.isFinite(left) ? left : from.overlap));
    this.follow(deck.gain.gain, RISE, track.gain, seconds);
    this.follow(leaving.gain.gain, FALL, from.gain, seconds);
    this.front = i;
    this.choose(deck.index);
  }

  private watch(i: 0 | 1): void {
    const deck = this.decks?.[i];
    if (!deck || deck.index === null || i !== this.front || !this.wanted || this.changing !== undefined) return;
    const overlap = this.options.tracks[deck.index]?.overlap ?? 0;
    const left = deck.media.duration - deck.media.currentTime;
    const next = this.next();
    const other = this.decks?.[this.other];
    if (next === null || !other || !(left < AHEAD + overlap)) return;
    if (other.index === null) this.load(this.other, next);
    if (left < overlap && other.media.paused) this.run(this.other);
  }

  private ended(i: 0 | 1): void {
    if (i !== this.front) {
      this.empty(i);
      return;
    }
    // The next one never came: too slow, or refused by a browser that allows one player at a time. This one, which
    // was allowed, takes it over.
    const next = this.next();
    this.empty(this.other);
    this.empty(i);
    if (next === null || this.changing !== undefined) return;
    this.choose(next);
    this.load(i, next);
    if (this.wanted) this.run(i);
  }

  private fail(i: 0 | 1): void {
    const deck = this.decks?.[i];
    if (!deck || deck.index === null) return;
    this.unreadable.add(deck.index);
    this.empty(i);
    const next = this.next();
    if (next === null) {
      this.wanted = false;
      this.empty(0);
      this.empty(1);
      this.options.onChange(null);
    } else if (i === this.front && this.changing === undefined) {
      this.choose(next);
      this.load(i, next);
      if (this.wanted) this.run(i);
    }
    this.options.onError();
  }

  private set(gain: AudioParam, value: number): void {
    gain.cancelScheduledValues(this.context.currentTime);
    gain.setValueAtTime(value, this.context.currentTime);
  }

  /** From wherever it is, without a jump. */
  private fade(gain: AudioParam, to: number, seconds: number): void {
    const now = this.context.currentTime;
    // Firefox lacks the first way. Reading the value and starting again from it comes close.
    if ('cancelAndHoldAtTime' in gain) gain.cancelAndHoldAtTime(now);
    else this.set(gain, (gain as AudioParam).value);
    gain.setTargetAtTime(to, now, seconds / 4);
  }

  private follow(gain: AudioParam, shape: Float32Array, level: number, seconds: number): void {
    const now = this.context.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueCurveAtTime(shape.map((v) => v * level), now, seconds);
  }
}
