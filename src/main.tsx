import '@fontsource-variable/hanken-grotesk/wght.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@/styles/global.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/App';

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root');
createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (import.meta.env.DEV || window.location.hash === '#debug') {
  // Console access to the camera and to the parameters; also used by the end-to-end tests.
  void Promise.all([
    import('@/core/camera/OrbitRig'),
    import('@/core/camera/view'),
    import('@/modules/singularity/store'),
    import('@/scenes/skyOrientation'),
  ]).then(([{ rig }, { view }, { useSingularity }, { SKY_ROTATION }]) =>
    Object.assign(window, { aether: { rig, view, useSingularity, skyRotation: SKY_ROTATION.elements } }),
  );
}
