import { ArrowLeft, Flag, Focus, Library, Search, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/Controls';
import { Rich } from '@/components/ui/Rich';
import { SOURCES } from '@/data/sources';
import { useCopy } from '@/i18n';
import { formatNumber } from '@/i18n/format';
import { ATLAS, entriesIn, isUnitId } from '@/knowledge/atlas';
import { search } from '@/knowledge/atlas/search';
import { CATEGORIES, type AtlasEntry, type EntryId } from '@/knowledge/atlas/types';
import { symbol } from '@/knowledge/formulas';
import { conversions, formatMeasure, type Measure } from '@/knowledge/measure';
import type { Aspect, QuantityId } from '@/knowledge/types';
import { UNITS, type UnitId } from '@/knowledge/units';
import { useAtlas } from '@/stores/atlas';
import { openLibrary } from '@/stores/library';
import { useModules } from '@/stores/modules';
import { useLevel, useSettings } from '@/stores/settings';
import { useLiveValues } from '@/hooks/useLiveValues';
import { Formulas } from './Formula';
import css from './knowledge.module.css';
import { Passages } from './Passages';

function EntryList({ entries }: { entries: readonly AtlasEntry[] }) {
  const lang = useSettings((s) => s.language);
  const go = useAtlas((s) => s.go);
  return (
    <ul className={css.entries}>
      {entries.map((e) => (
        <li key={e.id}>
          <button type="button" onClick={() => go({ kind: 'entry', id: e.id })}>
            <span className={css.entryTitle}>
              {e.title[lang]}
              {e.symbol && (
                <span className={css.entrySymbol}>
                  <Rich text={e.symbol[lang]} />
                </span>
              )}
            </span>
            <span className={css.entryShort}>
              <Rich text={e.short[lang]} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Categories() {
  const copy = useCopy().atlas;
  const go = useAtlas((s) => s.go);
  return (
    <>
      <p className={css.lead}>{copy.lead}</p>
      <ul className={css.categories}>
        {CATEGORIES.map((id) => {
          const count = entriesIn(id).length;
          return (
            <li key={id}>
              <button type="button" onClick={() => go({ kind: 'category', id })}>
                <span>{copy.categories[id]}</span>
                <span className={css.count} aria-label={`${count} ${copy.entries}`}>
                  {count}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <KnowledgeLinks />
    </>
  );
}

/** Any aspect of a quantity does for a bare conversion; comparisons are not made from these. */
const ASPECT: Partial<Record<QuantityId, Aspect>> = {
  mass: 'mass',
  length: 'distance',
  time: 'duration',
  speed: 'speed',
  angle: 'angle',
  power: 'power',
  ratio: 'multiple',
};

/** One unit in the other units of its quantity. */
function UnitTable({ id }: { id: UnitId }) {
  const copy = useCopy().atlas;
  const lang = useSettings((s) => s.language);
  const { values } = useLiveValues();
  const unit = UNITS[id];
  // Its size depends on the black hole: the one on screen.
  const size = id === 'schwarzschildRadius' ? (symbol('Rs').measure?.(values).si ?? null) : unit.si;
  if (size === null) return null;
  if (unit.kind === 'constant' && unit.siUnit) {
    return (
      <dl className={css.equivalents}>
        <dt>{copy.value}</dt>
        <dd>
          {formatNumber(size, lang, 6)} {unit.siUnit}
        </dd>
      </dl>
    );
  }
  const aspect = unit.quantity && ASPECT[unit.quantity];
  if (!aspect) return null;
  const one: Measure = { aspect, si: size, unit: id, unitSize: size };
  const others = conversions(one, 3);
  if (others.length === 0) return null;
  return (
    <dl className={css.equivalents}>
      <dt>{copy.conversions}</dt>
      {others.map((m) => (
        <dd key={m.unit}>
          <Rich text={`${formatMeasure(one, lang)} = ${formatMeasure(m, lang)}`} />
        </dd>
      ))}
    </dl>
  );
}

function Article({ id }: { id: EntryId }) {
  const copy = useCopy().atlas;
  const lang = useSettings((s) => s.language);
  const level = useLevel();
  const go = useAtlas((s) => s.go);
  const locate = useModules((s) => s.load.bundle?.locate);
  const entry = ATLAS[id];
  const show = locate?.(id);
  const heading = useRef<HTMLHeadingElement>(null);
  // Screen readers and keyboards follow the navigation.
  useEffect(() => heading.current?.focus({ preventScroll: true }), [id]);
  return (
    <article key={id}>
      <p className={css.kicker}>
        <button type="button" onClick={() => go({ kind: 'category', id: entry.category })}>
          {copy.categories[entry.category]}
        </button>
      </p>
      <h3 ref={heading} tabIndex={-1} className={css.articleTitle}>
        {entry.title[lang]}
        {entry.symbol && (
          <span className={css.articleSymbol}>
            <Rich text={entry.symbol[lang]} />
          </span>
        )}
      </h3>
      {!isUnitId(id) && (
        <p className={css.lead}>
          <Rich text={entry.short[lang]} />
        </p>
      )}
      {show && (
        <Button className={css.action} onClick={show}>
          <Focus aria-hidden />
          {copy.locate}
        </Button>
      )}
      <Passages items={entry.levels[level]} inAtlas />
      {isUnitId(id) && <UnitTable id={id} />}
      <Formulas key={id} {...entry.formulas} />
      <section className={css.section}>
        <h4>{copy.related}</h4>
        <ul className={css.related}>
          {entry.related.map((other) => (
            <li key={other}>
              <button type="button" onClick={() => go({ kind: 'entry', id: other })}>
                {ATLAS[other].title[lang]}
              </button>
            </li>
          ))}
        </ul>
      </section>
      {entry.sources.length > 0 && (
        <section className={css.section}>
          <h4>{copy.sources}</h4>
          <SourceList ids={entry.sources} />
        </section>
      )}
      <KnowledgeLinks about={entry.title[lang]} />
    </article>
  );
}

/** Full references. Each leads to its sheet, which tells how far it was checked. */
export function SourceList({ ids }: { ids: AtlasEntry['sources'] }) {
  const copy = useCopy().atlas;
  return (
    <>
      <ul>
        {ids.map((id) => {
          const s = SOURCES[id];
          return (
            <li key={id} className={css.reference}>
              <button type="button" lang="en" onClick={() => openLibrary({ kind: 'source', id })}>
                {s.title}
              </button>
              <span>{[s.authors, s.venue, s.year, s.access !== 'opened' && copy[s.access]].filter(Boolean).join(', ')}</span>
            </li>
          );
        })}
      </ul>
      {ids.some((id) => SOURCES[id].access !== 'opened') && <p className={css.small}>{copy.unopened}</p>}
    </>
  );
}

/** Quiet way into Open Knowledge, and to a report about what one is reading. */
export function KnowledgeLinks({ about }: { about?: string }) {
  const copy = useCopy().library;
  return (
    <p className={css.origins}>
      {about === undefined ? (
        <button type="button" onClick={() => openLibrary()}>
          <Library aria-hidden />
          {copy.open}
        </button>
      ) : (
        <button type="button" onClick={() => openLibrary({ kind: 'report', about })}>
          <Flag aria-hidden />
          {copy.report.open}
        </button>
      )}
    </p>
  );
}

/** Encyclopedia of the application, in the side panel: the scene stays in view and in reach. */
export function Atlas() {
  const copy = useCopy().atlas;
  const lang = useSettings((s) => s.language);
  const { trail, query, setQuery, back } = useAtlas();
  const view = trail.at(-1) ?? { kind: 'home' as const };
  const body = useRef<HTMLDivElement>(null);
  const place = query ? 'search' : view.kind === 'home' ? 'home' : view.id;
  useEffect(() => {
    body.current?.scrollTo(0, 0);
  }, [place]);
  const results = query ? search(query, lang) : [];
  return (
    <>
      <header className={css.atlasHead}>
        <div className={css.search}>
          {trail.length > 1 || query ? (
            <IconButton label={copy.back} onClick={back}>
              <ArrowLeft />
            </IconButton>
          ) : (
            <Search aria-hidden className={css.searchIcon} />
          )}
          <input
            type="search"
            value={query}
            placeholder={copy.search}
            aria-label={copy.search}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <IconButton label={copy.clear} onClick={() => setQuery('')}>
              <X />
            </IconButton>
          )}
        </div>
      </header>
      <div className={css.atlasBody} ref={body} data-scroll>
        {query ? (
          <section aria-label={copy.results} aria-live="polite">
            {results.length > 0 ? <EntryList entries={results} /> : <p className={css.lead}>{copy.none}</p>}
          </section>
        ) : view.kind === 'home' ? (
          <Categories />
        ) : view.kind === 'category' ? (
          <section>
            <h3 className={css.articleTitle}>{copy.categories[view.id]}</h3>
            <EntryList entries={entriesIn(view.id)} />
          </section>
        ) : (
          <Article id={view.id} />
        )}
      </div>
    </>
  );
}
