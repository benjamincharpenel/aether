import { useEffect } from 'react';
import { onSign, sign } from '@/core/audio/signs';
import { SoundEngine, type Volumes } from '@/core/audio/SoundEngine';
import { SIGN_RECORDINGS } from '@/data/recordings';
import { useModules } from '@/stores/modules';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';

const volumes = (): Volumes => {
  const { volume, music, ambience, signs } = useSettings.getState();
  return { master: volume, music, ambience, interface: signs };
};

/** On entering, sound comes as slowly as the approach. */
const ENTRANCE_SECONDS = 7;

/**
 * Binds the engine to the sound switch, the volumes, the destination and the visibility of the page.
 * Sound is part of the visit, not of the preferences: a page that is loaded again is silent.
 */
export function useSound(): void {
  useEffect(() => {
    const engine = new SoundEngine(SIGN_RECORDINGS, () => useStage.getState().set({ soundFault: true }));
    engine.setVolumes(volumes());
    engine.setScape(useModules.getState().load.bundle?.soundscape ?? null);

    const turn = (on: boolean, entering = false): void => {
      if (!on) {
        engine.stop();
        return;
      }
      useStage.getState().set({ soundFault: false });
      engine.start(entering ? ENTRANCE_SECONDS : undefined).then(
        // Entering has the music for an answer; a switch has a small sound of its own.
        () => !entering && engine.play('on'),
        (error: unknown) => {
          console.warn('[aether] sound unavailable', error);
          useStage.getState().set({ soundFault: true });
          useSession.getState().set({ soundOn: false });
        },
      );
    };
    if (useSession.getState().soundOn) turn(true);

    const hide = (): void => engine.hold(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', hide);
    const release = [
      onSign((name) => engine.play(name)),
      useSettings.subscribe((s, before) => {
        if (s.volume !== before.volume || s.music !== before.music || s.ambience !== before.ambience || s.signs !== before.signs) engine.setVolumes(volumes());
      }),
      useModules.subscribe((s) => engine.setScape(s.load.bundle?.soundscape ?? null)),
      useSession.subscribe((s, before) => {
        if (s.soundOn !== before.soundOn) turn(s.soundOn, before.phase !== 'explore');
        if (s.contemplating !== before.contemplating) engine.setContemplating(s.contemplating);
        speak(s, before);
      }),
    ];
    return () => {
      document.removeEventListener('visibilitychange', hide);
      release.forEach((stop) => stop());
      engine.dispose();
    };
  }, []);
}

type Session = ReturnType<typeof useSession.getState>;

/** What deserves a sound among the changes of the interface: one per gesture, the largest. */
function speak(now: Session, before: Session): void {
  if (now.phase !== 'explore' || before.phase !== 'explore') return;
  if (now.contemplating !== before.contemplating) sign(now.contemplating ? 'enter' : 'leave');
  else if (now.overlay !== before.overlay) sign(now.overlay ? 'open' : 'close');
  else if (now.panelOpen !== before.panelOpen) sign(now.panelOpen ? 'open' : 'close');
}
