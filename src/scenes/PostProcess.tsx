import { useFrame, useThree } from '@react-three/fiber';
import { useCallback, useRef } from 'react';
import { PostPipeline } from '@/core/gpu/PostPipeline';
import { postSettings } from '@/core/postSettings';
import { presetFor } from '@/core/quality';
import { useDisposable } from '@/hooks/useDisposable';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';

const MEASURE_SECONDS = 0.5;

/** Takes over rendering (priority 1) and measures the real frame rate. */
export function PostProcess() {
  const gl = useThree((s) => s.gl);
  const levels = useSettings((s) => presetFor(s.quality).bloomLevels);
  const pipeline = useDisposable(useCallback(() => new PostPipeline(levels), [levels]));
  const meter = useRef({ frames: 0, seconds: 0 });

  useFrame(({ scene, camera, size, viewport }, delta) => {
    if (!pipeline) return;
    const stage = useStage.getState();
    const { quality } = useSettings.getState();
    const scale = presetFor(quality).renderScale * (quality === 'auto' ? stage.autoScale : 1);
    pipeline.setSize(size.width * viewport.dpr * scale, size.height * viewport.dpr * scale);

    const target = stage.sky && !stage.veil ? 1 : 0;
    const rate = stage.veil ? 8 : 1.3;
    postSettings.fade += (target - postSettings.fade) * (1 - Math.exp(-rate * Math.min(delta, 0.1)));
    pipeline.render(gl, scene, camera, postSettings);

    const m = meter.current;
    m.frames += 1;
    m.seconds += delta;
    const [w, h] = pipeline.resolution;
    if (m.seconds >= MEASURE_SECONDS) {
      stage.set({ fps: m.frames / m.seconds, resolution: [w, h] });
      meter.current = { frames: 0, seconds: 0 };
    } else if (stage.resolution[1] !== h) {
      stage.set({ resolution: [w, h] });
    }
  }, 1);

  return null;
}
