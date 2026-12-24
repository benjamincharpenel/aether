import { readdirSync, readFileSync, statSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LongPlayer } from '@/core/audio/LongPlayer';
import { SignPlayer } from '@/core/audio/SignPlayer';
import { SoundEngine, gainOf } from '@/core/audio/SoundEngine';
import { onSign, sign } from '@/core/audio/signs';
import { BUSES, SIGNS, type Recording, type Sign, type Soundscape, type Track } from '@/core/audio/types';
import { COMFORT, OrbitRig } from '@/core/camera/OrbitRig';
import { TourPath } from '@/core/camera/TourPath';
import { CAMERA } from '@/modules/singularity/viewpoints';
import { VISTAS } from '@/modules/singularity/vistas';

/* --- A browser reduced to what the engine asks of it --- */

class Param {
  value = 0;
  calls: [string, ...number[]][] = [];
  setValueAtTime(v: number): void { this.value = v; this.calls.push(['set', v]); }
  setTargetAtTime(v: number, at: number, tc: number): void { this.value = v; this.calls.push(['target', v, at, tc]); }
  setValueCurveAtTime(c: Float32Array): void { this.value = c.at(-1) ?? 0; this.calls.push(['curve', c[0] ?? 0, c.at(-1) ?? 0]); }
  cancelScheduledValues(): void { this.calls.push(['cancel']); }
}
class Node { connected = 0; connect<T>(to: T): T { this.connected++; return to; } disconnect(): void { this.connected = 0; } }
class Gain extends Node { gain = new Param(); constructor(_: unknown, o?: { gain?: number }) { super(); this.gain.value = o?.gain ?? 1; } }
class Source extends Node {
  static live: Source[] = [];
  onended: (() => void) | null = null;
  start(): void { Source.live.push(this); }
  end(): void { Source.live = Source.live.filter((s) => s !== this); this.onended?.(); }
}
class Context {
  static made: Context[] = [];
  state = 'suspended'; currentTime = 0; destination = new Node();
  constructor() { Context.made.push(this); }
  resume(): Promise<void> { this.state = 'running'; return Promise.resolve(); }
  suspend(): Promise<void> { this.state = 'suspended'; return Promise.resolve(); }
  close(): Promise<void> { this.state = 'closed'; return Promise.resolve(); }
  decodeAudioData(): Promise<object> { return Promise.resolve({}); }
}
class Media {
  static made: Media[] = [];
  src = ''; preload = ''; paused = true; currentTime = 0; duration = 100; removed = false;
  private readonly heard = new Map<string, () => void>();
  constructor() { Media.made.push(this); }
  canPlayType(t: string): string { return t.startsWith('audio/webm') ? 'probably' : ''; }
  addEventListener(name: string, run: () => void): void { this.heard.set(name, run); }
  emit(name: string): void { if (name === 'ended') this.paused = true; this.heard.get(name)?.(); }
  play(): Promise<void> { this.paused = false; this.heard.get('playing')?.(); return Promise.resolve(); }
  pause(): void { this.paused = true; }
  load(): void { /* nothing to load */ }
  removeAttribute(): void { this.removed = true; }
  replaceChildren(): void { /* no child */ }
}
const recording = (name: string): Recording => [{ url: `${name}.webm`, type: 'audio/webm; codecs="opus"' }, { url: `${name}.mp3`, type: 'audio/mpeg' }];
const signs = Object.fromEntries(SIGNS.map((s) => [s, recording(s)])) as Record<Sign, Recording>;
const tracks: Track[] = [{ id: 'one', recording: recording('one'), gain: 0.5, overlap: 10 }, { id: 'two', recording: recording('two'), gain: 0.4, overlap: 8 }];
const scape: Soundscape = { ambience: [{ recording: recording('air'), overlap: 9, explore: 1, contemplate: 0.8 }] };
const playing = (): string[] => Media.made.filter((m) => !m.paused).map((m) => m.src);
const settle = async (): Promise<void> => { for (let i = 0; i < 20; i++) await Promise.resolve(); };

beforeEach(() => {
  vi.useFakeTimers();
  Context.made = []; Media.made = []; Source.live = [];
  vi.stubGlobal('AudioContext', Context);
  vi.stubGlobal('GainNode', Gain);
  vi.stubGlobal('DynamicsCompressorNode', Node);
  vi.stubGlobal('MediaElementAudioSourceNode', Node);
  vi.stubGlobal('AudioBufferSourceNode', Source);
  vi.stubGlobal('Audio', Media);
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) })));
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('sound engine', () => {
  const all = { master: 0.6, music: 0.8, ambience: 0.7, interface: 0.7 };
  const make = (list = tracks): SoundEngine => { const e = new SoundEngine(signs, list, () => undefined); e.setVolumes(all); e.setScape(scape); return e; };

  it('creates and downloads nothing before it is asked to', () => {
    const e = make();
    e.play('open'); e.setContemplating(true); e.hold(true); e.hold(false);
    expect([Context.made.length, Media.made.length, vi.mocked(fetch).mock.calls.length]).toEqual([0, 0, 0]);
  });

  it('starts everything with one context, in the lightest format', async () => {
    const e = make();
    await e.start(); await e.start();
    expect(Context.made.length).toBe(1);
    // The piece alone: neither the next one, nor the ambience, which is not even asked for.
    expect(Media.made.filter((m) => m.src !== '').map((m) => m.src)).toEqual(['one.webm']);
    expect(playing()).toEqual(['one.webm']);
    expect(e.active).toBe(true);
  });

  it('falls silent, pauses and sleeps, then resumes where it was', async () => {
    const e = make();
    await e.start();
    e.stop();
    vi.advanceTimersByTime(1000);
    expect(playing()).toEqual([]);
    expect(Context.made[0]?.state).toBe('suspended');
    const made = Media.made.length;
    await e.start();
    expect(playing()).toEqual(['one.webm']);
    expect(Media.made.length).toBe(made);
  });

  it('is quiet behind a hidden page, and only comes back if it was on', async () => {
    const e = make();
    await e.start();
    e.hold(true); vi.advanceTimersByTime(1000);
    expect(playing()).toEqual([]);
    e.hold(false); await settle();
    expect(playing()).toEqual(['one.webm']);
    e.hold(true); vi.advanceTimersByTime(1000);
    e.stop(); e.hold(false); await settle(); vi.advanceTimersByTime(1000);
    expect(playing()).toEqual([]);
  });

  it('keeps the families apart; one at zero is paused, not merely unheard', async () => {
    const e = make();
    await e.start();
    e.setVolumes({ ...all, music: 0 }); vi.advanceTimersByTime(5000);
    expect(playing()).toEqual(['air.webm']);
    e.setVolumes({ ...all, music: 0, ambience: 0 }); vi.advanceTimersByTime(5000);
    expect(playing()).toEqual([]);
    e.setVolumes({ ...all, ambience: 0 }); vi.advanceTimersByTime(5000);
    expect(playing()).toEqual(['one.webm']);
    e.setVolumes({ ...all, master: 0 }); vi.advanceTimersByTime(5000);
    expect(playing()).toEqual([]);
    e.setVolumes(all); vi.advanceTimersByTime(5000);
    expect(playing()).toEqual(['one.webm']);
  });

  it('gives the place back to the ambience when the music is paused, and takes it again', async () => {
    const e = make();
    await e.start();
    e.setMusicPaused(true); vi.advanceTimersByTime(1000);
    expect(playing()).toEqual(['air.webm']);
    e.setMusicPaused(false);
    // One recedes under the other: no hole, then nothing left running for nobody.
    expect(playing().toSorted()).toEqual(['air.webm', 'one.webm']);
    vi.advanceTimersByTime(5000);
    expect(playing()).toEqual(['one.webm']);
    // A pause outlives silence, a hidden page and a change of volume.
    e.setMusicPaused(true); e.stop(); vi.advanceTimersByTime(1000);
    await e.start(); e.hold(true); vi.advanceTimersByTime(1000); e.hold(false); await settle(); e.setVolumes({ ...all, music: 1 });
    expect(playing()).toEqual(['air.webm']);
  });

  it('has a place to be in even without a single composition', async () => {
    const e = make([]);
    await e.start();
    e.skip(1); vi.advanceTimersByTime(5000);
    expect(playing()).toEqual(['air.webm']);
  });

  it('lets go of a destination when another comes, and of everything at the end', async () => {
    const e = make([]);
    await e.start();
    const files = (): Media[] => Media.made.filter((m) => m.src !== '');
    const old = files();
    e.setScape({ ambience: [{ recording: recording('other'), overlap: 5, explore: 1, contemplate: 1 }] });
    expect(playing()).toContain('other.webm');
    vi.advanceTimersByTime(3100);
    expect(old.every((m) => m.paused && m.removed)).toBe(true);
    e.dispose();
    expect(files().every((m) => m.paused && m.removed)).toBe(true);
    expect(Context.made[0]?.state).toBe('closed');
  });

  it('has a gentle, silent-at-zero volume curve', () => {
    expect([gainOf(0), gainOf(1), gainOf(-1), gainOf(3)]).toEqual([0, 1, 0, 1]);
    for (let v = 0.1; v <= 1; v += 0.1) expect(gainOf(v)).toBeGreaterThan(gainOf(v - 0.1));
    expect(BUSES).toEqual(['music', 'ambience', 'interface']);
  });
});

describe('long recordings', () => {
  const player = (overlap: number, onError = (): void => undefined): LongPlayer => new LongPlayer(new Context() as unknown as AudioContext, new Node() as unknown as AudioNode, { recording: recording('x'), overlap, onError });

  it('crosses its end with its start, again and again', () => {
    const p = player(9);
    p.play();
    const [a, b] = Media.made.filter((m) => m.src !== '') as [Media, Media];
    for (const [from, to] of [[a, b], [b, a], [a, b]] as const) {
      expect([from.paused, to.paused]).toEqual([false, true]);
      from.currentTime = 90; from.emit('timeupdate');
      expect(to.paused).toBe(true);
      from.currentTime = 91.5; from.emit('timeupdate'); from.emit('timeupdate');
      expect([from.paused, to.paused, to.currentTime]).toEqual([false, false, 0]);
      from.emit('ended');
    }
  });

  it('survives a pause in the middle of an overlap', () => {
    const p = player(9);
    p.play();
    const [a, b] = Media.made.filter((m) => m.src !== '') as [Media, Media];
    a.currentTime = 95; a.emit('timeupdate');
    p.pause();
    expect([a.paused, b.paused]).toEqual([true, true]);
    p.play();
    expect([a.paused, b.paused]).toEqual([false, false]);
  });

  it('reports a file that cannot be read, once, and gives up', () => {
    const failed = vi.fn();
    const p = player(9, failed);
    p.play();
    Media.made.forEach((m) => m.emit('error'));
    p.play();
    expect(failed).toHaveBeenCalledTimes(1);
    expect(playing()).toEqual([]);
  });
});

describe('sounds of the interface', () => {
  const make = async (): Promise<[SignPlayer, Context]> => {
    const c = new Context();
    const p = new SignPlayer(c as unknown as AudioContext, new Node() as unknown as AudioNode, signs, () => undefined);
    await p.load();
    return [p, c];
  };

  it('hears one sound per gesture, softer when they follow each other', async () => {
    const [p, c] = await make();
    const heard = (at: number, name: Sign): boolean => { c.currentTime = at; return p.play(name); };
    expect(heard(1, 'open')).toBe(true);
    expect(heard(1.03, 'select')).toBe(false);
    expect(heard(1.15, 'open')).toBe(false);
    expect(heard(1.3, 'close')).toBe(true);
    expect(heard(1.6, 'open')).toBe(true);
  });

  it('never piles up, however fast one clicks', async () => {
    const [p, c] = await make();
    let most = 0;
    for (let i = 0; i < 200; i++) {
      c.currentTime = 1 + i * 0.05;
      p.play(i % 2 ? 'open' : 'close');
      most = Math.max(most, Source.live.length);
      if (i % 20 === 19) Source.live[0]?.end();
    }
    expect(most).toBeLessThanOrEqual(4);
    Source.live.slice().forEach((s) => s.end());
    c.currentTime = 100;
    expect(p.play('open')).toBe(true);
  });

  it('drops a sound that would come too late', async () => {
    const c = new Context();
    const p = new SignPlayer(c as unknown as AudioContext, new Node() as unknown as AudioNode, signs, () => undefined);
    p.play('open');
    c.currentTime = 2;
    await settle();
    expect(Source.live.length).toBe(0);
  });

  it('is announced to whoever listens, and to nobody otherwise', () => {
    const heard: Sign[] = [];
    sign('open');
    const stop = onSign((s) => heard.push(s));
    sign('select'); stop(); sign('close');
    expect(heard).toEqual(['select']);
  });
});

describe('pace of contemplation', () => {
  const path = new TourPath(VISTAS.map((v) => ({ ...CAMERA.home, ...v.orbit })), 42, 0.85);
  const travel = (pace: number, from: number, seconds: number, change?: [number, number]) => {
    const rig = new OrbitRig();
    rig.setProfile(CAMERA);
    rig.jump({ ...path.at(0), azimuth: path.at(0).azimuth + from });
    rig.setPace(pace);
    rig.startTour(path, 0);
    const dt = 1 / 60;
    let [fastest, jolt, last, held] = [0, 0, 0, false];
    let before = { ...rig.current };
    for (let t = 0; t < seconds; t += dt) {
      if (change && t >= change[0] && t < change[0] + dt) rig.setPace(change[1]);
      rig.update(dt);
      const speed = Math.hypot(rig.current.azimuth - before.azimuth, rig.current.polar - before.polar) / dt;
      fastest = Math.max(fastest, speed);
      if (t > 4 * dt) jolt = Math.max(jolt, Math.abs(speed - last));
      last = speed;
      held ||= rig.paceHeld;
      before = { ...rig.current };
    }
    return { fastest, jolt, held, turned: rig.current.azimuth - path.at(0).azimuth - from };
  };

  it('never turns faster than 3 degrees per second, from anywhere and at any pace', () => {
    for (const from of [0, 1.5, 3, -3.1]) for (const pace of [0.25, 1, 2]) expect(travel(pace, from, 330).fastest, `${pace} from ${from}`).toBeLessThanOrEqual(COMFORT * 1.002);
  });

  it('follows the pace asked for: a quarter, once, and nearly twice as far', () => {
    const [slow, nominal, fast] = [0.25, 1, 2].map((p) => travel(p, 0, 294).turned) as [number, number, number];
    expect(slow / nominal).toBeCloseTo(0.25, 1);
    expect(nominal).toBeCloseTo(7 * 0.85, 2);
    // The comfort limit takes its share at twice the pace, and says so.
    expect(fast / nominal).toBeGreaterThan(1.75);
    expect(fast / nominal).toBeLessThan(2.001);
    expect(travel(2, 0, 294).held).toBe(true);
    expect(travel(1, 0, 294).held).toBe(false);
  });

  it('changes little by little, without a jolt', () => {
    for (const [a, b] of [[0.25, 2], [2, 0.25], [1, 1.5]] as const) expect(travel(a, 0, 60, [30, b]).jolt).toBeLessThan(0.0025);
  });

  it('does not leap a whole turn when the path passes behind the starting point', () => {
    for (const from of [3.0, 3.1, 3.14, -3.0, -3.14]) expect(travel(1, from, 60).jolt).toBeLessThan(0.0025);
  });

  it('is written for ten bars of music per view', () => {
    const score = readFileSync('tools/score/horizon.py', 'utf8');
    expect(Number(/^BEAT = ([\d.]+)/m.exec(score)?.[1]) * 4 * 10).toBeCloseTo(42, 9);
    expect(readFileSync('src/stores/navigation.ts', 'utf8')).toContain('const VIEW_SECONDS = 42;');
  });

  it('leaves the physics and the music alone', () => {
    const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(ts|tsx)$/.test(f));
    const users = files.filter((f) => /\bpace\b/.test(readFileSync(`src/${f}`, 'utf8')) && !f.startsWith('i18n/')).map((f) => f.replaceAll('\\', '/')).toSorted();
    expect(users.filter((f) => f.startsWith('modules/') || f.startsWith('core/audio/') || f.startsWith('core/physics/'))).toEqual([]);
    expect(files.filter((f) => /playbackRate|detune/.test(readFileSync(`src/${f}`, 'utf8')))).toEqual([]);
  });
});

describe('sound files', () => {
  const files = readdirSync('src/assets/audio', { recursive: true, encoding: 'utf8' }).filter((f) => /\.\w+$/.test(f));

  it('exist in both formats, and nothing else does', () => {
    const names = [...SIGNS.map((s) => `signs/${s}`), 'horizon-air', 'horizon-depth'];
    expect(files.map((f) => f.replaceAll('\\', '/')).toSorted()).toEqual(names.flatMap((n) => [`${n}.mp3`, `${n}.webm`]).toSorted());
  });

  it('keeps the first music of AETHER whole, and out of the application', () => {
    const kept = readdirSync('archive/audio').filter((f) => /\.(webm|mp3)$/.test(f)).toSorted();
    expect(kept).toEqual(['beyond-the-horizon-weightless.mp3', 'beyond-the-horizon-weightless.webm', 'beyond-the-horizon.mp3', 'beyond-the-horizon.webm']);
    const code = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(ts|tsx)$/.test(f));
    expect(code.filter((f) => /import .*(archive\/|beyond-the-horizon)/.test(readFileSync(`src/${f}`, 'utf8')))).toEqual([]);
  });

  it('stay within a stated weight', () => {
    const weigh = (pattern: RegExp): number => files.filter((f) => pattern.test(f)).reduce((sum, f) => sum + statSync(`src/assets/audio/${f}`).size, 0) / 1e6;
    expect(weigh(/\.webm$/)).toBeLessThan(3.5);
    expect(weigh(/signs.*\.webm$/)).toBeLessThan(0.2);
  });
});
