import type { ModuleBundle } from '@/core/modules/registry';
import { Annotations } from './Annotations';
import { BlackHoleScene } from './BlackHoleScene';
import { DockControls } from './DockControls';
import { live, locate } from './live';
import { Panel } from './Panel';
import { useSingularity } from './store';
import { Telemetry } from './Telemetry';
import { CAMERA } from './viewpoints';

const bundle: ModuleBundle = {
  camera: CAMERA,
  unit: 'r_s',
  marks: [3, 10, 30, 100],
  Scene: BlackHoleScene,
  Panel,
  Telemetry,
  Annotations,
  DockControls,
  live,
  locate,
  hotkeys: {
    ' ': () => useSingularity.setState((s) => ({ paused: !s.paused })),
    l: () => useSingularity.setState((s) => ({ labels: !s.labels })),
  },
};

export default bundle;
