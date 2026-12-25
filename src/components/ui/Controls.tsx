import { motion } from 'framer-motion';
import { useId, type ReactNode } from 'react';
import { sign } from '@/core/audio/signs';
import { plain, Rich } from './Rich';
import css from './ui.module.css';

interface IconButtonProps {
  label: string;
  onClick: () => void;
  children: ReactNode;
  pressed?: boolean;
  /** For a button that opens something next to itself: whether it is open, and its identifier. */
  expanded?: boolean;
  controls?: string | undefined;
  disabled?: boolean;
  /** One word always visible under the icon. */
  caption?: string | undefined;
  /** One word of the caption, for the narrowest phones. */
  brief?: string | undefined;
  /** Key that does the same, shown in the tooltip. */
  shortcut?: string | undefined;
  /** Where the tooltip opens. */
  tip?: 'above' | 'below' | 'below-end';
  /** Name of the part of the interface, for the guided tour. */
  guide?: string;
}

/** The word one sees starts the name one hears: voice control relies on it (WCAG 2.5.3). */
const spoken = (label: string, caption?: string): string =>
  !caption || label.toLowerCase().includes(caption.toLowerCase()) ? label : `${caption}, ${label}`;

/** An icon never stands alone: it has a tooltip, and a caption where there is room for one. */
export function IconButton({ label, onClick, children, pressed, expanded, controls, disabled, caption, brief, shortcut, tip = 'below', guide }: IconButtonProps) {
  return (
    <button
      type="button"
      className={caption ? `${css.iconButton} ${css.captioned}` : css.iconButton}
      aria-label={spoken(label, caption)}
      data-guide={guide}
      aria-pressed={pressed}
      aria-expanded={expanded}
      aria-controls={controls}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
      {caption && <span aria-hidden data-long={brief !== undefined}>{caption}</span>}
      {brief && <span aria-hidden data-brief>{brief}</span>}
      <span className={css.tip} data-side={tip} aria-hidden>
        {label}
        {shortcut && <kbd>{shortcut}</kbd>}
      </span>
    </button>
  );
}

interface SliderProps {
  label: string;
  /** Drawn in place of the label and of the value, to make them explainable. */
  labelNode?: ReactNode;
  valueNode?: ReactNode;
  hint?: string | undefined;
  value: number;
  range: readonly [number, number];
  display: string;
  onChange: (value: number) => void;
  /** Logarithmic scale, for quantities that span several orders of magnitude. */
  log?: boolean;
}

const STEPS = 400;

export function Slider({ label, labelNode, valueNode, hint, value, range: [min, max], display, onChange, log }: SliderProps) {
  const id = useId();
  const t = log ? Math.log(value / min) / Math.log(max / min) : (value - min) / (max - min);
  const position = Math.round(t * STEPS);
  return (
    <div className={css.field}>
      <div className={css.fieldHead}>
        <span className={css.fieldLabel}>{labelNode ?? <label htmlFor={id}>{label}</label>}</span>
        <span className={css.fieldValue}>{valueNode ?? <Rich text={display} />}</span>
      </div>
      <input
        id={id}
        type="range"
        className={css.range}
        min={0}
        max={STEPS}
        step={1}
        value={position}
        aria-label={label}
        aria-valuetext={plain(display)}
        style={{ '--fill': `${(position / STEPS) * 100}%` }}
        onChange={(e) => {
          const k = Number(e.target.value) / STEPS;
          onChange(log ? min * (max / min) ** k : min + (max - min) * k);
        }}
      />
      {hint && (
        <span className={css.hint}>
          <Rich text={hint} />
        </span>
      )}
    </div>
  );
}

interface ToggleProps {
  label: string;
  hint?: string | undefined;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, hint, checked, onChange }: ToggleProps) {
  return (
    <button type="button" role="switch" aria-checked={checked} className={css.switchRow} onClick={() => { sign(checked ? 'off' : 'on'); onChange(!checked); }}>
      <span>
        <span className={css.fieldLabel}>{label}</span>
        {hint && (
          <span className={css.hint}>
            <Rich text={hint} />
          </span>
        )}
      </span>
      <span className={css.switch} aria-hidden />
    </button>
  );
}

/** The plate glides to the chosen word: quick, damped, without any rebound. */
export const PLATE = { type: 'tween', duration: 0.28, ease: [0.22, 0.8, 0.24, 1] } as const;

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  /** Without rule, for the head of a panel. */
  compact?: boolean;
}

export function Segmented<T extends string>({ label, value, options, onChange, compact }: SegmentedProps<T>) {
  const id = useId();
  const index = options.findIndex((o) => o.value === value);
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={compact ? `${css.segments} ${css.compact}` : css.segments}
      onKeyDown={(e) => {
        const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        const next = (index + step + options.length) % options.length;
        const option = options[next];
        if (!option) return;
        onChange(option.value);
        (e.currentTarget.children[next] as HTMLElement | undefined)?.focus();
      }}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          className={css.segment}
          onClick={() => onChange(o.value)}
        >
          {o.value === value && <motion.span layoutId={id} className={css.plate} transition={PLATE} aria-hidden />}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function DataRow({ label, value }: { label: string; value: string }) {
  return (
    <div className={css.row}>
      <dt>
        <Rich text={label} />
      </dt>
      <dd>
        <Rich text={value} />
      </dd>
    </div>
  );
}
