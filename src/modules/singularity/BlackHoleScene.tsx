import { useFrame, useThree } from '@react-three/fiber';
import { useCallback, useMemo } from 'react';
import type { PerspectiveCamera } from 'three';
import { bakeNoise } from '@/core/gpu/textures';
import { postSettings } from '@/core/postSettings';
import { presetFor } from '@/core/quality';
import { useDisposable } from '@/hooks/useDisposable';
import { blackbodyLut } from '@/scenes/blackbodyLut';
import { FullscreenMesh } from '@/scenes/FullscreenMesh';
import { SkyBackdrop } from '@/scenes/SkyBackdrop';
import { SKY_ROTATION } from '@/scenes/skyOrientation';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import { BlackHoleMaterial } from './BlackHoleMaterial';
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
    postSettings.exposure = params.exposure;
    postSettings.bloom = params.bloom * BLOOM_GAIN;
  });

  return hole ? <FullscreenMesh material={hole.material} /> : <SkyBackdrop />;
}
