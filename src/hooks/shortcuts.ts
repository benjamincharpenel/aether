/**
 * The keyboard shortcuts of the application. The key handler runs them and the help lists them from
 * this one table: what is written is what works.
 */
import { rig } from '@/core/camera/OrbitRig';
import type { Shortcut } from '@/core/modules/registry';
import { toggleFullscreen } from '@/hooks/useFullscreen';
import { openOverlay, resetCamera, startTravel, toggleAtlas, toggleContemplation, toggleInterface, toggleSection } from '@/stores/navigation';
import { openLibrary } from '@/stores/library';
import { useSession } from '@/stores/session';

const TURN = 0.09;
const ZOOM = 1.12;

export type ShortcutGroup = 'camera' | 'navigate' | 'scene' | 'comfort';

export interface AppShortcut extends Shortcut {
  group: ShortcutGroup;
  /** How the key is written; its capital letter by default. */
  written?: string;
  /** Fires again while the key is held. */
  repeat?: boolean;
  /** Same action under another key: not listed twice. */
  silent?: boolean;
}

const CAMERA: readonly AppShortcut[] = [
  { group: 'camera', key: 'arrowleft', written: '← →', repeat: true, label: { fr: 'Tourner autour du sujet', en: 'Turn around the subject' }, run: () => rig.rotate(-TURN, 0) },
  { group: 'camera', key: 'arrowright', repeat: true, silent: true, label: { fr: '', en: '' }, run: () => rig.rotate(TURN, 0) },
  { group: 'camera', key: 'arrowup', written: '↑ ↓', repeat: true, label: { fr: 'Passer au-dessus, au-dessous', en: 'Go above, go below' }, run: () => rig.rotate(0, -TURN * 0.7) },
  { group: 'camera', key: 'arrowdown', repeat: true, silent: true, label: { fr: '', en: '' }, run: () => rig.rotate(0, TURN * 0.7) },
  { group: 'camera', key: '+', written: '+ −', repeat: true, label: { fr: 'Se rapprocher, s’éloigner', en: 'Move closer, move away' }, run: () => rig.zoom(1 / ZOOM) },
  { group: 'camera', key: '=', repeat: true, silent: true, label: { fr: '', en: '' }, run: () => rig.zoom(1 / ZOOM) },
  { group: 'camera', key: '-', repeat: true, silent: true, label: { fr: '', en: '' }, run: () => rig.zoom(ZOOM) },
  { group: 'camera', key: 'r', label: { fr: 'Revenir à la vue de départ', en: 'Back to the starting view' }, run: resetCamera },
  { group: 'camera', key: 'o', label: { fr: 'Rotation automatique', en: 'Automatic rotation' }, run: () => rig.setObserving(rig.mode !== 'observe') },
];

const NAVIGATE: readonly AppShortcut[] = [
  { group: 'navigate', key: 'g', label: { fr: 'Explorer : lieux et modules', en: 'Explore: places and modules' }, run: () => openOverlay('modules') },
  { group: 'navigate', key: 'i', label: { fr: 'Comprendre', en: 'Understand' }, run: () => toggleSection('observe') },
  { group: 'navigate', key: 'e', label: { fr: 'Expérimenter', en: 'Experiment' }, run: () => toggleSection('experiment') },
  { group: 'navigate', key: 'c', label: { fr: 'Contempler', en: 'Contemplate' }, run: toggleContemplation },
  { group: 'navigate', key: 'a', label: { fr: 'Atlas', en: 'Atlas' }, run: toggleAtlas },
  { group: 'navigate', key: 'k', label: { fr: 'Open Knowledge : d’où viennent ces connaissances', en: 'Open Knowledge: where this knowledge comes from' }, run: () => openLibrary() },
];

const COMFORT: readonly AppShortcut[] = [
  { group: 'comfort', key: 'f', label: { fr: 'Plein écran', en: 'Full screen' }, run: toggleFullscreen },
  { group: 'comfort', key: 's', label: { fr: 'Son', en: 'Sound' }, run: () => useSession.setState((s) => ({ soundOn: !s.soundOn })) },
  { group: 'comfort', key: 'h', label: { fr: 'Masquer ou retrouver l’interface', en: 'Hide or show the interface' }, run: toggleInterface },
  { group: 'comfort', key: 'n', label: { fr: 'En contemplation, vue suivante', en: 'In contemplation, next view' }, run: () => { if (useSession.getState().contemplating) startTravel(); } },
  { group: 'comfort', key: '?', label: { fr: 'Cette aide', en: 'This help' }, run: () => openOverlay('help') },
];

export const APP_SHORTCUTS: readonly AppShortcut[] = [...CAMERA, ...NAVIGATE, ...COMFORT];

const NAMES: Record<string, { fr: string; en: string }> = { ' ': { fr: 'Espace', en: 'Space' } };
/** The way a key is written in the interface. */
export const keyName = (s: Pick<AppShortcut, 'key' | 'written'>, lang: 'fr' | 'en'): string =>
  s.written ?? NAMES[s.key]?.[lang] ?? s.key.toUpperCase();
/** Key of an application action, for tooltips. */
export const keyFor = (key: string): string => APP_SHORTCUTS.find((s) => s.key === key)?.key.toUpperCase() ?? '';
