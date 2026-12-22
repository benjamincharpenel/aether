import { motion } from 'framer-motion';

const LETTERS = [
  { x: 0, paths: ['M0 40 17 1.5 34 40'] },
  { x: 62, paths: ['M0 1H27', 'M0 20H27', 'M0 39H27'] },
  { x: 115, paths: ['M0 1H34', 'M17 1V40'] },
  { x: 177, paths: ['M1 0V40', 'M29 0V40', 'M1 20H29'] },
  { x: 236, paths: ['M0 1H27', 'M0 20H27', 'M0 39H27'] },
  { x: 291, paths: ['M1 40V1H18.5a10 10 0 0 1 0 20H1', 'M16.5 21 29 40'] },
] as const;

interface WordmarkProps {
  className?: string | undefined;
  /** Draws the strokes one after the other. */
  animate?: boolean;
  weight?: number;
}

/** AETHER logotype, drawn as strokes. The E is three separate lines, like a spectrum. */
export function Wordmark({ className, animate = false, weight = 2 }: WordmarkProps) {
  return (
    <svg className={className} viewBox="0 0 321 41" fill="none" stroke="currentColor" strokeWidth={weight} role="img" aria-label="AETHER">
      {LETTERS.map((letter, i) => (
        <g key={letter.x} transform={`translate(${letter.x} 0)`}>
          {letter.paths.map((d, j) =>
            animate ? (
              <motion.path
                key={d}
                d={d}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  pathLength: { delay: 0.9 + i * 0.16 + j * 0.12, duration: 1.5, ease: [0.2, 0.7, 0.2, 1] },
                  opacity: { delay: 0.9 + i * 0.16 + j * 0.12, duration: 0.3 },
                }}
              />
            ) : (
              <path key={d} d={d} />
            ),
          )}
        </g>
      ))}
    </svg>
  );
}
