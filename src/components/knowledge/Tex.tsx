import { useEffect, useState, type ReactNode } from 'react';
import css from './knowledge.module.css';

type Typeset = (tex: string, display: boolean) => string;
let engine: Typeset | null = null;

function useTypeset(): Typeset | null {
  const [typeset, setTypeset] = useState<{ run: Typeset } | null>(engine && { run: engine });
  useEffect(() => {
    if (typeset) return;
    let alive = true;
    import('./katex').then(
      (m) => {
        engine = m.typeset;
        if (alive) setTypeset({ run: m.typeset });
      },
      (error: unknown) => console.warn('[aether] formula engine unavailable, plain text is kept', error),
    );
    return () => {
      alive = false;
    };
  }, [typeset]);
  return typeset?.run ?? null;
}

/** An expression typeset by KaTeX, with its MathML for screen readers. `plain` stands in while the engine loads. */
export function Tex({ tex, plain, display = false }: { tex: string; plain: ReactNode; display?: boolean }) {
  const typeset = useTypeset();
  if (!typeset) return <span className={css.plainFormula}>{plain}</span>;
  return <span dangerouslySetInnerHTML={{ __html: typeset(tex, display) }} />;
}
