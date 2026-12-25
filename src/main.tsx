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
  // Console access to the camera and to the parameters; also used by the end-to-end tests and by
  // the script that takes the pictures of the catalogue.
  void Promise.all([
    import('@/core/camera/OrbitRig'),
    import('@/core/camera/view'),
    import('@/modules/singularity/store'),
    import('@/scenes/skyOrientation'),
    import('@/modules/singularity/vistas'),
    import('@/modules/singularity/engine'),
    import('@/stores/settings'),
  ]).then(([{ rig }, { view }, { useSingularity }, { SKY_ROTATION }, { VISTAS }, { showKerr, chooseEngine }, { useSettings }]) =>
    Object.assign(window, {
      aether: { rig, view, useSingularity, useSettings, skyRotation: SKY_ROTATION.elements, vistas: VISTAS.map((v) => v.orbit), kerr: showKerr, engine: chooseEngine },
    }),
  );
}
