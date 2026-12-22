import { addressOf } from './format';
import type { Recording } from './types';

interface LongPlayerOptions {
  recording: Recording;
  /** Seconds during which the end and the start overlap; 0 for a piece that ends. */
  overlap: number;
  /** Seconds of silence before starting again. */
  rest: number;
  onError: () => void;
}

/** Equal power: two unrelated sounds that cross keep the same loudness. */
const curve = (up: boolean): Float32Array => Float32Array.from({ length: 33 }, (_, i) => (up ? Math.sin : Math.cos)(((i / 32) * Math.PI) / 2));

/**
 * A long recording that plays again and again without a seam. It is streamed by the browser, never
 * decoded whole: six minutes would hold 150 MB of memory.
 */
export class LongPlayer {
  private readonly decks: { media: HTMLAudioElement; gain: GainNode }[] = [];
  private readonly out: GainNode;
  private deck = 0;
  private crossing = false;
  private wanted = false;
  private resting: ReturnType<typeof setTimeout> | undefined;
  private failed = false;

  constructor(
    private readonly context: AudioContext,
    destination: AudioNode,
    private readonly options: LongPlayerOptions,
  ) {
    this.out = new GainNode(context, { gain: 1 });
    this.out.connect(destination);
  }

  /** Level of this recording within its family, reached slowly. */
  setLevel(level: number, seconds: number): void {
    this.out.gain.setTargetAtTime(level, this.context.currentTime, seconds / 3);
  }

  play(): void {
    if (this.wanted || this.failed) return;
    this.wanted = true;
    if (this.decks.length === 0) this.build();
    if (this.resting !== undefined) this.restart();
    else {
      this.run(this.deck);
      // Stopped in the middle of an overlap: the end of the other one still has to be heard.
      if (this.crossing) this.run(1 - this.deck);
    }
  }

  pause(): void {
    this.wanted = false;
    for (const { media } of this.decks) media.pause();
  }

  /** During the silence between two plays, comes back now. Never cuts what is playing. */
  cue(): void {
    if (this.wanted && this.resting !== undefined) this.restart();
  }

  dispose(): void {
    this.wanted = false;
    clearTimeout(this.resting);
    for (const { media, gain } of this.decks) {
      media.pause();
      // Lets go of the connection and of what was buffered.
      media.removeAttribute('src');
      media.replaceChildren();
      media.load();
      gain.disconnect();
    }
    this.decks.length = 0;
    this.out.disconnect();
  }

  private build(): void {
    for (let i = 0; i < (this.options.overlap > 0 ? 2 : 1); i++) {
      const media = new Audio();
      media.preload = i === 0 ? 'auto' : 'metadata';
      media.src = addressOf(this.options.recording);
      const gain = new GainNode(this.context, { gain: i === 0 ? 1 : 0 });
      new MediaElementAudioSourceNode(this.context, { mediaElement: media }).connect(gain).connect(this.out);
      media.addEventListener('timeupdate', () => this.watch(i));
      media.addEventListener('ended', () => this.ended(i));
      media.addEventListener('error', () => this.fail());
      this.decks.push({ media, gain });
    }
  }

  private run(i: number): void {
    // Refused when the page has not been touched, or cut short by a pause: neither is a fault.
    this.decks[i]?.media.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'NotSupportedError') this.fail();
    });
  }

  private watch(i: number): void {
    const { overlap } = this.options;
    const from = this.decks[i];
    const to = this.decks[1 - i];
    if (overlap === 0 || i !== this.deck || this.crossing || !from || !to || !this.wanted) return;
    if (!(from.media.duration - from.media.currentTime < overlap)) return;
    this.crossing = true;
    this.deck = 1 - i;
    to.media.currentTime = 0;
    const now = this.context.currentTime;
    for (const [{ gain }, up] of [[from, false], [to, true]] as const) {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueCurveAtTime(curve(up), now, overlap * 0.9);
    }
    this.run(1 - i);
  }

  private ended(i: number): void {
    if (this.options.overlap > 0) {
      this.crossing = false;
      const deck = this.decks[i];
      // The other never started (some browsers refuse a second one): goes on alone.
      if (this.decks[1 - i]?.media.paused && deck && this.wanted) {
        this.deck = i;
        deck.gain.gain.cancelScheduledValues(this.context.currentTime);
        deck.gain.gain.setTargetAtTime(1, this.context.currentTime, 1);
        this.run(i);
      }
      return;
    }
    this.resting = setTimeout(() => {
      if (this.wanted) this.restart();
    }, this.options.rest * 1000);
  }

  private restart(): void {
    clearTimeout(this.resting);
    this.resting = undefined;
    const deck = this.decks[0];
    if (deck) deck.media.currentTime = 0;
    this.run(0);
  }

  private fail(): void {
    if (this.failed || this.decks.length === 0) return;
    this.failed = true;
    this.pause();
    this.options.onError();
  }
}
