/** The playlist against a SIMULATED browser: order, crossings, failures, resources. Real files are decoded by the end-to-end scenarios. */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FALL, Playlist, RISE } from '@/core/audio/Playlist';
import type { Track } from '@/core/audio/types';
import { ASSETS } from '@/data/assets';
import { COMPOSITIONS, mayBeShared, ORDER, type Composition } from '@/data/music';
import { choose, PRIVATE, smuggled } from '../../tools/music';

type Call = [name: string, ...args: number[]];
class Param {
  value = 0;
  calls: Call[] = [];
  setValueAtTime(v: number): void { this.value = v; this.calls.push(['set', v]); }
  setTargetAtTime(v: number): void { this.value = v; this.calls.push(['target', v]); }
  setValueCurveAtTime(c: Float32Array, _: number, seconds: number): void { this.value = c.at(-1) ?? 0; this.calls.push(['curve', c[0] ?? 0, c.at(-1) ?? 0, seconds]); }
  cancelScheduledValues(): void { /* nothing is scheduled here */ }
}
class Node { connect<T>(to: T): T { return to; } disconnect(): void { /* not counted */ } }
class Gain extends Node { static made: Gain[] = []; gain = new Param(); constructor(_: unknown, o?: { gain?: number }) { super(); this.gain.value = o?.gain ?? 1; Gain.made.push(this); } }
class Media {
  static made: Media[] = [];
  /** Slow network: it was asked to play and nothing comes yet. */
  static slow = false;
  asked: string[] = [];
  preload = ''; paused = true; currentTime = 0; duration = 100;
  private address = '';
  private readonly heard = new Map<string, () => void>();
  constructor() { Media.made.push(this); }
  get src(): string { return this.address; }
  set src(a: string) { this.address = a; this.asked.push(a); this.currentTime = 0; }
  canPlayType(): string { return 'probably'; }
  addEventListener(name: string, run: () => void): void { this.heard.set(name, run); }
  emit(name: string): void { if (name === 'ended') this.paused = true; this.heard.get(name)?.(); }
  play(): Promise<void> { this.paused = false; if (!Media.slow) this.emit('playing'); return Promise.resolve(); }
  pause(): void { this.paused = true; }
  load(): void { /* nothing to load */ }
  removeAttribute(): void { this.address = ''; }
}
const track = (id: string, overlap = 10): Track => ({ id, recording: [{ url: id, type: 'audio/mp4' }], gain: 0.5, overlap });
const playing = (): string[] => Media.made.filter((m) => !m.paused).map((m) => m.src);
const holding = (): string[] => Media.made.map((m) => m.src).filter((s) => s !== '');
const the = (id: string): Media => { const m = Media.made.find((x) => x.src === id); if (!m) throw new Error(`${id} is not loaded`); return m; };
const at = (id: string, time: number): void => { const m = the(id); m.currentTime = time; m.emit('timeupdate'); };

let chosen: (string | null)[] = [];
let faults = 0;
const make = (...tracks: Track[]): Playlist =>
  new Playlist({ currentTime: 0 } as unknown as AudioContext, new Node() as unknown as AudioNode, { tracks, onChange: (id) => chosen.push(id), onError: () => faults++ });

beforeEach(() => {
  vi.useFakeTimers();
  [Media.made, Media.slow, Gain.made, chosen, faults] = [[], false, [], [], 0];
  vi.stubGlobal('GainNode', Gain);
  vi.stubGlobal('MediaElementAudioSourceNode', Node);
  vi.stubGlobal('Audio', Media);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('playlist', () => {
  it('plays AETHER, then GENESIS, then AETHER again, for ever, with two players', () => {
    const p = make(...ORDER.map((id) => track(id)));
    p.play();
    for (let round = 0; round < 5; round++) for (const [now, next] of [['aether', 'genesis'], ['genesis', 'aether']] as const) {
      expect(playing()).toEqual([now]);
      at(now, 40);
      expect(holding()).toEqual([now]);
      // Shortly before the end, the next one downloads, unheard.
      at(now, 50);
      expect(holding().toSorted()).toEqual(['aether', 'genesis']);
      expect(playing()).toEqual([now]);
      at(now, 91); at(now, 92);
      expect(playing().toSorted()).toEqual(['aether', 'genesis']);
      expect(chosen.at(-1)).toBe(next);
      the(now).emit('ended');
      expect(holding()).toEqual([next]);
    }
    expect(Media.made.filter((m) => m.asked.length > 0).length).toBe(2);
  });

  it('would take ten pieces the same way, one at a time', () => {
    const ids = Array.from({ length: 10 }, (_, i) => `piece ${i}`);
    const p = make(...ids.map((id) => track(id)));
    p.play();
    for (const id of ids) { expect(holding()).toEqual([id]); at(id, 91); the(id).emit('ended'); }
    expect(playing()).toEqual(['piece 0']);
    expect(chosen).toEqual([...ids.slice(1), 'piece 0']);
  });

  it('waits for the next piece to sound before it lets the first one go', () => {
    const p = make(track('a'), track('b'));
    p.play();
    Media.slow = true;
    at('a', 91);
    const falling = (): Call[] => Gain.made.flatMap((g) => g.gain.calls).filter((c) => c[0] === 'curve');
    expect([falling(), chosen]).toEqual([[], []]);
    the('a').currentTime = 95;
    the('b').emit('playing');
    // Five seconds were left: the crossing fits in them, both ways.
    expect(falling().map((c) => [c[1], c[2] ?? 0, c[3]].map((v) => Math.round(1000 * (v ?? 0)) / 1000))).toEqual(expect.arrayContaining([[0, 0.5, 5], [0.5, 0, 5]]));
    expect(chosen).toEqual(['b']);
  });

  it('goes on with the only player it was allowed, when the next one never comes', () => {
    const p = make(track('a'), track('b'));
    p.play();
    const [first] = Media.made.filter((m) => !m.paused);
    Media.slow = true;
    at('a', 91);
    Media.slow = false;
    the('a').emit('ended');
    expect([playing(), holding()]).toEqual([['b'], ['b']]);
    expect(first?.src).toBe('b');
  });

  it('never plays two pieces chosen by hand, however fast one asks', () => {
    const p = make(track('a'), track('b'), track('c'), track('d'));
    p.play();
    for (let i = 0; i < 6; i++) { p.skip(1); vi.advanceTimersByTime(100); expect(playing().length).toBeLessThanOrEqual(1); }
    p.skip(-1);
    vi.advanceTimersByTime(1000);
    expect([playing(), holding()]).toEqual([['b'], ['b']]);
    // Only the last one chosen was asked for.
    expect(Media.made.flatMap((m) => m.asked)).toEqual(['a', 'b']);
    p.skip(-1); vi.advanceTimersByTime(1000);
    p.skip(-1); vi.advanceTimersByTime(1000);
    expect(playing()).toEqual(['d']);
  });

  it('drops both sides of a crossing when another piece is chosen in the middle of it', () => {
    const p = make(track('a'), track('b'), track('c'));
    p.play();
    at('a', 91);
    expect(playing().length).toBe(2);
    p.skip(1); vi.advanceTimersByTime(1000);
    expect([playing(), holding()]).toEqual([['c'], ['c']]);
    // Chosen while the next one was on its way: it must not come in by itself afterwards.
    Media.slow = true;
    at('c', 91);
    const late = the('a');
    p.skip(1);
    late.emit('playing');
    Media.slow = false;
    vi.advanceTimersByTime(1000);
    expect(playing()).toEqual(['a']);
    expect(chosen.at(-1)).toBe('a');
  });

  it('pauses with a breath, and comes back where it was, even in the middle of a crossing', () => {
    const p = make(track('a'), track('b'));
    p.play();
    at('a', 92);
    p.pause();
    expect(playing().length).toBe(2);
    vi.advanceTimersByTime(500);
    expect(playing()).toEqual([]);
    p.play();
    expect(playing().toSorted()).toEqual(['a', 'b']);
    expect(the('a').currentTime).toBe(92);
    p.pause(); p.play(); vi.advanceTimersByTime(1000);
    expect(playing().length).toBe(2);
    p.pause('once');
    expect(playing()).toEqual([]);
    // Chosen while paused: ready, and silent.
    p.skip(1); vi.advanceTimersByTime(1000);
    expect(playing()).toEqual([]);
  });

  it('passes over a piece that cannot be read, says so, and gives up without insisting when none can', () => {
    const p = make(track('a'), track('b'), track('c'));
    p.play();
    the('a').emit('error');
    expect([playing(), chosen, faults, p.readable]).toEqual([['b'], ['b'], 1, true]);
    // The next one fails in advance: the one that plays does not suffer.
    at('b', 60);
    the('c').emit('error');
    expect(playing()).toEqual(['b']);
    at('b', 61); at('b', 91);
    the('b').emit('error');
    expect([playing(), chosen.at(-1), faults, p.readable]).toEqual([[], null, 3, false]);
    p.play();
    expect(playing()).toEqual([]);
    // The network is back: from the beginning, as in a new visit.
    p.retry(); p.play();
    expect([playing(), chosen.at(-1)]).toEqual([['a'], 'a']);
  });

  it('leaves nothing behind', () => {
    const p = make(track('a'), track('b'));
    p.play(); at('a', 91); p.skip(1);
    p.dispose();
    vi.advanceTimersByTime(5000);
    expect([playing(), holding()]).toEqual([[], []]);
  });

  it('crosses without a hole nor a jump: one is there before the other leaves', () => {
    expect([RISE[0], RISE.at(-1), FALL[0]]).toEqual([0, 1, 1]);
    expect(FALL.at(-1)).toBeCloseTo(0, 6);
    for (let i = 0; i < RISE.length; i++) {
      const [up, down] = [RISE[i] ?? 0, FALL[i] ?? 0];
      expect(up * up + down * down).toBeGreaterThan(0.99);
      if (i > 0) expect(Math.max(up - (RISE[i - 1] ?? 0), (FALL[i - 1] ?? 0) - down)).toBeLessThan(0.06);
    }
  });
});

describe('music that may not be shared', () => {
  const root = mkdtempSync(join(tmpdir(), 'aether-music-'));
  const bytes = new Uint8Array([1, 2, 3]);
  const piece = (id: string, provenance: Partial<Composition['provenance']> = {}): Composition => ({
    id, title: id, file: `${id}.m4a`, type: 'audio/mp4', sha256: createHash('sha256').update(bytes).digest('hex'), seconds: 1, loudness: -14, peak: -1, overlap: 8,
    provenance: { madeWith: 'Suno', dated: '', sunoId: '', plan: null, rights: 'unverified', distribution: null, ...provenance },
  });
  beforeEach(() => { mkdirSync(join(root, 'music'), { recursive: true }); for (const id of ['a', 'b']) writeFileSync(join(root, 'music', `${id}.m4a`), bytes); });
  afterEach(() => rmSync(root, { recursive: true }));
  const included = (command: 'build' | 'serve', mode: string, all: Composition[], env = {}): string[] => choose({ root, command, mode, env }, all).files.map((f) => f.id);

  it('stays out of every ordinary build, until the rights are confirmed and someone has said yes', () => {
    expect(included('build', 'production', [piece('a'), piece('b')])).toEqual([]);
    expect(included('build', 'production', [piece('a', { rights: 'confirmed' }), piece('b', { distribution: 'someone' })])).toEqual([]);
    expect(included('build', 'production', [piece('a', { rights: 'confirmed', distribution: 'someone' }), piece('b')])).toEqual(['a']);
    expect(included('serve', 'development', [piece('a'), piece('b')])).toEqual(['a', 'b']);
    expect(included('build', PRIVATE, [piece('a'), piece('b')])).toEqual(['a', 'b']);
  });

  it('cannot be put in a private build by a service, nor in one made for a preview', () => {
    for (const env of [{ CI: 'true' }, { AETHER_BUILD: 'preview' }]) expect(() => included('build', PRIVATE, [piece('a')], env)).toThrow(/may not be shared/);
  });

  it('is recognised by its content if it comes by another road', () => {
    const files = [{ fileName: 'innocent.bin', source: bytes }, { fileName: 'other.bin', source: new Uint8Array([4]) }, { fileName: 'page.html', source: 'text' }];
    expect(smuggled(files, [piece('a')])).toEqual(['innocent.bin']);
    expect(smuggled(files, [piece('a', { rights: 'confirmed', distribution: 'someone' })])).toEqual([]);
  });

  it('is refused when it is not the approved file, or not there, and says why', () => {
    writeFileSync(join(root, 'music', 'a.m4a'), 'another take');
    rmSync(join(root, 'music', 'b.m4a'));
    const { files, left } = choose({ root, command: 'serve', mode: 'development', env: {} }, [piece('a'), piece('b')]);
    expect(files).toEqual([]);
    expect(left.join()).toMatch(/a: .* not the approved file.*b: .* not there/);
  });

  it('is nowhere in the repository but in its own folder, which ordinary builds never read', () => {
    const listed = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter((f) => f !== '' && existsSync(f));
    const known = new Map<string, string>(COMPOSITIONS.map((c) => [`music/${c.file}`, c.sha256]));
    for (const f of listed) if (f.startsWith('music/') && f !== 'music/README.md') expect(createHash('sha256').update(readFileSync(f)).digest('hex'), f).toBe(known.get(f));
    const forbidden = new Set<string>(COMPOSITIONS.filter((c) => !mayBeShared(c)).map((c) => c.sha256));
    const sounds = listed.filter((f) => !f.startsWith('music/') && /\.(m4a|mp4|aac|mp3|webm|ogg|opus|wav|flac|zip)$/i.test(f));
    expect(sounds.filter((f) => forbidden.has(createHash('sha256').update(readFileSync(f)).digest('hex')))).toEqual([]);
  });
});

describe('catalogue of compositions', () => {
  it('starts with AETHER, and every piece has its sheet, which says how it was made', () => {
    expect(ORDER[0]).toBe('aether');
    expect(new Set(ORDER).size).toBe(ORDER.length);
    for (const c of COMPOSITIONS) {
      const sheet = ASSETS.find((a) => a.id === `music-${c.id}`);
      expect(sheet, c.id).toBeDefined();
      expect(sheet?.author).toContain('Suno');
      for (const lang of ['fr', 'en'] as const) expect(`${sheet?.origin[lang]} ${sheet?.making?.method[lang]}`).toMatch(/Suno.*(intelligence artificielle|artificial intelligence)/s);
      // The sheet cannot promise more than the catalogue.
      expect(sheet?.shipped).toBe(mayBeShared(c));
      expect(sheet?.making?.files).toContain(c.file);
    }
  });

  it('claims nothing about the rights that nobody has checked', () => {
    for (const { provenance: p } of COMPOSITIONS) expect([p.plan, p.rights, p.distribution]).toEqual([null, 'unverified', null]);
  });

  it('brings every piece to one level, with room for two at once', () => {
    for (const c of COMPOSITIONS) {
      const gain = 10 ** ((-20 - c.loudness) / 20);
      expect(gain).toBeLessThanOrEqual(1);
      expect(c.overlap).toBeGreaterThanOrEqual(6);
      expect(c.overlap).toBeLessThanOrEqual(10);
    }
    // The highest peaks of two pieces, met at the worst moment of a crossing, with every volume at its highest.
    const peaks = COMPOSITIONS.map((c) => 10 ** ((c.peak - 20 - c.loudness) / 20)).toSorted((a, b) => b - a);
    const worst = Math.max(...Array.from(RISE, (up, i) => up * (peaks[0] ?? 0) + (FALL[i] ?? 0) * (peaks[1] ?? 0)));
    expect(worst).toBeLessThan(0.9);
  });
});
