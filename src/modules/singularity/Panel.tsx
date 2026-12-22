import { useState } from 'react';
import { Segmented } from '@/components/ui/Controls';
import { useSingularityCopy } from './content';
import { ExperimentTab } from './panel/ExperimentTab';
import { ModelTab } from './panel/ModelTab';
import { ObserveTab } from './panel/ObserveTab';
import css from './panel/panel.module.css';

type Tab = 'observe' | 'experiment' | 'model';

export function Panel() {
  const copy = useSingularityCopy();
  const [tab, setTab] = useState<Tab>('observe');
  const options = (['observe', 'experiment', 'model'] as const).map((value) => ({
    value,
    label: copy.tabs[value],
  }));
  return (
    <>
      <header className={css.header}>
        <h2 className={css.title}>SINGULARITY</h2>
        <p className={css.intro}>{copy.intro}</p>
        <Segmented label="SINGULARITY" value={tab} options={options} onChange={setTab} />
      </header>
      <div className={css.body} key={tab}>
        {tab === 'observe' && <ObserveTab />}
        {tab === 'experiment' && <ExperimentTab />}
        {tab === 'model' && <ModelTab />}
      </div>
    </>
  );
}
