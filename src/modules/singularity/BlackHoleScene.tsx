import { useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PerspectiveCamera } from 'three';
import { bakeNoise } from '@/core/gpu/textures';
import { postSettings } from '@/core/postSettings';
import { spin } from '@/core/physics/units';
import { AUTO_PRESET, presetFor } from '@/core/quality';
import { useDisposable } from '@/hooks/useDisposable';
import { blackbodyLut } from '@/scenes/blackbodyLut';
import { FullscreenMesh } from '@/scenes/FullscreenMesh';
import { SkyBackdrop } from '@/scenes/SkyBackdrop';
import { SKY_ROTATION } from '@/scenes/skyOrientation';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import { BlackHoleMaterial } from './BlackHoleMaterial';
import { drawn, useEngine, useEngineName, type EngineName } from './engine';
import type { KerrMaterial } from './KerrMaterial';
import { useSingularity } from './store';

const STILL = spin(0);
const BLOOM_GAIN = 0.55;
/** One engine takes over from the other this slowly: at rest they show almost, but not quite, the same picture. */
const TAKEOVER_SECONDS = 0.9;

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

  // The engine that knows rotation: downloaded and compiled out of sight while the other one draws.
  const [Kerr, setKerr] = useState<typeof KerrMaterial | null>(null);
  useEffect(() => {
    import('./KerrMaterial').then(
      (m) => setKerr(() => m.KerrMaterial),
      (error: unknown) => {
        console.warn('[aether] the engine with rotation did not arrive', error);
        useEngine.setState({ status: 'failed' });
      },
    );
  }, []);
  const kerr = useDisposable(useMemo(() => (Kerr && hole ? () => new Kerr(hole) : null), [Kerr, hole]));
  useEffect(() => {
    if (!kerr) return;
    let left = false;
    void kerr.prepare(gl).then((accepted) => {
      if (!left) useEngine.setState({ status: accepted ? 'ready' : 'refused' });
    });
    return () => {
      left = true;
      useEngine.setState({ status: 'preparing' });
    };
  }, [kerr, gl]);
  const engine = useEngineName();
  // How much of the picture comes from it. Both draw while it goes from one to the other, and one otherwise.
  const share = useRef(0);
  const [settled, setSettled] = useState<EngineName>('schwarzschild');
  const mixing = settled !== engine;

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
    if (kerr && (engine === 'kerr' || mixing)) {
      const { light } = useSettings.getState();
      const { doubt } = useEngine.getState();
      kerr.update({ ...params, brightness: light, doubt }, camera as PerspectiveCamera, quality === 'auto' ? AUTO_PRESET : quality, dt);
      if (light === 'camera') kerr.adapt(gl, dt);
      drawn.spin = kerr.spin;
    } else drawn.spin = STILL;
    if (mixing) {
      const target = engine === 'kerr' ? 1 : 0;
      const step = dt / TAKEOVER_SECONDS;
      share.current = target > share.current ? Math.min(target, share.current + step) : Math.max(target, share.current - step);
      kerr?.layOver(share.current);
      if (share.current === target) setSettled(engine);
    }
    postSettings.exposure = params.exposure;
    postSettings.bloom = params.bloom * BLOOM_GAIN;
  });

  if (!hole) return <SkyBackdrop />;
  const both = mixing && kerr !== null;
  return (
    <>
      {(engine === 'schwarzschild' || !kerr || both) && <FullscreenMesh material={hole.material} />}
      {kerr && (engine === 'kerr' || both) && <FullscreenMesh material={kerr.material} order={1} />}
    </>
  );
}
