import type { ReactNode } from 'react';
import css from './ui.module.css';

/**
 * Marks understood in the texts:
 *   r_s, k_B, b_c      a symbol and its subscript
 *   M☉, L☉, M⊕         an astronomical symbol, whose sign is a subscript
 *   M^(−1/4), x^t      a power
 *   [[entry|words]]    a link to an entry of the Atlas
 */
const MARKS = /\[\[(\w+)\|([^\]]+)\]\]|([A-Za-zλησμβκ])_([A-Za-zλμνφ]+)|\^(?:\(([^)]+)\)|(\w))|([☉⊕])/g;

/** Text of a string without its marks, for screen readers and attributes. */
export const plain = (text: string): string => text.replace(MARKS, (_, __, words?: string, letter?: string, sub?: string, power?: string, digit?: string, star?: string) =>
  words ?? star ?? (letter ? `${letter}${sub ?? ''}` : `^${power ?? digit ?? ''}`));

interface RichProps {
  text: string;
  /** Draws a link to an entry; without it only the words are shown. */
  link?: ((entry: string, words: string) => ReactNode) | undefined;
}

/** Plain text in which symbols are typeset and terms may be linked. */
export function Rich({ text, link }: RichProps) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(MARKS)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [whole, entry, words, letter, sub, power, digit, star] = m;
    if (entry && words) out.push(<span key={m.index}>{link ? link(entry, words) : words}</span>);
    else if (letter && sub) {
      out.push(
        <span key={m.index} className={css.rs}>
          {letter}
          <sub>{sub}</sub>
        </span>,
      );
    } else if (star) out.push(<span key={m.index} className={css.star}>{star}</span>);
    else out.push(<sup key={m.index} className={css.power}>{power ?? digit}</sup>);
    last = m.index + whole.length;
  }
  out.push(text.slice(last));
  return out;
}
