import { useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PerspectiveCamera } from 'three';
import { bakeNoise } from '@/core/gpu/textures';
import { postSettings } from '@/core/postSettings';
import { AUTO_PRESET, presetFor } from '@/core/quality';
import { useDisposable } from '@/hooks/useDisposable';
import { blackbodyLut } from '@/scenes/blackbodyLut';
import { FullscreenMesh } from '@/scenes/FullscreenMesh';
import { SkyBackdrop } from '@/scenes/SkyBackdrop';
import { SKY_ROTATION } from '@/scenes/skyOrientation';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import { BlackHoleMaterial } from './BlackHoleMaterial';
import { useDiagnostic } from './diagnostic';
import type { KerrMaterial } from './KerrMaterial';
import { useSingularity } from './store';

const BLOOM_GAIN = 0.55;

export function BlackHoleScene() {
  const gl = useThree((s) => s.gl);
  const sky = useStage((s) => s.sky);
  const noise = useDisposable(useCallback(() => bakeNoise(gl), [gl]));
  const hole = useDisposable(
    useMemo(() => {
      if (!sky || !noise) return null;
      const textures = { sky: sky.texture, noise: noise.texture, blackbody: blackbodyLut() };
      return () => new BlackHoleMaterial(textures, SKY_ROTATION);
    }, [sky, noise]),
  );

  // The engine in preparation: downloaded and compiled only when the diagnostic access asks for it.
  const rotating = useDiagnostic((s) => s.spin !== null);
  const [Kerr, setKerr] = useState<typeof KerrMaterial | null>(null);
  useEffect(() => {
    if (rotating) void import('./KerrMaterial').then((m) => setKerr(() => m.KerrMaterial));
  }, [rotating]);
  const kerr = useDisposable(useMemo(() => (rotating && Kerr && hole ? () => new Kerr(hole) : null), [rotating, Kerr, hole]));
  const drawing = useDiagnostic((s) => s.engine === 'drawing');
  useEffect(() => {
    if (!kerr) return;
    let left = false;
    useDiagnostic.setState({ engine: 'preparing' });
    void kerr.prepare(gl).then((accepted) => {
      if (!left) useDiagnostic.setState({ engine: accepted ? 'drawing' : 'refused' });
    });
    return () => {
      left = true;
      useDiagnostic.setState({ engine: 'off' });
    };
  }, [kerr, gl]);

  useFrame(({ camera }, delta) => {
    if (!hole) return;
    const params = useSingularity.getState();
    const dt = Math.min(delta, 0.1);
    hole.update(
      params,
      camera as PerspectiveCamera,
      useStage.getState().resolution[1],
      presetFor(useSettings.getState().quality),
      dt,
      params.paused ? 0 : dt * params.timeRate,
    );
    const { quality } = useSettings.getState();
    const { spin, engine, brightness, doubt } = useDiagnostic.getState();
    if (spin !== null && engine === 'drawing') {
      kerr?.update(spin, camera as PerspectiveCamera, quality === 'auto' ? AUTO_PRESET : quality, dt, { brightness, doubt });
      if (brightness === 'camera' && !doubt) kerr?.adapt(gl, dt);
    }
    postSettings.exposure = params.exposure;
    postSettings.bloom = params.bloom * BLOOM_GAIN;
  });

  return hole ? <FullscreenMesh material={drawing && kerr ? kerr.material : hole.material} /> : <SkyBackdrop />;
}
