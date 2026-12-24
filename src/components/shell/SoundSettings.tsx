import { Slider, Toggle } from '@/components/ui/Controls';
import { HAS_MUSIC } from '@/data/recordings';
import { useCopy } from '@/i18n';
import { setSound } from '@/stores/navigation';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import css from './shell.module.css';

type Family = 'volume' | 'music' | 'ambience' | 'signs';
/** No slider for what is not there. */
const FAMILIES: readonly Family[] = HAS_MUSIC ? ['music', 'ambience', 'signs'] : ['ambience', 'signs'];

export function VolumeSlider({ family }: { family: Family }) {
  const copy = useCopy().settings.audio;
  const value = useSettings((s) => s[family]);
  const set = useSettings((s) => s.set);
  return (
    <Slider
      label={copy[family]}
      hint={family === 'ambience' && HAS_MUSIC ? copy.ambienceHint : undefined}
      value={value}
      range={[0, 1]}
      display={value === 0 ? copy.none : `${Math.round(value * 100)}`}
      onChange={(v) => set({ [family]: Math.round(v * 100) / 100 })}
    />
  );
}

/** One switch, one volume, and three more for those who want them. */
export function SoundSettings() {
  const copy = useCopy().settings.audio;
  const soundOn = useSession((s) => s.soundOn);
  const fault = useStage((s) => s.soundFault);
  return (
    <section>
      <Toggle label={copy.title} hint={HAS_MUSIC ? copy.note : copy.noteWithoutMusic} checked={soundOn} onChange={setSound} />
      <VolumeSlider family="volume" />
      {FAMILIES.map((family) => (
        <VolumeSlider key={family} family={family} />
      ))}
      {fault && (
        <p role="status" className={css.note}>
          {copy.fault}
        </p>
      )}
    </section>
  );
}
