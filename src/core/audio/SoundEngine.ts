import { LongPlayer } from './LongPlayer';
import { SignPlayer } from './SignPlayer';
import { BUSES, type Bus, type Recording, type Sign, type Soundscape } from './types';

export type Volumes = Readonly<Record<Bus | 'master', number>>;

/** From the position of a slider to a gain: equal steps are heard as roughly equal. */
export const gainOf = (volume: number): number => Math.max(0, Math.min(1, volume)) ** 1.5;

/** The recordings are mastered low, at -20 LUFS for the music: this brings them to a usual level. */
const MAKEUP = 1.4;
const FADE_IN = 2.4;
/** Quick, but not a cut: a cut is a click. */
const FADE_OUT = 0.35;
const SCAPE_FADE = 3;

interface Playing {
  bus: Bus;
  player: LongPlayer;
  level: (contemplating: boolean) => number;
}

/**
 * The only place where AETHER makes sound.
 *
 *   music ─────┐
 *   ambience ──┼─ master ─ limiter ─ output
 *   interface ─┘
 *
 * Nothing exists before `start`, which must follow a gesture: no audio context, no download. Off, the
 * recordings are paused and the context is suspended, so that silence costs nothing. Knows neither
 * React nor the stores.
 */
export class SoundEngine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private buses: Record<Bus, GainNode> | null = null;
  private signs: SignPlayer | null = null;
  private playing: Playing[] = [];
  private scape: Soundscape | null = null;
  private volumes: Volumes = { master: 1, music: 1, ambience: 1, interface: 1 };
  private on = false;
  private held = false;
  private contemplating = false;
  private sleep: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly recordings: Readonly<Record<Sign, Recording>>,
    /** Something could not be loaded; the rest goes on. */
    private readonly onFault: () => void,
  ) {}

  get active(): boolean {
    return this.on && !this.held;
  }

  /** Must be called from a gesture the first time. Rejects when the browser offers no sound. */
  async start(fade = FADE_IN): Promise<void> {
    this.on = true;
    await this.wake(fade);
  }

  stop(): void {
    this.on = false;
    this.hush();
  }

  /** The page is hidden, or shown again. Coming back only wakes a sound that was on. */
  hold(held: boolean): void {
    if (held === this.held) return;
    this.held = held;
    if (!this.on) return;
    if (held) this.hush();
    else void this.wake().catch(() => undefined);
  }

  setVolumes(volumes: Volumes): void {
    this.volumes = volumes;
    this.balance(0.15);
  }

  /** Changes destination: the old one fades while the new one comes. */
  setScape(scape: Soundscape | null): void {
    if (scape === this.scape) return;
    this.scape = scape;
    this.clear();
    if (this.active) this.balance(0);
  }

  setContemplating(contemplating: boolean): void {
    if (contemplating === this.contemplating) return;
    this.contemplating = contemplating;
    for (const { bus, player, level } of this.playing) {
      player.setLevel(level(contemplating), 9);
      // The piece and the first view then start together; a piece already playing is never cut.
      if (bus === 'music' && contemplating) player.cue();
    }
  }

  play(sign: Sign): void {
    if (this.active && this.volumes.interface > 0 && this.volumes.master > 0) this.signs?.play(sign);
  }

  dispose(): void {
    clearTimeout(this.sleep);
    this.on = false;
    for (const { player } of this.playing) player.dispose();
    this.playing = [];
    void this.context?.close();
    this.context = null;
    this.master = null;
    this.buses = null;
    this.signs = null;
  }

  private async wake(fade = FADE_IN): Promise<void> {
    clearTimeout(this.sleep);
    const context = this.context ?? this.build();
    this.balance(0);
    this.master?.gain.setTargetAtTime(gainOf(this.volumes.master) * MAKEUP, context.currentTime, fade / 3);
    await context.resume();
    if (this.volumes.interface > 0) void this.signs?.load();
  }

  private hush(): void {
    const { context, master } = this;
    if (!context || !master) return;
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(0, context.currentTime, FADE_OUT / 3);
    clearTimeout(this.sleep);
    this.sleep = setTimeout(() => {
      for (const { player } of this.playing) player.pause();
      void context.suspend();
    }, FADE_OUT * 2000);
  }

  /** Brings every level where it should be. A family at zero is paused, not merely unheard. */
  private balance(seconds: number): void {
    const { context, buses, master, volumes } = this;
    if (!context || !buses || !master) return;
    if (this.active && this.playing.length === 0) this.gather(context, buses);
    const now = context.currentTime;
    for (const bus of BUSES) buses[bus].gain.setTargetAtTime(gainOf(volumes[bus]), now, 0.05);
    if (this.active && seconds > 0) {
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(gainOf(volumes.master) * MAKEUP, now, seconds / 3);
    }
    for (const { bus, player } of this.playing) {
      if (this.active && volumes[bus] > 0 && volumes.master > 0) player.play();
      else if (this.active) player.pause();
    }
  }

  private gather(context: AudioContext, buses: Record<Bus, GainNode>): void {
    const { scape } = this;
    if (!scape) return;
    const add = (bus: Bus, recording: Recording, overlap: number, rest: number, level: Playing['level']): void => {
      const player = new LongPlayer(context, buses[bus], { recording, overlap, rest, onError: this.onFault });
      player.setLevel(level(this.contemplating), 0);
      this.playing.push({ bus, player, level });
    };
    for (const layer of scape.ambience) add('ambience', layer.recording, layer.overlap, 0, (c) => (c ? layer.contemplate : layer.explore));
    if (scape.music) add('music', scape.music.recording, 0, scape.music.rest, () => 1);
  }

  private clear(): void {
    const leaving = this.playing;
    this.playing = [];
    for (const { player } of leaving) player.setLevel(0, SCAPE_FADE);
    if (leaving.length > 0) setTimeout(() => leaving.forEach(({ player }) => player.dispose()), SCAPE_FADE * 1000);
  }

  private build(): AudioContext {
    const context = new AudioContext({ latencyHint: 'balanced' });
    const limiter = new DynamicsCompressorNode(context, { threshold: -5, knee: 5, ratio: 14, attack: 0.004, release: 0.3 });
    const master = new GainNode(context, { gain: 0 });
    master.connect(limiter).connect(context.destination);
    const bus = (): GainNode => {
      const node = new GainNode(context, { gain: 0 });
      node.connect(master);
      return node;
    };
    this.context = context;
    this.master = master;
    this.buses = { music: bus(), ambience: bus(), interface: bus() };
    this.signs = new SignPlayer(context, this.buses.interface, this.recordings, this.onFault);
    return context;
  }
}
