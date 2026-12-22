import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OrbitRig, type Orbit } from '@/core/camera/OrbitRig';
import { TourPath } from '@/core/camera/TourPath';
import { en } from '@/i18n/en';
import { fr } from '@/i18n/fr';
import { en as moduleEn } from '@/modules/singularity/content/en';
import { fr as moduleFr } from '@/modules/singularity/content/fr';
import { CAMERA } from '@/modules/singularity/viewpoints';
import { VISTAS } from '@/modules/singularity/vistas';

const SECONDS = 42;
const TURN = 0.85;
const views: Orbit[] = VISTAS.map((v) => ({ ...CAMERA.home, ...v.orbit }));
const path = new TourPath(views, SECONDS, TURN);

describe('contemplative path', () => {
  it('passes through every chosen view', () => {
    views.forEach((v, i) => {
      const at = path.at(path.startOf(i));
      expect(at.polar).toBeCloseTo(v.polar, 9);
      expect(at.distance).toBeCloseTo(v.distance, 9);
      expect(path.viewAt(path.startOf(i) + 3)).toBe(i);
    });
  });

  it('is slow and never jolts, over three whole loops', () => {
    const dt = 1 / 30;
    let last = path.at(0);
    let speed = [0, 0, 0];
    for (let t = dt; t < 3 * path.duration; t += dt) {
      const now = path.at(t);
      const next = [now.azimuth - last.azimuth, now.polar - last.polar, Math.log(now.distance / last.distance)].map((d) => d / dt);
      expect(Math.abs(next[0] ?? 0)).toBeLessThan(0.05); // under 3 degrees per second
      expect(Math.abs(next[1] ?? 0)).toBeLessThan(0.05);
      expect(Math.abs(next[2] ?? 0)).toBeLessThan(0.06);
      if (t > 2 * dt) next.forEach((v, i) => expect(Math.abs(v - (speed[i] ?? 0))).toBeLessThan(0.001));
      expect(next[0], 'the camera turns back').toBeGreaterThan(0);
      speed = next;
      last = now;
    }
  });

  it('keeps a safe distance, stays off the poles and inside the limits of the scene', () => {
    for (let t = 0; t < path.duration; t += 0.25) {
      const { polar, distance } = path.at(t);
      expect(distance).toBeGreaterThan(8);
      expect(distance).toBeLessThan(CAMERA.maxDistance);
      expect(polar).toBeGreaterThan(0.2);
      expect(polar).toBeLessThan(Math.PI - 0.2);
    }
  });

  it('picks the camera up where it is and gives it back where it is', () => {
    const rig = new OrbitRig();
    rig.setProfile(CAMERA);
    rig.jump({ azimuth: 40, polar: 0.4, distance: 5 });
    rig.startTour(path, 2);
    let last = { ...rig.current };
    for (let t = 0; t < 30; t += 1 / 60) {
      rig.update(1 / 60);
      expect(Math.abs(rig.current.azimuth - last.azimuth)).toBeLessThan(0.01);
      expect(Math.abs(rig.current.polar - last.polar)).toBeLessThan(0.01);
      expect(Math.abs(Math.log(rig.current.distance / last.distance))).toBeLessThan(0.01);
      last = { ...rig.current };
    }
    expect(rig.mode).toBe('tour');
    rig.rotate(0, 0);
    expect(rig.mode).toBe('free');
    rig.update(1 / 60);
    expect(rig.current.azimuth).toBeCloseTo(last.azimuth, 6);
    expect(rig.current.distance).toBeCloseTo(last.distance, 6);
  });

  it('only reports moves made by the user', () => {
    const rig = new OrbitRig();
    rig.setProfile(CAMERA);
    const heard: string[] = [];
    const stop = rig.listen((kind, amount) => heard.push(`${kind} ${amount.toFixed(1)}`));
    rig.startTour(path);
    rig.update(1);
    rig.flyTo({ distance: 10 }, { duration: 0 });
    rig.setObserving(true);
    rig.update(1);
    expect(heard).toEqual([]);
    rig.rotate(0.3, 0.4);
    rig.zoom(2);
    stop();
    rig.zoom(2);
    expect(heard).toEqual(['turn 0.5', 'zoom 0.7']);
  });
});

describe('texts', () => {
  const shape = (v: unknown): unknown =>
    typeof v === 'string' ? 'text' : Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v;
  const texts = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(texts) : []);

  it('has the same texts in both languages, none empty', () => {
    expect(shape(en)).toEqual(shape(fr));
    expect(shape(moduleEn)).toEqual(shape(moduleFr));
    for (const t of [...texts(fr), ...texts(en), ...texts(moduleFr), ...texts(moduleEn)]) expect(t.trim()).not.toBe('');
  });

  it('teaches the application, not astrophysics, and stays short', () => {
    for (const copy of [fr, en]) {
      const all = Object.values(copy.guide.steps);
      const words = all.flatMap((s) => `${s.title} ${s.mouse}`.split(/\s+/)).length;
      // Silent reading runs at about 200 to 240 words a minute.
      expect(words).toBeLessThan(170);
      for (const s of all) expect(`${s.title} ${s.mouse} ${s.touch}`).not.toMatch(/horizon|Schwarzschild|photon|relativi|trou noir|black hole|disque|disk/i);
    }
  });

  it('asks beginners a question for every phenomenon', () => {
    for (const q of [...Object.values(moduleFr.questions), ...Object.values(moduleEn.questions)]) expect(q).toMatch(/\?$/);
  });
});

describe('contrast', () => {
  const css = readFileSync('src/styles/tokens.css', 'utf8');
  /** A role points to a colour of the palette: follow it. */
  const token = (name: string): string => {
    const [, hex, alias] = new RegExp(`--${name}: (?:(#[0-9a-f]{6})|var\\(--([a-z-]+)\\))`).exec(css) ?? [];
    return hex ?? (alias ? token(alias) : '');
  };
  const luminance = (hex: string): number => {
    const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a: string, b: string): number => {
    const [x, y] = [luminance(a), luminance(b)].toSorted((p, q) => q - p) as [number, number];
    return (x + 0.05) / (y + 0.05);
  };

  it.each(['text', 'text-dim', 'text-soft', 'text-over-scene', 'accent', 'warm'])('%s is readable on a surface (WCAG AA)', (name) => {
    expect(ratio(token(name), token('surface'))).toBeGreaterThan(4.5);
  });
});

describe('stores', () => {
  const saved = new Map<string, string>();
  beforeEach(() => {
    saved.clear();
    vi.resetModules();
    const localStorage = {
      getItem: (k: string) => saved.get(k) ?? null,
      setItem: (k: string, v: string) => void saved.set(k, v),
      removeItem: (k: string) => void saved.delete(k),
    };
    vi.stubGlobal('window', { localStorage, matchMedia: () => ({ matches: false }) });
    vi.stubGlobal('localStorage', localStorage);
    vi.stubGlobal('document', { fullscreenElement: null });
  });
  const load = async () => {
    const [{ useGuide, STEPS }, { useSession }, navigation, { useSettings }] = await Promise.all([
      import('@/stores/guide'),
      import('@/stores/session'),
      import('@/stores/navigation'),
      import('@/stores/settings'),
    ]);
    return { useGuide, STEPS, useSession, navigation, useSettings };
  };
  const guideState = (): { tutorial: string; seen: string[] } =>
    (JSON.parse(saved.get('aether.guide') ?? '{}') as { state: { tutorial: string; seen: string[] } }).state;

  it('offers the tour once, and only once', async () => {
    const { useGuide } = await load();
    useGuide.getState().offer();
    expect(useGuide.getState().step).toBe('welcome');
    useGuide.getState().skip();
    expect(guideState().tutorial).toBe('skipped');
    vi.resetModules();
    const again = await load();
    again.useGuide.getState().offer();
    expect(again.useGuide.getState().step).toBeNull();
  });

  it('walks forward and back, and ends', async () => {
    const { useGuide, STEPS } = await load();
    const { offer, next, back, achieve } = useGuide.getState();
    offer();
    next();
    achieve();
    expect(useGuide.getState()).toMatchObject({ step: 'turn', achieved: true });
    next();
    expect(useGuide.getState()).toMatchObject({ step: 'zoom', achieved: false });
    back();
    back();
    back(); // nothing before the first step
    expect(useGuide.getState().step).toBe('welcome');
    STEPS.forEach(() => next());
    expect(useGuide.getState()).toMatchObject({ step: null, tutorial: 'done' });
  });

  it('can be replayed and left without losing that it was done', async () => {
    const { useGuide } = await load();
    useGuide.setState({ tutorial: 'done' });
    useGuide.getState().replay();
    expect(useGuide.getState().step).toBe('turn');
    useGuide.getState().skip();
    expect(guideState().tutorial).toBe('done');
    useGuide.getState().forget();
    expect(guideState()).toMatchObject({ tutorial: 'new', seen: [] });
  });

  it('gives each tip once, never during the tour, never when turned off', async () => {
    const { useGuide } = await load();
    const { give, dismiss, setTips } = useGuide.getState();
    give('explain');
    expect(useGuide.getState().tip).toBe('explain');
    give('atlas'); // never two at once
    expect(useGuide.getState().tip).toBe('explain');
    dismiss();
    give('explain');
    expect(useGuide.getState().tip).toBeNull();
    useGuide.getState().offer();
    give('atlas');
    expect(useGuide.getState().tip).toBeNull();
    useGuide.getState().skip();
    setTips(false);
    give('atlas');
    expect(useGuide.getState().tip).toBeNull();
    expect(guideState().seen).toEqual(['explain']);
  });

  it('moves between sections the same way from everywhere', async () => {
    const { useSession, navigation } = await load();
    const { toggleSection, toggleAtlas, openOverlay } = navigation;
    toggleSection('experiment');
    expect(useSession.getState()).toMatchObject({ panelOpen: true, section: 'experiment' });
    toggleAtlas();
    expect(useSession.getState().section).toBe('atlas');
    toggleAtlas(); // back to what was being read
    expect(useSession.getState().section).toBe('experiment');
    openOverlay('help');
    expect(useSession.getState()).toMatchObject({ overlay: 'help', panelOpen: true });
    toggleSection('observe');
    expect(useSession.getState()).toMatchObject({ overlay: null, section: 'observe' });
    toggleSection('observe');
    expect(useSession.getState().panelOpen).toBe(false);
  });

  it('leaves contemplation by every way out', async () => {
    const { useSession, navigation } = await load();
    useSession.setState({ phase: 'explore' });
    const ways = [navigation.leaveContemplation, navigation.toggleContemplation, navigation.toggleInterface, () => navigation.openSection('atlas'), () => navigation.openOverlay('settings')];
    for (const leave of ways) {
      navigation.enterContemplation();
      expect(useSession.getState()).toMatchObject({ contemplating: true, interfaceVisible: false });
      leave();
      expect(useSession.getState()).toMatchObject({ contemplating: false, interfaceVisible: true });
    }
    useSession.setState({ phase: 'intro' });
    navigation.enterContemplation();
    expect(useSession.getState().contemplating).toBe(false);
  });

  it('keeps the settings of version 0.2 and adds its own defaults', async () => {
    saved.set('aether.settings', JSON.stringify({ state: { language: 'en', level: 'expert', quality: 'low', motion: 'full', volume: 0.3 }, version: 1 }));
    const { useSettings } = await load();
    expect(useSettings.getState()).toMatchObject({ language: 'en', level: 'expert', quality: 'low', volume: 0.3, travel: true, values: null });
  });

  it('has one action per key, named in both languages', async () => {
    const { APP_SHORTCUTS, keyName } = await import('@/hooks/shortcuts');
    const { default: bundle } = await import('@/modules/singularity');
    const all = [...APP_SHORTCUTS, ...bundle.shortcuts];
    expect(new Set(all.map((s) => s.key)).size).toBe(all.length);
    for (const s of all.filter((x) => !('silent' in x && x.silent))) {
      expect(s.label.fr && s.label.en, s.key).toBeTruthy();
      expect(keyName(s, 'fr')).not.toBe('');
    }
    expect(keyName({ key: ' ' }, 'fr')).toBe('Espace');
  });
});
