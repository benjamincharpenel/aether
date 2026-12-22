import { Segmented } from '@/components/ui/Controls';
import { useCopy } from '@/i18n';
import { LEVELS } from '@/knowledge/types';
import { useSettings } from '@/stores/settings';

/** Global level of explanation. Only text depends on it: the 3D scene is never touched. */
export function LevelPicker({ compact = false }: { compact?: boolean }) {
  const copy = useCopy().level;
  const level = useSettings((s) => s.level);
  const set = useSettings((s) => s.set);
  return (
    <Segmented
      label={copy.label}
      value={level}
      options={LEVELS.map((value) => ({ value, label: copy.names[value] }))}
      onChange={(value) => set({ level: value })}
      compact={compact}
    />
  );
}
