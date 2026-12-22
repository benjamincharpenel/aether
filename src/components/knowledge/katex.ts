/** Loaded on demand: the formula engine and its fonts only download when a formula is shown. */
import 'katex/dist/katex.min.css';
import { renderToString } from 'katex';

export const typeset = (tex: string, display: boolean): string =>
  renderToString(tex, {
    displayMode: display,
    throwOnError: false,
    strict: false,
    // Only the marks that make symbols interactive; all formulas come from the registry.
    trust: ({ command }) => command === '\\htmlData',
  });
