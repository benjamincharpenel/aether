import { Segmented } from '@/components/ui/Controls';
import { BRIGHTNESS } from '@/core/brightness';
import { useCopy } from '@/i18n';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import css from './shell.module.css';

/** How the light is shown. The choice is kept, also while the engine that draws cannot follow it. */
export function LightPicker() {
  const { light: copy } = useCopy().settings;
  const { light, set } = useSettings();
  const limited = useStage((s) => s.lightLimited);
  return (
    <>
      <Segmented label={copy.title} value={light} options={BRIGHTNESS.map((value) => ({ value, label: copy.names[value] }))} onChange={(value) => set({ light: value })} />
      <p className={css.note}>{limited ? copy.limited : copy.notes[light]}</p>
    </>
  );
}
