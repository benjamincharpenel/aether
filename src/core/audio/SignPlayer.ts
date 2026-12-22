import { addressOf } from './format';
import type { Recording, Sign } from './types';

/** Two signs closer than this are one gesture: only the first is heard. */
const GAP = 0.09;
/** The same sign again within this time is not repeated. */
const SAME = 0.22;
/** Signs in a row get quieter, down to a floor: insisting must not tire the ear. */
const MEMORY = 1.6;
const STEP = 0.8;
const FLOOR = 0.4;
const VOICES = 4;
/** A sign that could not be played at once is dropped rather than heard late. */
const LATE = 0.45;

/** Short sounds, held in memory: they answer a gesture and cannot wait for the network. */
export class SignPlayer {
  private readonly buffers = new Map<Sign, AudioBuffer>();
  private loading: Promise<void> | null = null;
  private last = { name: '', at: -10, level: 1 };
  private voices = 0;

  constructor(
    private readonly context: AudioContext,
    private readonly out: AudioNode,
    private readonly recordings: Readonly<Record<Sign, Recording>>,
    private readonly onError: () => void,
  ) {}

  load(): Promise<void> {
    this.loading ??= Promise.all(
      (Object.entries(this.recordings) as [Sign, Recording][]).map(async ([name, recording]) => {
        const answer = await fetch(addressOf(recording));
        if (!answer.ok) throw new Error(`${name}: ${answer.status}`);
        this.buffers.set(name, await this.context.decodeAudioData(await answer.arrayBuffer()));
      }),
    ).then(
      () => undefined,
      (error: unknown) => {
        console.warn('[aether] interface sounds unavailable', error);
        this.onError();
      },
    );
    return this.loading;
  }

  /** Whether it is heard. */
  play(name: Sign): boolean {
    const asked = this.context.currentTime;
    if (this.buffers.has(name)) return this.sound(name, asked);
    void this.load().then(() => {
      if (this.context.currentTime - asked < LATE) this.sound(name, this.context.currentTime);
    });
    return false;
  }

  private sound(name: Sign, now: number): boolean {
    const buffer = this.buffers.get(name);
    const since = now - this.last.at;
    if (!buffer || since < GAP || (name === this.last.name && since < SAME) || this.voices >= VOICES) return false;
    const level = since < MEMORY ? Math.max(FLOOR, this.last.level * STEP) : 1;
    this.last = { name, at: now, level };
    const source = new AudioBufferSourceNode(this.context, { buffer });
    const gain = new GainNode(this.context, { gain: level });
    source.connect(gain).connect(this.out);
    this.voices++;
    source.onended = () => {
      this.voices--;
      gain.disconnect();
    };
    source.start();
    return true;
  }
}
