import { Pause, Play, Tags } from 'lucide-react';
import { IconButton } from '@/components/ui/Controls';
import { useSingularityCopy } from './content';
import { useSingularity } from './store';

export function DockControls() {
  const copy = useSingularityCopy().dock;
  const { paused, labels, set } = useSingularity();
  return (
    <>
      <IconButton label={paused ? copy.resume : copy.pause} onClick={() => set({ paused: !paused })}>
        {paused ? <Play /> : <Pause />}
      </IconButton>
      <IconButton label={copy.labels} pressed={labels} onClick={() => set({ labels: !labels })}>
        <Tags />
      </IconButton>
    </>
  );
}
