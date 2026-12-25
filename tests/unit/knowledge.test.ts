import { runInNewContext } from 'node:vm';
import katex from 'katex';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { C, G, GM_SUN } from '@/core/physics/constants';
import { SOURCES } from '@/data/sources';
import { ATLAS, entriesIn, ENTRIES, explanation, isEntryId } from '@/knowledge/atlas';
import { normalise, search } from '@/knowledge/atlas/search';
import { CATEGORIES } from '@/knowledge/atlas/types';
import {
  EXAMPLE_VALUES,
  formula,
  FORMULAS,
  numericTex,
  result,
  symbol,
  symbolicTex,
  SYMBOLS,
  symbolsOf,
  texNumber,
  type FormulaId,
  type LiveValues,
  type SymbolId,
} from '@/knowledge/formulas';
import { LEVELS } from '@/knowledge/types';
import { PHENOMENA } from '@/modules/singularity/content/types';
import { eddingtonLuminosity, hottestRing, thinDisk } from '@/core/physics/accretion/disk';
import { lengthM, solarMasses, spin } from '@/core/physics/units';
import { hawkingTemperature, lapse, orbitalPeriod, orbitalSpeed, schwarzschildRadius, shadowAngularRadius, tidalStretch } from '@/modules/singularity/physics/schwarzschild';

const LANGS = ['fr', 'en'] as const;
const LINK = /\[\[(\w+)\|[^\]]+\]\]/g;

describe('Atlas', () => {
  it('has something to say at every level, in both languages', () => {
    for (const e of ENTRIES) {
      for (const lang of LANGS) {
        expect(e.title[lang], e.id).not.toBe('');
        expect(e.short[lang].length, e.id).toBeGreaterThan(10);
        for (const level of LEVELS) {
          expect(e.levels[level].length, `${e.id} ${level}`).toBeGreaterThan(0);
          for (const p of e.levels[level]) expect(p.text[lang].length, `${e.id} ${level}`).toBeGreaterThan(5);
        }
      }
      // A forgotten translation usually leaves the same sentence twice.
      expect(e.short.fr, e.id).not.toBe(e.short.en);
    }
  });

  it('links only to entries that exist, the same ones in both languages', () => {
    for (const e of ENTRIES) {
      for (const id of e.related) expect(isEntryId(id), `${e.id} -> ${id}`).toBe(true);
      expect(e.related, e.id).not.toContain(e.id);
      expect(e.related.length, e.id).toBeGreaterThan(0);
      for (const p of LEVELS.flatMap((l) => e.levels[l])) {
        const [fr, en] = LANGS.map((lang) => [...p.text[lang].matchAll(LINK)].map((m) => m[1] ?? ''));
        expect(fr, `${e.id}: ${p.text.en}`).toEqual(en);
        for (const id of fr ?? []) expect(isEntryId(id), id).toBe(true);
      }
    }
  });

  it('sources every observed statement', () => {
    for (const e of ENTRIES) {
      for (const p of LEVELS.flatMap((l) => e.levels[l])) {
        if (p.evidence === 'observed') expect(p.sources.length, p.text.en).toBeGreaterThan(0);
        for (const s of p.sources) expect(SOURCES[s]).toBeDefined();
      }
    }
  });

  it('quotes no formula in the text of the first level', () => {
    for (const e of ENTRIES.filter((x) => x.category !== 'units')) {
      for (const p of e.levels.discovery) expect(p.text.en, e.id).not.toMatch(/[√∝]|\^|= [A-Z0-9]/);
    }
  });

  it('fills every category and explains every phenomenon of the scene', () => {
    for (const c of CATEGORIES) expect(entriesIn(c).length, c).toBeGreaterThan(3);
    for (const id of PHENOMENA) expect(ATLAS[id]).toBeDefined();
  });

  it('adapts the short explanation to the level', () => {
    const texts = LEVELS.map((l) => explanation(ATLAS.solarMass, l).fr);
    expect(texts[0]).toBe(ATLAS.solarMass.short.fr);
    expect(texts[2]).toContain('GM☉');
    expect(explanation(ATLAS.shadow, 'expert').en).toContain('critical curve');
  });

  it('keeps horizon, shadow and photon sphere apart', () => {
    expect(ATLAS.eventHorizon.levels.discovery.map((p) => p.text.en).join()).toContain('shadow');
    expect(ATLAS.photonSphere.levels.discovery.map((p) => p.text.en).join()).toMatch(/not something you can see.*photon ring.*horizon/);
  });
});

describe('search', () => {
  const first = (text: string, lang: 'fr' | 'en' = 'fr'): string | undefined => search(text, lang)[0]?.id;

  it.each([
    ['M☉', 'solarMass'],
    ['rs', 'schwarzschildRadius'],
    ['r_s', 'schwarzschildRadius'],
    ['G', 'gravitationalConstant'],
    ['g', 'standardGravity'],
    ['K', 'kelvin'],
    ['c', 'speedOfLight'],
    ['ua', 'astronomicalUnit'],
    ['al', 'lightYear'],
    ['σ', 'stefanBoltzmannConstant'],
    ['°', 'degree'],
  ])('finds the symbol %s', (text, id) => expect(first(text)).toBe(id));

  it('finds synonyms, without accents or capitals', () => {
    expect(first('ANNEE LUMIERE')).toBe('lightYear');
    expect(first('spaghettification')).toBe('tidalForces');
    expect(first('point de non-retour')).toBe('eventHorizon');
    expect(first('isco')).toBe('isco');
    expect(first('Sgr A*')).toBe('sagittariusA');
  });

  it('understands the other language too', () => {
    expect(first('shadow')).toBe('shadow');
    expect(first('horizon', 'en')).toBe('eventHorizon');
    expect(first('anneau de photons', 'en')).toBe('photonRing');
  });

  it('narrows while typing and stays calm otherwise', () => {
    expect(search('dilat', 'fr').map((e) => e.id)).toContain('timeDilation');
    expect(search('', 'fr')).toEqual([]);
    expect(search('   ', 'fr')).toEqual([]);
    expect(search('zzzz', 'fr')).toEqual([]);
    expect(search('.*(', 'fr')).toEqual([]);
    expect(normalise('  Décalage,  VERS le rouge ')).toBe('decalage vers le rouge');
  });
});

/** Evaluates the TeX templates of the registry, to check what is written against what is computed. */
function evaluate(template: string, v: LiveValues): number {
  const group = (s: string, i: number): [string, number] => {
    let depth = 0;
    for (let j = i; j < s.length; j++) {
      if (s[j] === '{') depth++;
      if (s[j] === '}' && --depth === 0) return [s.slice(i + 1, j), j + 1];
    }
    throw new Error('Unbalanced braces');
  };
  const js = (s: string): string => {
    let out = '';
    const factor = (code: string): void => {
      out += /[\d)]$/.test(out) ? `*${code}` : code;
    };
    for (let i = 0; i < s.length; ) {
      const rest = s.slice(i);
      const token = /^(?:<(\w+)>|\\(\w+)|([\d.]+))/.exec(rest);
      if (token?.[1]) {
        factor(`(${symbol(token[1] as SymbolId).measure?.(v).si ?? NaN})`);
        i += token[0].length;
      } else if (token?.[3]) {
        factor(token[3]);
        i += token[0].length;
      } else if (rest.startsWith('\\frac') || rest.startsWith('\\sqrt')) {
        const [a, end] = group(s, i + 5);
        if (rest.startsWith('\\sqrt')) {
          factor(`(Math.sqrt(${js(a)}))`);
          i = end;
        } else {
          const [b, stop] = group(s, end);
          factor(`((${js(a)})/(${js(b)}))`);
          i = stop;
        }
      } else if (rest.startsWith('\\pi')) {
        factor('(Math.PI)');
        i += 3;
      } else if (/^\\left[([]/.test(rest)) {
        factor('(');
        i += 6;
      } else if (/^\\right[)\]]/.test(rest)) {
        out += ')';
        i += 7;
      } else if (s[i] === '^') {
        const [power, end] = s[i + 1] === '{' ? group(s, i + 1) : [s[i + 1] ?? '', i + 2];
        out += `**(${power})`;
        i = end;
      } else {
        out += (s[i] ?? '').trim();
        i++;
      }
    }
    return out;
  };
  // The templates are constants of the application, not input.
  return Number(runInNewContext(js(template), { Math }));
}

describe('formulas', () => {
  const ids = Object.keys(FORMULAS) as FormulaId[];
  const mass = 4.3e6;
  const rs = schwarzschildRadius(mass);
  const values: LiveValues = { M: (mass * GM_SUN) / G, r: 23 * rs, rin: 4 * rs, lambda: 0.1, spin: 0 };

  it.each(ids.filter((id) => formula(id).computable))('%s: the written formula gives the displayed result', (id) => {
    for (const v of [values, EXAMPLE_VALUES]) {
      const left = evaluate(formula(id).left.replace('\\sin ', ''), v);
      const right = evaluate(formula(id).right, v);
      // Nothing is dragged without rotation: both sides are nothing. With it, see integrity.test.ts.
      if (left === 0) { expect(right).toBe(0); continue; }
      expect(right / (formula(id).left.startsWith('\\sin') ? Math.sin(left) : left)).toBeCloseTo(1, 9);
    }
  });

  it('agrees with the physics that draws the scene', () => {
    const value = (id: SymbolId): number => symbol(id).measure?.(values).si ?? NaN;
    const close = (a: number, b: number): void => expect(a / b).toBeCloseTo(1, 6);
    close(value('Rs'), rs);
    close(value('theta'), shadowAngularRadius(23));
    close(value('rate'), lapse(23));
    close(value('T'), orbitalPeriod(mass, 4));
    close(value('beta'), orbitalSpeed(4));
    const disk = thinDisk({ mass: solarMasses(mass), spin: spin(0), eddington: 0.1, inner: lengthM(8) });
    close(value('Tmax'), hottestRing(disk).temperature);
    close(value('eta'), disk.efficiency);
    close(value('Mdot'), disk.accretionRate);
    close(value('Ledd'), eddingtonLuminosity(mass));
    close(value('TH'), hawkingTemperature(mass));
    close(value('da'), tidalStretch(mass, 1, 2));
  });

  it('typesets every formula and every symbol without error', () => {
    const options = { throwOnError: true, strict: false, trust: true } as const;
    for (const id of ids) {
      for (const lang of LANGS) {
        const html = katex.renderToString(symbolicTex(id, lang), options);
        for (const s of symbolsOf(id)) expect(html, `${id} ${s}`).toContain(`data-symbol="${s}"`);
        if (formula(id).computable) katex.renderToString(numericTex(id, values, lang), options);
      }
    }
    for (const s of Object.values(SYMBOLS)) katex.renderToString(s.tex, options);
  });

  it('explains every symbol with an entry of the Atlas', () => {
    for (const [id, s] of Object.entries(SYMBOLS)) {
      expect(isEntryId(s.entry), id).toBe(true);
      expect(s.name.fr, id).not.toBe(s.name.en);
    }
    expect(symbolsOf('schwarzschildRadius')).toEqual(['Rs', 'G', 'M', 'c']);
  });

  it('writes numbers the way each language does', () => {
    expect(texNumber(6.6743e-11, 'fr')).toBe('6{,}674\\times 10^{-11}');
    expect(texNumber(299_792_458, 'en')).toBe('2.998\\times 10^{8}');
    expect(texNumber(152_900, 'en')).toBe('152{,}900');
    expect(texNumber(152_900, 'fr')).toBe('152\\,900');
    expect(result('schwarzschildRadius', values)?.aspect).toBe('radius');
    expect(result('metric', values)).toBeNull();
  });
});

describe('level of explanation', () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    vi.resetModules();
    const localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    };
    vi.stubGlobal('window', { localStorage });
    vi.stubGlobal('localStorage', localStorage);
  });
  const load = async () => (await import('@/stores/settings')).useSettings;

  it('starts at Discovery', async () => expect((await load()).getState().level).toBe('discovery'));

  it('is saved and found again', async () => {
    (await load()).getState().set({ level: 'expert' });
    expect(store.get('aether.settings')).toContain('"level":"expert"');
    vi.resetModules();
    expect((await load()).getState().level).toBe('expert');
  });

  it('keeps the settings saved by version 0.1, which had no level', async () => {
    store.set('aether.settings', JSON.stringify({ state: { language: 'en', quality: 'ultra', motion: 'reduced', volume: 0.2 }, version: 1 }));
    const s = (await load()).getState();
    expect([s.language, s.quality, s.motion, s.volume, s.level]).toEqual(['en', 'ultra', 'reduced', 0.2, 'discovery']);
  });

  it('ignores a level that does not exist', async () => {
    store.set('aether.settings', JSON.stringify({ state: { level: 'guru', quality: 'low' }, version: 1 }));
    const s = (await load()).getState();
    expect([s.level, s.quality]).toEqual(['discovery', 'low']);
  });
});

describe('the disk in the formulas', () => {
  const scene = (rs: number) => ({ M: (4.3e6 * GM_SUN) / G, r: 1e12, rin: (rs * 2 * 4.3e6 * GM_SUN) / C ** 2, lambda: 0.1, spin: 0 });
  const value = (id: SymbolId, rs: number): number => symbol(id).measure?.(scene(rs)).si ?? NaN;

  it('gives the temperatures of the relativistic model, for every inner edge of the control', () => {
    // The six references of phase C.1, in kelvin: 4.3 million solar masses, 10 % of Eddington, no rotation.
    for (const [rs, T] of [[3, 154_209], [3.5, 151_089], [4, 144_940], [5, 132_208], [6, 121_532], [9, 99_768]] as const) expect(Math.abs(value('Tmax', rs) - T), `${rs} r_s`).toBeLessThan(0.6);
    expect(value('eta', 3)).toBeCloseTo(1 - Math.sqrt(8 / 9), 12);
    expect(value('eta', 6)).toBeCloseTo(0.03775, 5);
  });

  it('writes in the sheet of the model the relativistic correction that it computes', () => {
    for (const rs of [3, 4.5, 9]) {
      const [x, x0] = [Math.sqrt((2 * value('rpeak', rs)) / value('Rs', rs)), Math.sqrt(2 * rs)];
      // W = x - x_in - integral of 3 / (x^2 - 3), in closed form.
      const antiderivative = (y: number): number => (Math.sqrt(3) / 2) * Math.log((y - Math.sqrt(3)) / (y + Math.sqrt(3)));
      const W = x - x0 - (antiderivative(x) - antiderivative(x0));
      expect(value('relativity', rs) / ((x * W) / (x * x - 3))).toBeCloseTo(1, 9);
    }
  });
});
