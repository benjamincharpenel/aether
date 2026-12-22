import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import { Matrix4, type PerspectiveCamera, type Texture } from 'three';
import { createFullscreenMaterial } from '@/core/gpu/FullscreenPass';
import { useDisposable } from '@/hooks/useDisposable';
import skyShader from '@/shaders/sky-view.frag.glsl?raw';
import { useStage } from '@/stores/stage';
import { FullscreenMesh } from './FullscreenMesh';
import { SKY_ROTATION } from './skyOrientation';

class SkyMaterial {
  readonly material;
  private readonly u;

  constructor(sky: Texture) {
    this.u = {
      uSky: { value: sky },
      uInverseProjection: { value: new Matrix4() },
      uCameraWorld: { value: new Matrix4() },
      uSkyRotation: { value: SKY_ROTATION },
      uSkyGain: { value: 1 },
    };
    this.material = createFullscreenMaterial(skyShader, this.u);
  }

  update(camera: PerspectiveCamera): void {
    this.u.uInverseProjection.value.copy(camera.projectionMatrixInverse);
    this.u.uCameraWorld.value.copy(camera.matrixWorld);
  }

  dispose(): void {
    this.material.dispose();
  }
}

/** The celestial sphere alone, shown while no module scene is ready. */
export function SkyBackdrop() {
  const sky = useStage((s) => s.sky);
  const view = useDisposable(useMemo(() => (sky ? () => new SkyMaterial(sky.texture) : null), [sky]));
  useFrame(({ camera }) => view?.update(camera as PerspectiveCamera));
  return view && <FullscreenMesh material={view.material} />;
}
