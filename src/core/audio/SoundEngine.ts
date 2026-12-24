import { LongPlayer } from './LongPlayer';
import { Playlist } from './Playlist';
import { SignPlayer } from './SignPlayer';
import { BUSES, type Bus, type Recording, type Sign, type Soundscape, type Track } from './types';

export type Volumes = Readonly<Record<Bus | 'master', number>>;

/** From the position of a slider to a gain: equal steps are heard as roughly equal. */
export const gainOf = (volume: number): number => Math.max(0, Math.min(1, volume)) ** 1.5;

/** Everything is brought low first, the music to -20 LUFS: this raises the whole to a usual level. */
const MAKEUP = 1.4;
const FADE_IN = 2.4;
/** Quick, but not a cut: a cut is a click. */
const FADE_OUT = 0.35;
const SCAPE_FADE = 3;

interface Layer {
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
 * Music and ambience take turns: the pieces are finished works, heard as they were approved, and the ambience
 * keeps the place from falling silent when they stop.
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
  private playlist: Playlist | null = null;
  private layers: Layer[] = [];
  private receding: ReturnType<typeof setTimeout> | undefined;
  private paused = false;
  private scape: Soundscape | null = null;
  private volumes: Volumes = { master: 1, music: 1, ambience: 1, interface: 1 };
  private on = false;
  private held = false;
  private contemplating = false;
  private sleep: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly recordings: Readonly<Record<Sign, Recording>>,
    private readonly tracks: readonly Track[],
    /** Something could not be loaded; the rest goes on. */
    private readonly onFault: () => void,
    /** The piece now chosen, or null when none can be read. */
    private readonly onTrack: (id: string | null) => void = () => undefined,
  ) {}

  get active(): boolean {
    return this.on && !this.held;
  }

  /** Must be called from a gesture the first time. Rejects when the browser offers no sound. */
  async start(fade = FADE_IN): Promise<void> {
    this.on = true;
    this.playlist?.retry();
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

  /** Some systems suspend the sound of a page by themselves: a call, a change of headset. A gesture brings it back. */
  revive(): void {
    if (this.active && this.context && this.context.state !== 'running') void this.context.resume().catch(() => undefined);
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

  /** The music alone. What is paused stays where it is, and the ambience comes back meanwhile. */
  setMusicPaused(paused: boolean): void {
    if (paused === this.paused) return;
    this.paused = paused;
    this.balance(0);
  }

  /** Next piece, or previous. */
  skip(by: number): void {
    if (!this.active) return;
    this.playlist?.skip(by);
    this.balance(0);
  }

  setContemplating(contemplating: boolean): void {
    if (contemplating === this.contemplating) return;
    this.contemplating = contemplating;
    if (!this.musical) for (const { player, level } of this.layers) player.setLevel(level(contemplating), 9);
  }

  play(sign: Sign): void {
    if (this.active && this.volumes.interface > 0 && this.volumes.master > 0) this.signs?.play(sign);
  }

  dispose(): void {
    clearTimeout(this.sleep);
    clearTimeout(this.receding);
    this.on = false;
    this.playlist?.dispose();
    this.playlist = null;
    for (const { player } of this.layers) player.dispose();
    this.layers = [];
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
      this.playlist?.pause('once');
      for (const { player } of this.layers) player.pause();
      void context.suspend();
    }, FADE_OUT * 2000);
  }

  /** Brings every level where it should be. A family at zero is paused, not merely unheard. */
  private balance(seconds: number): void {
    const { context, buses, master, volumes } = this;
    if (!context || !buses || !master) return;
    const now = context.currentTime;
    for (const bus of BUSES) buses[bus].gain.setTargetAtTime(gainOf(volumes[bus]), now, 0.05);
    if (this.active && seconds > 0) {
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(gainOf(volumes.master) * MAKEUP, now, seconds / 3);
    }
    if (!this.active) return;
    if (this.musical) this.playlist?.play();
    else this.playlist?.pause();
    this.surround(context, buses.ambience);
  }

  /** Music is wanted, allowed, and can be read. */
  private get musical(): boolean {
    return !this.paused && this.volumes.music > 0 && this.volumes.master > 0 && this.tracks.length > 0 && this.playlist?.readable !== false;
  }

  /** The ambience comes forward when there is no music, and steps back when there is. Unheard, it costs nothing. */
  private surround(context: AudioContext, bus: AudioNode): void {
    clearTimeout(this.receding);
    const { volumes } = this;
    if (volumes.ambience === 0 || volumes.master === 0) {
      for (const { player } of this.layers) player.pause();
    } else if (this.musical) {
      for (const { player } of this.layers) player.setLevel(0, SCAPE_FADE);
      this.receding = setTimeout(() => this.layers.forEach(({ player }) => player.pause()), SCAPE_FADE * 1500);
    } else {
      if (this.layers.length === 0) this.gather(context, bus);
      for (const { player, level } of this.layers) {
        player.setLevel(level(this.contemplating), SCAPE_FADE);
        player.play();
      }
    }
  }

  private gather(context: AudioContext, bus: AudioNode): void {
    for (const { recording, overlap, explore, contemplate } of this.scape?.ambience ?? []) {
      const player = new LongPlayer(context, bus, { recording, overlap, onError: this.onFault });
      this.layers.push({ player, level: (c) => (c ? contemplate : explore) });
    }
  }

  private clear(): void {
    const leaving = this.layers;
    this.layers = [];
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
    this.playlist = new Playlist(context, this.buses.music, {
      tracks: this.tracks,
      onChange: this.onTrack,
      onError: () => {
        this.onFault();
        this.balance(0);
      },
    });
    this.signs = new SignPlayer(context, this.buses.interface, this.recordings, this.onFault);
    return context;
  }
}
