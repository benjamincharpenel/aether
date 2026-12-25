import type { ModuleBundle } from '@/core/modules/registry';
import { Annotations } from './Annotations';
import { BlackHoleScene } from './BlackHoleScene';
import { CLAIMS } from './content';
import { comparable, endComparison, toggleComparison } from './compare';
import { DockControls } from './DockControls';
import { leaveExperience, useExperience } from './experience';
import { live, locate } from './live';
import { PICTURES } from './pictures';
import { SOUNDSCAPE } from './soundscape';
import { VISTAS } from './vistas';
import { Panel } from './Panel';
import { comparing, useSingularity } from './store';
import { Telemetry } from './Telemetry';
import { CAMERA } from './viewpoints';

const bundle: ModuleBundle = {
  camera: CAMERA,
  unit: 'r_s',
  marks: [3, 10, 30, 100],
  vistas: VISTAS,
  pictures: PICTURES,
  soundscape: SOUNDSCAPE,
  Scene: BlackHoleScene,
  Panel,
  Telemetry,
  Annotations,
  DockControls,
  live,
  locate,
  claims: CLAIMS,
  shortcuts: [
    { key: ' ', label: { fr: 'Suspendre le temps', en: 'Pause time' }, run: () => useSingularity.setState((s) => ({ paused: !s.paused })) },
    { key: 'l', label: { fr: 'Repères : nommer ce que l’on voit', en: 'Labels: name what you see' }, run: () => useSingularity.setState((s) => ({ labels: !s.labels })) },
    { key: 'z', label: { fr: 'Comparer avec zéro rotation, puis revenir', en: 'Compare with zero rotation, then come back' }, run: () => (comparing() || comparable()) && toggleComparison() },
  ],
  labels: {
    subscribe: (notify) => useSingularity.subscribe((s, before) => s.labels !== before.labels && notify()),
    get: () => useSingularity.getState().labels,
  },
  experimentTip: {
    fr: 'Coupez la courbure de la lumière, et regardez l’arche disparaître.',
    en: 'Turn off the bending of light, and watch the arch vanish.',
  },
  clearMarks: () => useSingularity.setState({ phenomenon: null }),
  undo: () => {
    if (comparing()) endComparison();
    else if (useExperience.getState().running) leaveExperience();
    else return false;
    return true;
  },
};

export default bundle;
