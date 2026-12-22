import { Pause, Play, Tags } from 'lucide-react';
import { IconButton } from '@/components/ui/Controls';
import { useSettings } from '@/stores/settings';
import { useSingularityCopy } from './content';
import { useSingularity } from './store';

export function DockControls() {
  const copy = useSingularityCopy().dock;
  const space = useSettings((s) => (s.language === 'fr' ? 'Espace' : 'Space'));
  const { paused, labels, set } = useSingularity();
  return (
    <>
      <IconButton
        label={paused ? copy.resume : copy.pause}
        caption={paused ? copy.short.resume : copy.short.pause}
        shortcut={space}
        tip="above"
        onClick={() => set({ paused: !paused })}>
        {paused ? <Play /> : <Pause />}
      </IconButton>
      <IconButton label={copy.labels} caption={copy.short.labels} shortcut="L" tip="above" guide="labels" pressed={labels} onClick={() => set({ labels: !labels })}>
        <Tags />
      </IconButton>
    </>
  );
}
