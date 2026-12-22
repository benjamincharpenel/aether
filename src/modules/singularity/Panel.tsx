import type { ModuleSection } from '@/stores/session';
import { useSingularityCopy } from './content';
import { ExperimentTab } from './panel/ExperimentTab';
import { ModelTab } from './panel/ModelTab';
import { ObserveTab } from './panel/ObserveTab';
import css from './panel/panel.module.css';

export function Panel({ section }: { section: ModuleSection }) {
  const copy = useSingularityCopy();
  return (
    <div className={css.body} key={section}>
      {section === 'observe' && (
        <>
          <p className={css.intro}>{copy.intro}</p>
          <ObserveTab />
        </>
      )}
      {section === 'experiment' && <ExperimentTab />}
      {section === 'model' && <ModelTab />}
    </div>
  );
}
