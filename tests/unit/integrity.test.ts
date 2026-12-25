import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { renderToString } from 'katex';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { find, ITEMS, itemsIn } from '@/components/library/catalogue';
import { blackbodyChromaticity, cieXyz } from '@/core/physics/blackbody';
import { VERSION } from '@/core/version';
import { ASSETS } from '@/data/assets';
import { CORRECTIONS } from '@/data/corrections';
import { METHODS } from '@/data/methods';
import packages from '@/data/packages.json';
import { SOURCE_IDS, SOURCES } from '@/data/sources';
import { en } from '@/i18n/en';
import { fr } from '@/i18n/fr';
import { ENTRIES } from '@/knowledge/atlas';
import { FORMULAS, formula, symbol, symbolsOf, type FormulaId, type SymbolId } from '@/knowledge/formulas';
import { isModelId, MODEL_IDS, MODELS } from '@/knowledge/models';
import { NATURES, natureName, writeReport } from '@/knowledge/report';
import { reliesOn, statements, usesOf } from '@/knowledge/trace';
import { CLAIMS } from '@/modules/singularity/content';
import { en as moduleEn } from '@/modules/singularity/content/en';
import { fr as moduleFr } from '@/modules/singularity/content/fr';
import { exactDeflection } from '@/modules/singularity/physics/geodesic';
import { R_ISCO } from '@/modules/singularity/physics/schwarzschild';
import { ISCO_EFFICIENCY } from './newtonianDisk';
import { ROOMS } from '@/stores/library';
import { CIE_1931 } from './cie1931';

/** Every localised text below a value, with its path. */
function texts(value: unknown, path = ''): [string, { fr: string; en: string }][] {
  if (Array.isArray(value)) return value.flatMap((v, i) => texts(v, `${path}[${i}]`));
  if (!value || typeof value !== 'object') return [];
  if ('fr' in value && 'en' in value) return [[path, value as { fr: string; en: string }]];
  return Object.entries(value).flatMap(([k, v]) => texts(v, `${path}.${k}`));
}

describe('sources', () => {
  it('keeps the 34 references of v0.2.2 and gives each a complete record', () => {
    expect(SOURCE_IDS.length).toBeGreaterThanOrEqual(34);
    for (const id of SOURCE_IDS) {
      const s = SOURCES[id];
      expect(s.url, id).toMatch(/^https:\/\//);
      if (s.doi) expect(s.doi, id).toMatch(/^10\.\d{4,}\/\S+$/);
      if (s.arxiv) expect(s.arxiv, id).toMatch(/^(\d{4}\.\d{4,5}|[a-z-]+\/\d{7})$/);
      if (s.date) expect(s.date.startsWith(String(s.year)), id).toBe(true);
      expect(s.check.found.length, `${id} says nothing of what was checked`).toBeGreaterThan(0);
    }
    expect(new Set(SOURCE_IDS.map((id) => SOURCES[id].url)).size).toBe(SOURCE_IDS.length);
  });

  it('never presents an unopened document as read', () => {
    for (const id of SOURCE_IDS) {
      const { check, access } = SOURCES[id];
      const opened = check.status === 'verified' || check.status === 'partial';
      const consulted = opened || check.status === 'excerpts';
      expect(check.on !== null, id).toBe(consulted);
      expect(access, id).toBe(opened ? 'opened' : consulted ? 'excerpt' : 'unconsulted');
      // An indirect source names who cites it, and those were opened. Nobody else has such a list.
      expect((check.through?.length ?? 0) > 0, id).toBe(check.status === 'indirect');
      for (const by of check.through ?? []) expect(SOURCES[by as (typeof SOURCE_IDS)[number]].access, `${id} through ${by}`).toBe('opened');
      // The words of the sheet cannot say the contrary of its status, in either language.
      const words = [check.read, ...check.limits];
      const unread = words.some((t) => /(article|livre|document)[^.]* n’a (pas|jamais) été (ouvert|lu|consulté)|Rien de ce document|jamais ouvert/i.test(t.fr));
      expect(words.some((t) => /(paper|book|document)[^.]* was (not|never) (opened|read|consulted)|Nothing of this document|never opened/i.test(t.en)), id).toBe(unread);
      if (unread) expect(consulted, `${id} says it was not read`).toBe(false);
      if (!consulted) expect(unread, `${id} does not say that it was not read`).toBe(true);
      if (check.on) expect(new Date(check.on).getTime(), id).toBeLessThanOrEqual(Date.now());
      if (check.status === 'partial') expect(check.limits.length, `${id}: a partial check says what is missing`).toBeGreaterThan(0);
    }
  });

  it('has the status that the scientific documents give it', () => {
    // The review of phase B found three sources « by extracts » here and « not consulted » in PHYSICS.md.
    const physics = readFileSync('docs/singularity-ii/PHYSICS.md', 'utf8');
    const rows = physics.slice(physics.indexOf('## 8. Sources')).split('\n').filter((l) => l.startsWith('| ')).map((l) => l.split(' | '));
    const expected: Record<string, readonly string[]> = { Vérifiée: ['verified'], Partielle: ['partial'], Extraits: ['excerpts'], 'Non consultée': ['indirect', 'unread'] };
    const seen = new Set<string>();
    for (const [reference = '', word = ''] of rows) for (const id of SOURCE_IDS) {
      const s = SOURCES[id];
      const volume = /\d+, \d+/.exec(s.venue)?.[0];
      const keys = [s.doi, s.arxiv, volume, id === 'novikovThorne1973' ? 'Novikov' : undefined];
      if (!keys.some((k) => k !== undefined && reference.includes(k))) continue;
      seen.add(id);
      const key = Object.keys(expected).find((k) => word.includes(k)) ?? word;
      expect(expected[key], `${id} is « ${word} » in PHYSICS.md`).toContain(s.check.status);
    }
    for (const id of ['kerr1963', 'carter1968', 'novikovThorne1973', 'bardeen1972', 'pageThorne1974', 'thorne1974', 'cunningham1975', 'visser2007']) expect(seen, id).toContain(id);
  });

  it('is used, or says that it is not', () => {
    // A licence is that of the document; what AETHER does with it is told elsewhere.
    for (const id of SOURCE_IDS) {
      const s = SOURCES[id];
      if (s.arxiv) expect(s.license, `${id}: licence stated by arXiv`).toBeDefined();
      if (s.license) expect(`${s.license.name.fr} ${s.license.name.en}`, id).not.toMatch(/cit|livr|redistrib|shipped/i);
    }
    const unused = SOURCE_IDS.filter((id) => usesOf(id, CLAIMS).length === 0);
    expect(unused).toEqual([]);
  });
});

describe('traceability', () => {
  const all = statements(CLAIMS);

  it('gives every statement a source or a documented basis', () => {
    expect(all.length).toBeGreaterThan(170);
    for (const { place, sources, basis } of all) expect(sources.length + basis.length, JSON.stringify(place)).toBeGreaterThan(0);
  });

  it('only leads to things that exist', () => {
    for (const { sources, basis, place } of all) {
      for (const s of sources) expect(SOURCES[s], `${s} in ${JSON.stringify(place)}`).toBeDefined();
      for (const b of basis) {
        if (typeof b !== 'string') continue;
        const [kind, id = ''] = b.split(':');
        expect(kind === 'model' ? isModelId(id) : Object.hasOwn(FORMULAS, id), b).toBe(true);
      }
    }
  });

  it('goes both ways: what cites a source is found from that source', () => {
    for (const { place, sources, basis } of all) {
      const key = JSON.stringify(place);
      for (const s of sources) expect(usesOf(s, CLAIMS).some((p) => JSON.stringify(p) === key)).toBe(true);
      for (const b of basis) if (typeof b === 'string' && b.startsWith('model:')) expect(reliesOn(b.slice(6) as (typeof MODEL_IDS)[number], CLAIMS).some((p) => JSON.stringify(p) === key)).toBe(true);
    }
  });

  it('never lets an observation rest on a computation alone', () => {
    for (const { place, sources } of all) if ('evidence' in place && place.evidence === 'observed') expect(sources.length, JSON.stringify(place)).toBeGreaterThan(0);
  });

  it('does not ask the 1916 paper about horizons', () => {
    const uses = usesOf('schwarzschild1916', CLAIMS).filter((p) => p.kind === 'entry').map((p) => `${p.id}: ${p.text.en}`);
    expect(uses.filter((u) => /horizon/i.test(u) && !/metric|solution/i.test(u))).toEqual([]);
  });
});

describe('both languages', () => {
  it.each([['sources', SOURCES], ['models', MODELS], ['corrections', CORRECTIONS], ['assets', ASSETS], ['methods', METHODS], ['claims', CLAIMS]] as const)('%s say the same in French and in English', (_, registry) => {
    for (const [path, t] of texts(registry)) {
      expect(t.fr.trim().length, path).toBeGreaterThan(0);
      expect(t.en.trim().length, path).toBeGreaterThan(0);
      // Same figures on both sides, whatever the decimal mark and the separators.
      const figures = (s: string, thousands: RegExp): string[] =>
        (s.replace(/d’ordre 4/g, '').replaceAll('{,}', ',').replace(thousands, '$1').replace(/(\d),(\d)/g, '$1.$2').match(/\d+(\.\d+)?/g) ?? []).toSorted();
      expect(figures(t.fr, /(\d)[\u00a0\u202f ](?=\d{3}(?!\d))/g), `${path}\n${t.fr}\n${t.en}`).toEqual(figures(t.en, /(\d),(?=\d{3}(?!\d))/g));
    }
  });

  it('gives module statements the same id, status, sources and basis', () => {
    const list = ({ model }: typeof moduleFr) => [...model.simple, ...Object.values(model.notes).flatMap((n) => n.items), ...model.method.items].map(({ id, evidence, sources, basis }) => ({ id, evidence, sources, basis }));
    expect(list(moduleEn)).toEqual(list(moduleFr));
    expect(new Set(list(moduleFr).map((s) => s.id)).size).toBe(list(moduleFr).length);
  });

  it('has every label of Open Knowledge in both', () => {
    const shape = (o: object): unknown => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v && typeof v === 'object' ? shape(v as object) : typeof v]));
    expect(shape(en.library)).toEqual(shape(fr.library));
    expect(shape(en.settings.reset)).toEqual(shape(fr.settings.reset));
  });
});

describe('models', () => {
  it.each(MODEL_IDS)('%s is documented and its tests exist', (id) => {
    const m = MODELS[id];
    expect(m.since).toMatch(/^\d+\.\d+\.\d+$/);
    if (m.nature !== 'artistic') {
      expect(m.sources.length).toBeGreaterThan(0);
      expect(m.assumptions.length).toBeGreaterThan(0);
      expect(m.validity.length).toBeGreaterThan(0);
      expect(m.tests.length).toBeGreaterThan(0);
    } else expect(m.artistic.length).toBeGreaterThan(0);
    for (const t of m.tests) expect(readFileSync(t.file, 'utf8'), `${t.file}: ${t.title}`).toContain(t.title);
  });

  it('typesets every equation, in both languages, without changing a sign of it', () => {
    const POWERS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    const LETTERS: Record<string, string> = { alpha: 'α', beta: 'β', eta: 'η', sigma: 'σ', pi: 'π', omega: 'ω', Omega: 'Ω', Sigma: 'Σ', chi: 'χ', theta: 'θ', Theta: 'Θ', tau: 'τ', psi: 'ψ', lambda: 'λ', Delta: 'Δ', sin: 'sin', cos: 'cos', times: '×', to: '→', propto: '∝', approx: '≈', dots: '…', sqrt: '√', cdot: '' };
    // What is left once the grouping is set aside, fractions being written with a bar or a slash.
    const signs = (s: string): string => s.replace(/[()[\]{}/·_^\s\u00a0\u202f]/g, '');
    const ofText = (s: string): string => signs(s.replace(/, (entre|from) x_in (et|to) x$/, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (d) => String(POWERS.indexOf(d))).replaceAll('Ṁ', 'M˙').replaceAll('″', '′′'));
    const ofTex = (s: string): string =>
      signs(
        s.replace(/\\dot\{M\}/g, 'M˙').replaceAll('\\mathcal{R}', '𝓡').replaceAll('\\int_{x_\\mathrm{in}}^{x}', '∫').replace(/\\(?:mathbf|mathrm|text|frac|left|right|biggl|biggr|quad)(?![a-z])/g, '').replaceAll('\\,', ' ').replace(/\\([A-Za-z]+)/g, (_, name: string) => LETTERS[name] ?? `?${name}?`)
          .replaceAll("'", '′').replaceAll('-', '−'),
      );
    let count = 0;
    for (const id of MODEL_IDS) for (const { text, tex } of MODELS[id].equations) for (const lang of ['fr', 'en'] as const) {
      count++;
      expect(ofTex(tex[lang]), text[lang]).toBe(ofText(text[lang]));
      const html = renderToString(`\\displaystyle ${tex[lang]}`, { throwOnError: true, strict: 'error' });
      expect(html).toContain('<math');
      expect(/\d[.,]\d/.exec(text[lang])?.[0].includes(lang === 'fr' ? '.' : ',') ?? false, text[lang]).toBe(false);
    }
    expect(count).toBe(58);
  });

  it('says of the rotating black hole that it is in preparation, and keeps it behind the diagnostic access', () => {
    expect(MODEL_IDS.filter((id) => MODELS[id].prepared)).toEqual(['kerrOrbits', 'kerrObservers', 'kerrLight']);
    const sources = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f) && !f.includes('physics/kerr/'));
    expect(sources.length).toBeGreaterThan(80);
    const text = (f: string): string => readFileSync(`src/${f}`, 'utf8');
    const users = (path: RegExp): string[] => sources.filter((f) => path.test(text(f))).toSorted();
    // Since phase D, the engine that follows light around a rotating hole has two users, and they have one: a module
    // downloaded only when the diagnostic access gives a spin.
    expect(users(/(from|import\() ?'[^']*(physics\/kerr\/|\/kerr\/)/)).toEqual(['modules/singularity/KerrMaterial.ts', 'modules/singularity/rendering/kerrView.ts']);
    expect(users(/rendering\/(kerrView|kerrShader)'/)).toEqual(['modules/singularity/KerrMaterial.ts']);
    expect(users(/KerrMaterial'/)).toEqual(['modules/singularity/BlackHoleScene.tsx']);
    expect(text('modules/singularity/BlackHoleScene.tsx')).toMatch(/import type \{ KerrMaterial \}[\s\S]*if \(rotating\) void import\('\.\/KerrMaterial'\)/);
    // That spin can only be given from the console, on a page opened with #debug. No control offers it.
    expect(users(/showKerr|useDiagnostic/)).toEqual(['main.tsx', 'modules/singularity/Annotations.tsx', 'modules/singularity/BlackHoleScene.tsx', 'modules/singularity/diagnostic.ts']);
    expect(users(/showKerr/)).toEqual(['main.tsx', 'modules/singularity/diagnostic.ts']);
    expect(text('main.tsx')).toMatch(/if \(import\.meta\.env\.DEV \|\| window\.location\.hash === '#debug'\) \{[\s\S]*showKerr/);
    // The disk on screen uses the circular orbits, from these places only, and always without rotation.
    expect(users(/from '[^']*kerrOrbits'/)).toEqual(['core/physics/accretion/disk.ts', 'core/physics/accretion/pageThorne.ts', 'knowledge/formulas.ts', 'modules/singularity/KerrMaterial.ts', 'modules/singularity/rendering/diskTable.ts']);
    expect(users(/from '[^']*physics\/accretion\//)).toEqual(['knowledge/formulas.ts', 'modules/singularity/derived.ts', 'modules/singularity/rendering/diskTable.ts']);
    expect(users(/from '[^']*(rendering|\.)\/diskTable'/)).toEqual(['modules/singularity/BlackHoleMaterial.ts', 'modules/singularity/KerrMaterial.ts', 'modules/singularity/rendering/brightness.ts']);
    for (const f of sources) for (const [, value] of text(f).matchAll(/\bspin\(([^)]*)\)/g)) if (!/physics\/units\.ts$|KerrMaterial\.ts$|singularity\/diagnostic\.ts$/.test(f)) expect(value, f).toBe('0');
  });

  it('describes sound as it behaves: from the entrance, announced, and refusable', () => {
    const text = MODELS.ambience.artistic.map((x) => `${x.fr} ${x.en}`).join(' ');
    expect(text).not.toMatch(/par défaut|by default/i);
    expect(text).toContain('entrer en silence');
    expect(text).toContain('enter in silence');
  });

  it('tells a theory from a hypothesis, an approximation and a measurement', () => {
    expect(Object.fromEntries(MODEL_IDS.map((id) => [id, MODELS[id].nature]))).toEqual({
      lightPaths: 'theory', thinDisk: 'theory', shifts: 'theory', clocks: 'theory',
      farField: 'approximation', diskLayer: 'approximation', colours: 'approximation', guides: 'approximation', figures: 'approximation',
      stars: 'observation', milkyWay: 'artistic', ambience: 'artistic',
      kerrOrbits: 'theory', kerrObservers: 'theory', kerrLight: 'theory',
    });
    // The outcome of a published model since version 0.3.0. The Newtonian formula before it was 23 % off.
    expect(FORMULAS.diskTemperature.evidence).toBe('calculated');
  });

  it('states how far first-order bending is from the exact one', () => {
    let [near, far] = [5, 20];
    for (let i = 0; i < 60; i++) {
      const r = (near + far) / 2;
      if (exactDeflection(r).b < 10) near = r;
      else far = r;
    }
    expect(exactDeflection(near).deflection).toBeCloseTo(0.236, 3);
    expect(0.2 / exactDeflection(near).deflection).toBeCloseTo(0.847, 3);
    const { b, deflection } = exactDeflection(99.5);
    expect(1 - 2 / b / deflection).toBeCloseTo(0.015, 3);
  });

  it('documents the energy budget of the Newtonian disk', () => {
    // Power of both faces, integrated: flux 3GMṀ/(8πr³) (1 − √(r_in/r)), in units of Ṁc² and r_s.
    let power = 0;
    const steps = 400_000;
    for (let i = 0; i < steps; i++) {
      const u = (i + 0.5) / steps; // u = r_in / r
      power += ((3 / (4 * R_ISCO)) * (1 - Math.sqrt(u))) / steps;
    }
    expect(power).toBeCloseTo(1 / (4 * R_ISCO), 4);
    expect(power / ISCO_EFFICIENCY).toBeCloseTo(1.457, 2);
    expect((power / ISCO_EFFICIENCY) ** 0.25).toBeCloseTo(1.1, 2);
  });

  it('says how far the Newtonian disk is from the relativistic one', () => {
    // Page and Thorne without rotation, as given by Luminet 1979 (eq. 15), r in units of GM/c².
    const [a, b] = [Math.sqrt(3), Math.sqrt(6)];
    const relativistic = (r: number): number => (Math.sqrt(r) - b + (a / 2) * Math.log(((Math.sqrt(r) + a) * (b - a)) / ((Math.sqrt(r) - a) * (b + a)))) / ((r - 3) * r ** 2.5);
    const newtonian = (r: number): number => (1 - Math.sqrt(6 / r)) / r ** 3;
    const radii = Array.from({ length: 6000 }, (_, i) => 6.01 + i * 0.002);
    const top = (f: (r: number) => number): number => radii.reduce((best, r) => (f(r) > f(best) ? r : best), 7);
    // The values printed in the paper.
    expect(top(relativistic)).toBeCloseTo(9.55, 1);
    expect(relativistic(top(relativistic)) * 1e4).toBeCloseTo(1.146, 3);
    expect(top(relativistic) / 2).toBeCloseTo(4.8, 1);
    expect(top(newtonian) / 2).toBeCloseTo(4.1, 1);
    expect((newtonian(top(newtonian)) / relativistic(top(relativistic))) ** 0.25).toBeCloseTo(1.23, 2);

    // Same law from its definition, Page and Thorne 1974, eq. 12, integrated step by step.
    const E = (r: number): number => (1 - 2 / r) / Math.sqrt(1 - 3 / r);
    const L = (r: number): number => Math.sqrt(r / (1 - 3 / r));
    const omega = (r: number): number => r ** -1.5;
    for (const r of [7, 9.55, 30]) {
      let sum = 0;
      const steps = 20_000;
      for (let i = 0; i < steps; i++) {
        const [x0, x1] = [6 + ((r - 6) * i) / steps, 6 + ((r - 6) * (i + 1)) / steps];
        const x = (x0 + x1) / 2;
        sum += (E(x) - omega(x) * L(x)) * (L(x1) - L(x0));
      }
      expect((r ** -3.5 * sum) / (E(r) - omega(r) * L(r)) ** 2 / relativistic(r)).toBeCloseTo(1, 5);
    }

    // The gap depends on where the disk starts: 8 % at 4 r_s, 1 % at 9 r_s.
    const gap = (edge: number): number => {
      const g = (r: number): number => Math.sqrt(r) - (a / 2) * Math.log((Math.sqrt(r) - a) / (Math.sqrt(r) + a));
      const rel = (r: number): number => (g(r) - g(edge)) / ((r - 3) * r ** 2.5);
      const newt = (r: number): number => (1 - Math.sqrt(edge / r)) / r ** 3;
      const best = (f: (r: number) => number): number => Math.max(...Array.from({ length: 5000 }, (_, i) => f(edge * (1.0005 + i * 0.0004))));
      return (best(newt) / best(rel)) ** 0.25;
    };
    expect(gap(6)).toBeCloseTo(1.23, 2);
    expect(gap(8)).toBeCloseTo(1.08, 2);
    expect(gap(18)).toBeCloseTo(1.01, 2);
    // Other conditions, other figures: same radiated power, then same luminosity asked for with the edge far out.
    expect(gap(6) * (ISCO_EFFICIENCY * 12) ** 0.25).toBeCloseTo(1.12, 2);
    expect(gap(18) * ((1 - E(18)) / ISCO_EFFICIENCY) ** 0.25).toBeCloseTo(0.83, 2);
  });

  it('follows the CIE 1931 table', () => {
    for (const [nm, ...table] of CIE_1931) cieXyz(nm).forEach((v, i) => expect(Math.abs(v - (table[i] ?? NaN)), `${nm} nm`).toBeLessThan(0.024));
    const planck = (nm: number, T: number): number => 1 / (nm ** 5 * Math.expm1(1.438776877e7 / (nm * T)));
    for (const T of [3000, 5772, 10_000, 40_000]) {
      const sums = [0, 0, 0];
      for (const [nm, ...v] of CIE_1931) v.forEach((c, i) => (sums[i] = (sums[i] ?? 0) + c * planck(nm, T)));
      const [X = 0, Y = 0, Z = 0] = sums;
      const [x, y] = blackbodyChromaticity(T);
      expect(Math.abs(x - X / (X + Y + Z)), `${T} K`).toBeLessThan(0.005);
      expect(Math.abs(y - Y / (X + Y + Z)), `${T} K`).toBeLessThan(0.005);
    }
  });

  it('counts the stars that were given a solar colour', () => {
    const data = Buffer.from(readFileSync('public/assets/stars.txt', 'utf8'), 'base64');
    let solar = 0;
    for (let i = 0; i < data.length; i += 10) if (data.readInt16LE(i + 8) === 650) solar++;
    expect(data.length / 10).toBe(41_487);
    // Those without an index, and the few whose measured index is exactly 0.650.
    expect(solar).toBeGreaterThanOrEqual(112);
  });
});

describe('dimensions of the formulas', () => {
  /** Exponents of metre, kilogram, second and kelvin of a unit written in TeX. */
  const UNIT: Record<string, readonly number[]> = { m: [1, 0, 0, 0], kg: [0, 1, 0, 0], s: [0, 0, 1, 0], K: [0, 0, 0, 1], J: [2, 1, -2, 0], W: [2, 1, -3, 0] };
  const dims = (unit = ''): number[] => {
    const out = [0, 0, 0, 0];
    for (const [, u = '', p] of unit.matchAll(/([A-Za-z]+)(?:\^\{?(-?\d+)\}?)?/g)) UNIT[u]?.forEach((d, i) => (out[i] = (out[i] ?? 0) + d * Number(p ?? 1)));
    return out;
  };
  /** Values of the symbols in other units of length, mass, time and temperature. */
  const scaled = (id: SymbolId, base: number, scales: readonly number[]): number => dims(symbol(id).unit).reduce((v, d, i) => v * (scales[i] ?? 1) ** d, base);

  /** The right-hand sides, once more, as plain functions of their symbols. */
  const RIGHT: Partial<Record<FormulaId, (v: Record<string, number>) => number>> = {
    schwarzschildRadius: ({ G = 0, M = 0, c = 0 }) => (2 * G * M) / c ** 2,
    photonSphere: ({ Rs = 0 }) => 1.5 * Rs,
    shadowFar: ({ Rs = 0 }) => 1.5 * Math.sqrt(3) * Rs,
    isco: ({ Rs = 0 }) => 3 * Rs,
    period: ({ rin = 0, G = 0, M = 0 }) => 2 * Math.PI * Math.sqrt(rin ** 3 / (G * M)),
    diskTemperature: ({ G = 0, M = 0, Mdot = 0, sigma = 0, rpeak = 0, relativity = 0 }) => (((3 * G * M * Mdot) / (8 * Math.PI * sigma * rpeak ** 3)) * relativity) ** 0.25,
    accretionRate: ({ lambdaEdd = 0, Ledd = 0, eta = 0, c = 0 }) => (lambdaEdd * Ledd) / (eta * c ** 2),
    eddington: ({ G = 0, M = 0, mp = 0, c = 0, sigmaT = 0 }) => (4 * Math.PI * G * M * mp * c) / sigmaT,
    wien: ({ bw = 0, Tmax = 0 }) => bw / Tmax,
    stefan: ({ sigma = 0, Tmax = 0 }) => sigma * Tmax ** 4,
    hawking: ({ h = 0, c = 0, G = 0, M = 0, kB = 0 }) => (h * c ** 3) / (16 * Math.PI ** 2 * G * M * kB),
    tide: ({ G = 0, M = 0, l = 0, Rs = 0 }) => (2 * G * M * l) / Rs ** 3,
    lightTime: ({ r = 0, c = 0 }) => r / c,
  };
  const values = { M: 1.7e31, r: 9e5, rin: 1.6e5, lambda: 0.1 };

  it.each(Object.keys(RIGHT) as FormulaId[])('%s has the same dimensions on both sides', (id) => {
    const target = /<(\w+)>/.exec(formula(id).left)?.[1] as SymbolId;
    const at = (scales: readonly number[]): number =>
      RIGHT[id]?.(Object.fromEntries(symbolsOf(id).map((s) => [s, scaled(s, symbol(s).measure?.(values).si ?? NaN, scales)]))) ?? NaN;
    const scales = [2, 3, 5, 7];
    expect(at(scales) / at([1, 1, 1, 1]) / scaled(target, 1, scales)).toBeCloseTo(1, 9);
    expect(at([1, 1, 1, 1]) / (symbol(target).measure?.(values).si ?? NaN)).toBeCloseTo(1, 9);
  });

  it('leaves none of the dimensional formulas aside', () => {
    const pure = ['shadowNear', 'efficiency', 'orbitalSpeed', 'doppler', 'deflection', 'timeDilation', 'redshift', 'metric', 'geodesic', 'magnitude'];
    expect([...Object.keys(RIGHT), ...pure].toSorted()).toEqual(Object.keys(FORMULAS).toSorted());
  });
});

describe('corrections', () => {
  it('are numbered in order, complete, and never renumbered', () => {
    CORRECTIONS.forEach((c, i) => {
      expect(c.id).toBe(`SC-${String(i + 1).padStart(3, '0')}`);
      expect(c.sources.length, c.id).toBeGreaterThan(0);
      for (const t of c.tests) expect(existsSync(t), t).toBe(true);
    });
    expect(CORRECTIONS.map((c) => c.date)).toEqual(CORRECTIONS.map((c) => c.date).toSorted());
  });

  it('are applied', () => {
    const said = JSON.stringify([ENTRIES, moduleFr, moduleEn]);
    for (const gone of ['aucune vitesse ne suffit', 'no speed is enough', 'maximale réelle', 'Real peak temperature', 'éclat et couleur viennent d’un catalogue']) expect(said).not.toContain(gone);
  });
});

describe('licences', () => {
  const text = readFileSync('THIRD_PARTY_NOTICES', 'utf8');

  it('covers every package that the application declares', () => {
    const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8')) as { dependencies: Record<string, string> };
    const listed = packages.map((p) => p.name);
    for (const name of Object.keys(dependencies)) expect(listed, name).toContain(name);
    for (const p of packages) {
      expect(p.license, p.name).toMatch(/^(MIT|ISC|OFL-1\.1|Apache-2\.0|BSD-[23]-Clause|0BSD)$/);
      expect(text, p.name).toContain(`${p.name} ${p.version}`);
    }
    expect(text).not.toContain('No licence file in the package.');
  });

  it('carries the texts that must travel with the works', () => {
    for (const words of ['CC BY-SA 4.0', 'Changes made:', 'Poppins', 'SIL OPEN FONT LICENSE Version 1.1', 'Khan Academy', 'Permission is hereby granted, free of charge']) expect(text).toContain(words);
  });

  it('credits every typeface in the application', () => {
    for (const copy of [fr, en]) for (const name of ['Poppins', 'Manrope', 'KaTeX', 'HYG', 'CC BY-SA 4.0']) expect(copy.settings.creditsText).toContain(name);
  });

  it('lists every file that is not code', () => {
    expect(readdirSync('public/assets')).toEqual(['stars.txt']);
    expect(readdirSync('src/assets/destinations')).toHaveLength(8);
  });
});

describe('Open Knowledge', () => {
  it('has six rooms, none of them empty', () => {
    expect(ROOMS).toHaveLength(6);
    for (const room of ROOMS) expect(itemsIn(room).length, room).toBeGreaterThan(0);
    expect(itemsIn('references')).toHaveLength(SOURCE_IDS.length);
  });

  it('finds by author, year, subject, identifier, in both languages', () => {
    const first = (q: string, lang: 'fr' | 'en' = 'fr') => find(q, lang)[0]?.view.id;
    expect(first('Synge')).toBe('synge1966');
    expect(first('luminet 1979')).toBe('luminet1979');
    expect(first('SC-003')).toBe('SC-003');
    expect(first('Poppins')).toBe('poppins');
    expect(find('disque mince', 'fr').map((i) => i.view.id)).toContain('thinDisk');
    expect(find('thin disk', 'en').map((i) => i.view.id)).toContain('thinDisk');
    expect(find('10.1093/mnras/131.3.463', 'fr').map((i) => i.view.id)).toEqual(['synge1966']);
    expect(() => find('.*(', 'fr')).not.toThrow();
    expect(find('zzzz', 'fr')).toEqual([]);
    expect(new Set(ITEMS.map((i) => `${i.view.kind} ${i.view.id}`)).size).toBe(ITEMS.length);
  });

  it('writes a report that says what it is, and claims no sending', () => {
    for (const language of ['fr', 'en'] as const) {
      const text = writeReport({ module: 'SINGULARITY', about: 'Ombre', nature: 'science', description: 'x < y & <b>', reference: '', version: VERSION, language });
      for (const part of ['SINGULARITY', 'Ombre', natureName('science', language), 'x < y & <b>', VERSION]) expect(text).toContain(part);
      expect(text).not.toMatch(/envoyé|sent to/i);
    }
    for (const n of NATURES) expect(natureName(n, 'fr')).not.toBe(natureName(n, 'en') === natureName(n, 'fr') ? '' : natureName(n, 'en'));
  });
});

describe('preferences', () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    const localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
    vi.stubGlobal('window', { localStorage });
    vi.stubGlobal('localStorage', localStorage);
    vi.resetModules();
  });

  it('go back to their defaults, and only what AETHER stored is erased', async () => {
    store.set('another-app', 'kept');
    const { useSettings } = await import('@/stores/settings');
    const { useGuide } = await import('@/stores/guide');
    const { resetPreferences, STORAGE_KEYS } = await import('@/stores/preferences');
    const before = useSettings.getState();
    useSettings.getState().set({ level: 'expert', language: before.language === 'fr' ? 'en' : 'fr', quality: 'ultra', material: 'glass', rest: 'never', volume: 0, travel: false, values: true, motion: 'reduced' });
    useGuide.setState({ tutorial: 'done', seen: ['atlas'], tipsOn: false });
    expect([...store.keys()].toSorted()).toEqual(['another-app', ...STORAGE_KEYS].toSorted());
    resetPreferences();
    expect(useSettings.getState()).toMatchObject({ level: 'discovery', language: before.language, quality: 'auto', material: 'light', rest: '12', volume: 0.6, travel: true, values: null, motion: 'system' });
    expect(useGuide.getState()).toMatchObject({ tutorial: 'new', seen: [], tipsOn: true, step: null });
    expect([...store.entries()]).toEqual([['another-app', 'kept']]);
  });

  it('survives damaged or hostile entries', async () => {
    store.set('aether.settings', JSON.stringify({ state: { language: 'xx', level: 42, quality: '__proto__', motion: null, volume: '9', material: '<b>', rest: -1, travel: 'no', values: {}, set: 'x', extra: 1 }, version: 1 }));
    store.set('aether.guide', JSON.stringify({ state: { tutorial: [], seen: ['atlas', 'x'], tipsOn: 'yes', next: 1 }, version: 1 }));
    const { useSettings } = await import('@/stores/settings');
    const { useGuide } = await import('@/stores/guide');
    expect(useSettings.getState()).toMatchObject({ level: 'discovery', quality: 'auto', motion: 'system', volume: 0.6, material: 'light', rest: '12', travel: true, values: null });
    expect(['fr', 'en']).toContain(useSettings.getState().language);
    expect(typeof useSettings.getState().set).toBe('function');
    expect(useSettings.getState()).not.toHaveProperty('extra');
    expect(useGuide.getState()).toMatchObject({ tutorial: 'new', seen: ['atlas'], tipsOn: true });
    expect(typeof useGuide.getState().next).toBe('function');
  });

  it('writes nowhere else', () => {
    const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f));
    const code = files.map((f) => [f, readFileSync(`src/${f}`, 'utf8')] as const);
    expect(code.filter(([, s]) => /document\.cookie|sessionStorage|indexedDB|sendBeacon|XMLHttpRequest|WebSocket|serviceWorker/.test(s)).map(([f]) => f)).toEqual([]);
    expect(code.filter(([, s]) => /\bfetch\(/.test(s)).map(([f]) => f).toSorted()).toEqual(['core/audio/SignPlayer.ts', 'data/stars.ts']);
    // KaTeX only, on templates of the application: nothing typed by a visitor gets there.
    expect(code.filter(([, s]) => /dangerouslySetInnerHTML|innerHTML|\beval\(|new Function/.test(s)).map(([f]) => f)).toEqual(['components/knowledge/Tex.tsx']);
  });
});
