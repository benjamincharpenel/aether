import type { Vista } from '@/core/modules/registry';

const deg = (d: number): number => (d * Math.PI) / 180;

/**
 * Views chosen by eye, in the order the contemplative camera links them: close and low, up and
 * over, far away, then back from below. None crosses the disk, all keep the subject whole.
 */
export const VISTAS: readonly Vista[] = [
  { name: { fr: 'Face au disque', en: 'Facing the disk' }, orbit: { polar: deg(82), distance: 23 } },
  { name: { fr: 'Sous l’arche', en: 'Under the arch' }, orbit: { polar: deg(78), distance: 12 } },
  { name: { fr: 'En surplomb', en: 'From above' }, orbit: { polar: deg(56), distance: 19 } },
  { name: { fr: 'À la verticale', en: 'Straight down' }, orbit: { polar: deg(24), distance: 30 } },
  { name: { fr: 'Le grand large', en: 'Open space' }, orbit: { polar: deg(72), distance: 62 } },
  { name: { fr: 'Au ras du disque', en: 'Edge-on' }, orbit: { polar: deg(87.5), distance: 34 } },
  { name: { fr: 'Par-dessous', en: 'From below' }, orbit: { polar: deg(106), distance: 21 } },
];
