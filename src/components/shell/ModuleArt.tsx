import type { ReactNode } from 'react';
import type { ModuleId } from '@/core/modules/registry';
import css from './explore.module.css';

const LINE = 'rgb(237 239 244 / 0.34)';
const FAINT = 'rgb(237 239 244 / 0.14)';
const STAR = '#edeff4';
const SKY = '#b8d5f5';
const EMBER = '#ebc59f';

/** Repeatable scatter of small stars: the same picture every time. */
const stars = (seed: number, count: number): ReactNode =>
  Array.from({ length: count }, (_, i) => {
    const r = (k: number): number => Math.abs(Math.sin((i + 1) * k + seed) * 43758.5453) % 1;
    return <circle key={i} cx={r(12.9) * 320} cy={r(78.2) * 150} r={0.4 + r(37.7) ** 3 * 1.3} fill={STAR} opacity={0.2 + r(4.1) * 0.55} />;
  });

/**
 * Drawings of the destinations that do not exist yet. Plain geometry on purpose: nobody should take
 * them for pictures of a module. Drawn here, no outside resource.
 */
const ART: Partial<Record<ModuleId, ReactNode>> = {
  explore: (
    <>
      {stars(1, 60)}
      <path d="M-10 128C70 120 118 96 160 70S258 22 330 20" fill="none" stroke={LINE} strokeDasharray="1 6" strokeLinecap="round" strokeWidth="1.6" />
      <circle cx="160" cy="70" r="3.2" fill={EMBER} />
      <circle cx="244" cy="31" r="2.2" fill={SKY} />
      <circle cx="66" cy="115" r="1.8" fill={STAR} />
    </>
  ),
  exopia: (
    <>
      {stars(7, 26)}
      <defs>
        <radialGradient id="exopia" cx="0.2" cy="0.22" r="0.9">
          <stop offset="0" stopColor={SKY} stopOpacity="0.95" />
          <stop offset="0.42" stopColor="#5f7894" stopOpacity="0.7" />
          <stop offset="0.8" stopColor="#0d1118" />
        </radialGradient>
      </defs>
      <ellipse cx="206" cy="92" rx="150" ry="30" fill="none" stroke={FAINT} transform="rotate(-14 206 92)" />
      <circle cx="206" cy="92" r="52" fill="url(#exopia)" />
      <circle cx="84" cy="58" r="4" fill={EMBER} />
    </>
  ),
  chronos: (
    <>
      <defs>
        <linearGradient id="chronos" x1="0" x2="1">
          <stop offset="0" stopColor={EMBER} stopOpacity="0.7" />
          <stop offset="0.3" stopColor={SKY} stopOpacity="0.2" />
          <stop offset="1" stopColor={SKY} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M34 75C60 40 120 24 330 14V136C120 126 60 110 34 75Z" fill="url(#chronos)" />
      {[70, 116, 168, 226, 290].map((x, i) => (
        <ellipse key={x} cx={x} cy="75" rx={5 + i * 2.4} ry={26 + i * 8.4} fill="none" stroke={i < 2 ? LINE : FAINT} />
      ))}
      <circle cx="34" cy="75" r="3.4" fill={EMBER} />
    </>
  ),
  echo: (
    <>
      {stars(3, 18)}
      {[16, 36, 60, 88, 120, 156, 196].map((r, i) => (
        <circle key={r} cx="86" cy="80" r={r} fill="none" stroke={SKY} strokeOpacity={0.62 - i * 0.082} strokeWidth="1.2" />
      ))}
      <circle cx="86" cy="80" r="4" fill={STAR} />
      <circle cx="238" cy="58" r="2.6" fill={EMBER} />
    </>
  ),
  infinitum: (
    <>
      {[128, 78, 47.5, 28.9, 17.6, 10.7, 6.5].map((r, i) => (
        <circle key={r} cx={42 + r} cy="75" r={r} fill={`rgb(184 213 245 / ${0.025 + i * 0.022})`} stroke={i > 4 ? LINE : FAINT} />
      ))}
      <path d="M0 75H320" stroke={FAINT} />
      <circle cx="42" cy="75" r="2.8" fill={EMBER} />
    </>
  ),
  laboratory: (
    <>
      <path
        d={Array.from({ length: 241 }, (_, i) => {
          const t = (i / 240) * 2 * Math.PI;
          return `${i ? 'L' : 'M'}${(160 + 112 * Math.sin(3 * t + 0.6)).toFixed(1)} ${(75 + 52 * Math.sin(4 * t)).toFixed(1)}`;
        }).join('')}
        fill="none"
        stroke={LINE}
        strokeWidth="1.2"
      />
      <circle cx="223.2" cy="75" r="3.2" fill={EMBER} />
    </>
  ),
};

export function ModuleArt({ id }: { id: ModuleId }) {
  return (
    <svg className={css.art} viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {ART[id]}
    </svg>
  );
}
