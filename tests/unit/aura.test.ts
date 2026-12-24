import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MODULES } from '@/core/modules/registry';
import { en } from '@/i18n/en';
import { fr } from '@/i18n/fr';
import { PICTURES } from '@/modules/singularity/pictures';
import { VISTAS } from '@/modules/singularity/vistas';

const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const [root = '', glass = ''] = tokens.split(":root[data-material='glass'] {");
const styles = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.css') && !f.endsWith('tokens.css'));

type Rgb = [number, number, number];
const luminance = (rgb: Rgb): number => {
  const [r, g, b] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: Rgb, b: Rgb): number => {
  const [x, y] = [luminance(a), luminance(b)].toSorted((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
};
const over = (top: Rgb, alpha: number, below: Rgb): Rgb => top.map((v, i) => v * alpha + (below[i] ?? 0) * (1 - alpha)) as Rgb;
const colour = (name: string): Rgb => {
  const [, hex, alias] = new RegExp(`--${name}: (?:(#[0-9a-f]{6})|var\\(--([a-z-]+)\\))`).exec(root) ?? [];
  if (alias) return colour(alias);
  if (!hex) throw new Error(`no colour --${name}`);
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
};
/** Every colour of a translucent fill, laid over what is behind it. */
const fills = (css: string, name: string, behind: Rgb): Rgb[] => {
  const value = new RegExp(`--${name}: (.+);`).exec(css)?.[1] ?? '';
  const stops = [...value.matchAll(/rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)/g)];
  if (stops.length === 0) throw new Error(`no fill --${name}`);
  return stops.map(([, r, g, b, a]) => over([Number(r), Number(g), Number(b)], Number(a), behind));
};

describe('contrast in front of the brightest part of the disk', () => {
  const WHITE: Rgb = [255, 255, 255];
  const dim = Number(/brightness\(([\d.]+)\)/.exec(glass)?.[1]);
  const BLURRED: Rgb = [255 * dim, 255 * dim, 255 * dim];
  const well = (c: Rgb): Rgb => over([237, 239, 244], 0.045, c);
  const plate = (c: Rgb): Rgb => over([237, 239, 244], 0.12, c);

  it.each([
    ['plain', root, WHITE],
    ['glass', glass, BLURRED],
  ] as const)('panels stay readable, %s', (_, css, behind) => {
    for (const fill of fills(css, 'panel-fill', [...behind])) {
      for (const text of ['text', 'text-soft', 'text-dim', 'accent', 'warm']) expect(contrast(colour(text), well(fill)), text).toBeGreaterThan(4.5);
      expect(contrast(colour('text'), plate(fill))).toBeGreaterThan(4.5);
    }
  });

  it.each([
    ['plain', root, WHITE],
    ['glass', glass, BLURRED],
  ] as const)('floating bars stay readable, %s', (_, css, behind) => {
    for (const fill of fills(css, 'float-fill', [...behind])) {
      expect(contrast(colour('text-over-scene'), fill)).toBeGreaterThan(4.5);
      expect(contrast(colour('text'), plate(fill))).toBeGreaterThan(4.5);
    }
  });

  it('explanations stay readable', () => {
    for (const fill of fills(root, 'popover-fill', WHITE)) {
      for (const text of ['text-soft', 'text-dim', 'accent']) expect(contrast(colour(text), fill), text).toBeGreaterThan(4.5);
    }
  });

  it('Open Knowledge stays readable over a disk that would be white', () => {
    const css = readFileSync('src/components/shell/shell.module.css', 'utf8');
    const [, r, g, b, a] = (/\[data-reading\]\) \{ background: rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)/.exec(css) ?? []).map(Number) as [number, number, number, number, number];
    const ground = over([r, g, b], a, WHITE);
    for (const text of ['text', 'text-soft', 'text-dim', 'accent', 'warm']) for (const under of [ground, well(ground), plate(ground)]) expect(contrast(colour(text), under), text).toBeGreaterThan(4.5);
    // Edge of a field, and the shape that goes with a status.
    for (const line of ['field-line', 'accent', 'warm']) expect(contrast(colour(line), ground), line).toBeGreaterThan(3);
  });

  it('dark text is readable on a light plate', () => {
    expect(contrast(colour('text-inverse'), colour('starlight'))).toBeGreaterThan(7);
    expect(contrast(colour('text-inverse'), colour('celestial'))).toBeGreaterThan(7);
  });
});

describe('design system', () => {
  it('keeps every colour in the tokens', () => {
    for (const file of styles) expect(readFileSync(`src/${file}`, 'utf8').match(/#[0-9a-f]{3,8}\b/gi) ?? [], file).toEqual([]);
  });

  it('uses only tokens that exist', () => {
    const defined = new Set([...tokens.matchAll(/(--[a-z0-9-]+):/g)].map((m) => m[1]));
    for (const file of styles) {
      const css = readFileSync(`src/${file}`, 'utf8');
      // A fallback after a comma means that the value is set by a component.
      const used = [...css.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((m) => m[1]);
      expect(used.filter((name) => !defined.has(name)), file).toEqual([]);
    }
  });

  it('blurs the scene only when asked to', () => {
    expect(root).toContain('--glass: none;');
    for (const file of styles) {
      for (const [, value] of readFileSync(`src/${file}`, 'utf8').matchAll(/backdrop-filter: ([^;]+);/g)) expect(['var(--glass)', 'none']).toContain(value);
    }
  });
});

describe('catalogue of destinations', () => {
  it('has a picture for every viewpoint', () => {
    expect(PICTURES.vistas).toHaveLength(VISTAS.length);
  });

  it('says that the drawings of the journeys to come are not pictures of them', () => {
    expect(MODULES.filter((m) => !m.load)).toHaveLength(6);
    expect(fr.places.comingNote).toMatch(/n’existent pas encore.*pas des images/);
    expect(en.places.comingNote).toMatch(/do not exist yet.*not pictures/);
  });
});

describe('voice of the catalogue', () => {
  it('opens SINGULARITY with the words of the founder, in both languages', () => {
    expect(fr.modules.evoke.singularity?.replace('\u2011', '-')).toBe('Aux frontières de l’espace et du temps, là où la lumière elle-même ne peut plus s’échapper.');
    expect(en.modules.evoke.singularity).toBe('At the frontiers of space and time, where light itself can no longer escape.');
  });
});

describe('type', () => {
  const weight = (name: string): number => Number(new RegExp(`--w-${name}: (\\d+);`).exec(root)?.[1]);

  it('gives titles presence without turning everything bold', () => {
    expect([weight('title'), weight('question'), weight('strong')]).toEqual([500, 500, 500]);
    expect([weight('text'), weight('label'), weight('voice')]).toEqual([400, 400, 400]);
  });

  it('is one family in two weights, served by the application', () => {
    const faces = readFileSync('src/styles/fonts.css', 'utf8');
    expect(root).toMatch(/--sans: 'Poppins'/);
    // No typewriter, no serif, no third family by accident.
    expect(tokens + styles.map((f) => readFileSync(`src/${f}`, 'utf8')).join()).not.toMatch(/monospace|--mono|--serif|(?<!sans-)serif/);
    expect(faces + readFileSync('index.html', 'utf8')).not.toMatch(/https?:|fonts\.g/);
    for (const [, url = ''] of faces.matchAll(/url\('([^']+)'\)/g)) expect(url).toMatch(/^(@fontsource|@\/assets\/fonts).*\.woff2$/);
  });

  it('gives a live value the same room whatever its digits', () => {
    expect(root).toMatch(/--figures: 'AETHER Figures', var\(--sans\);/);
    expect(root).toMatch(/--figure: [^;]*var\(--figures\);/);
  });

  it('keeps small letters as tall as those of the former typeface', () => {
    // Height of an x over the size of the font: 0.548 for Poppins, 0.493 for Hanken Grotesk.
    const size = (name: string): number => Number(new RegExp(`--size-${name}: ([\\d.]+)rem`).exec(root)?.[1]) * 16;
    for (const [name, before] of [['lead', 18], ['body', 17], ['small', 15], ['tiny', 13], ['caption', 12.5]] as const) expect(size(name) * 0.548).toBeGreaterThan(before * 0.493);
    expect(size('caption')).toBeGreaterThanOrEqual(12);
  });

  it('takes its weights from the tokens', () => {
    for (const file of styles.filter((f) => f.endsWith('.module.css'))) {
      const css = readFileSync(`src/${file}`, 'utf8');
      const own = [...css.matchAll(/font(?:-weight)?: (\d{3})\b[^;]*;/g)];
      expect(own.map(([rule]) => rule), file).toEqual([]);
    }
  });
});
