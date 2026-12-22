import { useThree } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import { bakeSky } from '@/core/gpu/bakeSky';
import { presetFor } from '@/core/quality';
import { loadStars, type StarCatalog } from '@/data/stars';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import { blackbodyLut } from './blackbodyLut';

/** Loads the star catalogue, then bakes the sky; bakes again when the quality changes its size. */
export function SkyLoader() {
  const gl = useThree((s) => s.gl);
  const size = useSettings((s) => presetFor(s.quality).skySize);
  const [stars, setStars] = useState<StarCatalog | 'missing' | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    loadStars(abort.signal).then(setStars, (error: unknown) => {
      if (abort.signal.aborted) return;
      console.error('[aether] star catalogue unavailable', error);
      useStage.getState().set({ starsMissing: true });
      setStars('missing');
    });
    return () => abort.abort();
  }, []);

  useEffect(() => {
    if (!stars) return;
    const target = bakeSky(gl, size, blackbodyLut(), stars === 'missing' ? null : stars);
    useStage.getState().set({ sky: target });
    return () => {
      useStage.getState().set({ sky: null });
      target.dispose();
    };
  }, [gl, size, stars]);

  return null;
}
