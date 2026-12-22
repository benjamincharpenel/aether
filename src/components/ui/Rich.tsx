import { Fragment } from 'react';
import css from './ui.module.css';

/** Plain text in which "r_s" is typeset as a symbol with its subscript. */
export function Rich({ text }: { text: string }) {
  return text.split('r_s').map((part, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <span className={css.rs}>
          r<sub>s</sub>
        </span>
      )}
      {part}
    </Fragment>
  ));
}
