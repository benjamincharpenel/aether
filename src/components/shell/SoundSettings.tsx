import { Slider, Toggle } from '@/components/ui/Controls';
import { useCopy } from '@/i18n';
import { setSound } from '@/stores/navigation';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import css from './shell.module.css';

const FAMILIES = ['music', 'ambience', 'signs'] as const;

/** One switch, one volume, and three more for those who want them. */
export function SoundSettings() {
  const copy = useCopy().settings.audio;
  const soundOn = useSession((s) => s.soundOn);
  const settings = useSettings();
  const fault = useStage((s) => s.soundFault);
  const slider = (key: 'volume' | (typeof FAMILIES)[number]) => (
    <Slider
      key={key}
      label={copy[key]}
      value={settings[key]}
      range={[0, 1]}
      display={settings[key] === 0 ? copy.none : `${Math.round(settings[key] * 100)}`}
      onChange={(value) => settings.set({ [key]: Math.round(value * 100) / 100 })}
    />
  );
  return (
    <section>
      <Toggle label={copy.title} hint={copy.note} checked={soundOn} onChange={setSound} />
      {slider('volume')}
      {FAMILIES.map(slider)}
      {fault && (
        <p role="status" className={css.note}>
          {copy.fault}
        </p>
      )}
    </section>
  );
}
