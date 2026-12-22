import { PerformanceMonitor } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import { AUTO_SCALE_RANGE, presetFor } from '@/core/quality';
import { useModules } from '@/stores/modules';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import { CameraDriver } from './CameraDriver';
import { PostProcess } from './PostProcess';
import { SkyBackdrop } from './SkyBackdrop';
import { SkyLoader } from './SkyLoader';

function ActiveScene() {
  const bundle = useModules((s) => s.load.bundle);
  return bundle ? <bundle.Scene /> : <SkyBackdrop />;
}

/** Reports a lost GPU context, and asks for a new canvas once the browser gives one back. */
function ContextGuard({ onRestored }: { onRestored: () => void }) {
  const canvas = useThree((s) => s.gl.domElement);
  useEffect(() => {
    const lost = (e: Event): void => {
      e.preventDefault();
      useStage.getState().set({ contextLost: true });
    };
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', onRestored);
    return () => {
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
    };
  }, [canvas, onRestored]);
  return null;
}

/** In automatic quality, trades render resolution for a steady frame rate. */
function AdaptiveResolution() {
  const auto = useSettings((s) => s.quality === 'auto');
  if (!auto) return null;
  const [min, max] = AUTO_SCALE_RANGE;
  return (
    <PerformanceMonitor
      factor={1}
      step={0.17}
      bounds={() => [50, 58]}
      onChange={({ factor }) => useStage.getState().set({ autoScale: min + (max - min) * factor })}
    />
  );
}

/** The one canvas of the application: it outlives module changes. */
export function Stage() {
  const maxPixelRatio = useSettings((s) => presetFor(s.quality).maxPixelRatio);
  const [generation, setGeneration] = useState(0);
  const [restart] = useState(() => () => {
    useStage.getState().set({ contextLost: false, sky: null });
    setGeneration((g) => g + 1);
  });

  return (
    <Canvas
      key={generation}
      flat
      dpr={Math.min(window.devicePixelRatio, maxPixelRatio)}
      gl={{ antialias: false, alpha: false, stencil: false, depth: false, powerPreference: 'high-performance' }}
      camera={{ fov: 40, near: 0.1, far: 2000 }}
    >
      <ContextGuard onRestored={restart} />
      <SkyLoader />
      <CameraDriver />
      <ActiveScene />
      <AdaptiveResolution />
      <PostProcess />
    </Canvas>
  );
}
