import { KnowledgeLinks, SourceList } from '@/components/knowledge/Atlas';
import { Explain } from '@/components/knowledge/Explain';
import { Rich } from '@/components/ui/Rich';
import { SOURCES, type SourceId } from '@/data/sources';
import { formatNumber } from '@/i18n/format';
import { UNIT_IDS, UNITS } from '@/knowledge/units';
import { useLevel, useSettings } from '@/stores/settings';
import { useSingularityCopy } from '../content';
import css from './panel.module.css';
import { StatementList } from './StatementList';

const REFERENCES = (Object.keys(SOURCES) as SourceId[]).toSorted((a, b) => (SOURCES[a].year ?? 9999) - (SOURCES[b].year ?? 9999));
const CONSTANTS = UNIT_IDS.map((id) => UNITS[id]).filter((u) => u.kind === 'constant');

function Constants() {
  const { model } = useSingularityCopy();
  const lang = useSettings((s) => s.language);
  return (
    <section className={css.group}>
      <h3 className={css.groupTitle}>{model.constants}</h3>
      <ul className={css.constants}>
        {CONSTANTS.map((u) => (
          <li key={u.id}>
            <Explain entry={u.id}>{u.name[lang]}</Explain>
            <span>
              <Rich text={`${u.symbol[lang]} ${u.exact ? '=' : '≈'} ${formatNumber(u.si ?? 0, lang, 7)} ${u.siUnit ?? (u.quantity === 'mass' ? 'kg' : 'm·s⁻¹')}`} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ModelTab() {
  const { model } = useSingularityCopy();
  const level = useLevel();
  return (
    <>
      <section className={css.group}>
        <p className={css.lead}>{model.lead}</p>
        {level === 'discovery' && <StatementList items={model.simple} />}
        <KnowledgeLinks />
      </section>
      {level !== 'discovery' &&
        [...Object.values(model.notes), ...(level === 'expert' ? [model.method] : [])].map((note) => (
          <section key={note.title} className={css.group}>
            <h3 className={css.groupTitle}>{note.title}</h3>
            <StatementList items={note.items} />
          </section>
        ))}
      {level === 'expert' && <Constants />}
      <section className={css.group}>
        <h3 className={css.groupTitle}>{model.references}</h3>
        <SourceList ids={REFERENCES} />
      </section>
    </>
  );
}
