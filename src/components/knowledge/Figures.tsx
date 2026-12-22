import { Rich } from '@/components/ui/Rich';
import { useCopy } from '@/i18n';
import { formatNumber } from '@/i18n/format';
import { compare } from '@/knowledge/compare';
import type { Measure } from '@/knowledge/measure';
import { fitConcentric, fitPair } from '@/knowledge/scale';
import { useSettings } from '@/stores/settings';
import css from './knowledge.module.css';

const WIDTH = 344;
const HEIGHT = 132;
const GAP = 48;

/** A black hole horizon beside the familiar object of closest size, both drawn at one scale. */
export function SizeFigure({ diameter }: { diameter: Measure }) {
  const copy = useCopy().figure;
  const lang = useSettings((s) => s.language);
  const reference = compare(diameter)[0]?.reference;
  if (!reference) return null;
  const { radii, toScale, trueSmallest } = fitPair(diameter.si, reference.si, WIDTH - 24, HEIGHT, GAP);
  const [a, b] = radii;
  const names = [copy.horizon, reference.name[lang]] as const;
  const width = 2 * (a + b) + GAP;
  const x0 = (WIDTH - width) / 2 + a;
  const x1 = x0 + a + GAP + b;
  const y = HEIGHT / 2 + 4;
  const caption = toScale
    ? copy.toScale
    : copy.notToScale.replace('{name}', diameter.si < reference.si ? names[0] : names[1]).replace('{px}', formatNumber(trueSmallest, lang, 1));
  return (
    <figure className={css.figure}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT + 8}`} role="img" aria-label={`${names.join(', ')}. ${caption}`}>
        <circle cx={x0} cy={y} r={a} className={css.hole} />
        <circle cx={x1} cy={y} r={b} className={css.familiar} />
      </svg>
      <div className={css.figureNames} aria-hidden>
        <span>{names[0]}</span>
        <span>{names[1]}</span>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export interface Ring {
  /** In units of r_s. */
  radius: number;
  label: string;
  /** Dashed, as in the scene: a place that the eye cannot see. */
  unseen?: boolean;
  active?: boolean;
}

/** Concentric radii around a black hole, to scale. */
export function RadiiFigure({ rings, caption }: { rings: readonly Ring[]; caption: string }) {
  const size = 156;
  const scale = fitConcentric(rings.map((r) => r.radius), size - 4);
  const sorted = rings.toSorted((a, b) => a.radius - b.radius);
  return (
    <figure className={css.figure}>
      <svg viewBox={`0 0 ${WIDTH} ${size}`} role="img" aria-label={`${sorted.map((r) => `${r.label}, ${r.radius.toFixed(1)}`).join('; ')}. ${caption}`}>
        <g transform={`translate(${size / 2} ${size / 2})`}>
          {sorted.toReversed().map((r) => (
            <circle
              key={r.label}
              r={r.radius * scale}
              className={r.radius === 1 ? `${css.ring} ${css.core}` : css.ring}
              data-active={r.active}
              strokeDasharray={r.unseen ? '3 3' : undefined}
            />
          ))}
          {sorted.map((r, i) => {
            const y = 60 - i * 34;
            const rr = r.radius * scale;
            const x = Math.sqrt(Math.max(0, rr * rr - Math.min(y * y, rr * rr * 0.92)));
            const py = Math.sign(y) * Math.min(Math.abs(y), rr * Math.sqrt(0.92));
            return (
              <g key={r.label} className={css.ringLabel} data-active={r.active}>
                <polyline points={`${x},${py} 88,${y} 94,${y}`} />
                <text x="100" y={y + 4}>
                  {r.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <figcaption>
        <Rich text={caption} />
      </figcaption>
    </figure>
  );
}
