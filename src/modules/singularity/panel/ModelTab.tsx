import { SOURCES } from '@/data/sources';
import { useSingularityCopy } from '../content';
import css from './panel.module.css';
import { StatementList } from './StatementList';

const REFERENCES = Object.values(SOURCES).toSorted((a, b) => (a.year ?? 9999) - (b.year ?? 9999));

export function ModelTab() {
  const { model } = useSingularityCopy();
  return (
    <>
      <section className={css.group}>
        <p className={css.lead}>{model.lead}</p>
      </section>
      {Object.values(model.notes).map((note) => (
        <section key={note.title} className={css.group}>
          <h3 className={css.groupTitle}>{note.title}</h3>
          <StatementList items={note.items} />
        </section>
      ))}
      <section className={css.group}>
        <h3 className={css.groupTitle}>{model.references}</h3>
        <ul>
          {REFERENCES.map((s) => (
            <li key={s.url} className={css.reference}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.title}
              </a>
              <span>{[s.authors, s.venue, s.year].filter(Boolean).join(', ')}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
