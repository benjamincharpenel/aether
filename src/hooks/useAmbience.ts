import { useEffect, useState } from 'react';
import { AmbientEngine } from '@/core/audio/AmbientEngine';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';

/** Binds the synthesised ambience to the sound switch, the volume and the camera distance. */
export function useAmbience(): void {
  const on = useSession((s) => s.soundOn);
  const volume = useSettings((s) => s.volume);
  const [engine] = useState(() => new AmbientEngine());

  useEffect(() => {
    if (!on) return;
    engine.start(useSettings.getState().volume).catch((error: unknown) => {
      console.error('[aether] audio unavailable', error);
      useSession.getState().set({ soundOn: false });
    });
    const update = (distance: number): void =>
      engine.setProximity(Math.min(1, Math.max(0, 1 - Math.log(distance / 2) / Math.log(60))));
    update(useStage.getState().orbit.distance);
    const unsubscribe = useStage.subscribe((s) => update(s.orbit.distance));
    return () => {
      unsubscribe();
      engine.stop();
    };
  }, [engine, on]);

  useEffect(() => {
    if (useSession.getState().soundOn) engine.setVolume(volume);
  }, [engine, volume]);

  useEffect(() => () => engine.dispose(), [engine]);
}
