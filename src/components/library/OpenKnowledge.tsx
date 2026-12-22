import { ArrowLeft, Flag, Search, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Dialog } from '@/components/shell/Dialog';
import { Button } from '@/components/ui/Button';
import { IconButton, Segmented } from '@/components/ui/Controls';
import { Rich } from '@/components/ui/Rich';
import packages from '@/data/packages.json';
import { SOURCES, type SourceStatus } from '@/data/sources';
import { useCopy } from '@/i18n';
import { ROOMS, useLibrary, type LibraryView, type Room } from '@/stores/library';
import { useSettings } from '@/stores/settings';
import know from '@/components/knowledge/knowledge.module.css';
import { find, itemsIn, type Item } from './catalogue';
import css from './library.module.css';
import { ReportForm } from './ReportForm';
import { Sheet } from './Sheets';

const STATUSES = ['verified', 'partial', 'excerpts', 'unverified', 'recheck', 'superseded'] as const satisfies readonly SourceStatus[];

/** Title of a page, which takes the focus: keyboards and screen readers follow the navigation. */
export function Heading({ children, lang }: { children: string; lang?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <h3 ref={ref} tabIndex={-1} lang={lang} className={css.heading}>
      {children}
    </h3>
  );
}

export function StatusMark({ status }: { status: SourceStatus }) {
  const copy = useCopy().library;
  return (
    <span className={css.status} data-status={status}>
      {copy.statusOne[status]}
    </span>
  );
}

function Items({ items }: { items: readonly Item[] }) {
  const lang = useSettings((s) => s.language);
  const go = useLibrary((s) => s.go);
  return (
    <ul className={css.items}>
      {items.map((i) => (
        <li key={`${i.view.kind} ${i.view.id}`}>
          <button type="button" onClick={() => go(i.view)}>
            <span className={css.itemTitle} lang={i.view.kind === 'source' ? 'en' : undefined}>
              {i.title[lang]}
            </span>
            <span className={css.itemSub}>
              <Rich text={i.sub[lang]} />
            </span>
            {i.view.kind === 'source' && <StatusMark status={SOURCES[i.view.id].check.status} />}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Home() {
  const copy = useCopy().library;
  const go = useLibrary((s) => s.go);
  return (
    <>
      <p className={css.lead}>{copy.lead}</p>
      <ul className={css.rooms}>
        {ROOMS.map((id) => (
          <li key={id}>
            <button type="button" onClick={() => go({ kind: 'room', id })}>
              <span className={css.roomName}>{copy.rooms[id].name}</span>
              <span className={css.roomHint}>{copy.rooms[id].hint}</span>
              <span className={css.roomCount} aria-hidden>
                {itemsIn(id).length}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className={css.aside}>{copy.atlas}</p>
    </>
  );
}

function Packages() {
  const copy = useCopy().library;
  return (
    <section className={css.block}>
      <h4>{copy.packages}</h4>
      <p className={css.aside}>{copy.packagesNote}</p>
      <ul className={css.packages}>
        {packages.map((p) => (
          <li key={p.name}>
            <span>{p.name}</span> <span>{p.version}</span> <span>{p.license}</span>
          </li>
        ))}
      </ul>
      <a className={css.external} href="./THIRD_PARTY_NOTICES.txt" target="_blank" rel="noreferrer">
        {copy.notices}
        <span className={css.unseen}>, {copy.source.newTab}</span>
      </a>
    </section>
  );
}

function RoomPage({ id }: { id: Room }) {
  const copy = useCopy().library;
  const { status, setStatus } = useLibrary();
  const items = itemsIn(id);
  const present = STATUSES.filter((s) => items.some((i) => i.view.kind === 'source' && SOURCES[i.view.id].check.status === s));
  const filtered = id === 'references' && status !== 'all' ? items.filter((i) => i.view.kind === 'source' && SOURCES[i.view.id].check.status === status) : items;
  return (
    <>
      <Heading>{copy.rooms[id].name}</Heading>
      <p className={css.aside}>{copy.rooms[id].hint}</p>
      {id === 'references' && (
        <div className={css.filters}>
          <Segmented
            label={copy.filter}
            value={status}
            options={(['all', ...present] as const).map((value) => ({ value, label: copy.status[value] }))}
            onChange={setStatus}
          />
          <p role="status" className={css.aside}>
            {filtered.length} {copy.count[filtered.length === 1 ? 0 : 1]}
          </p>
        </div>
      )}
      <Items items={filtered} />
      {id === 'credits' && <Packages />}
    </>
  );
}

function Page({ view }: { view: LibraryView }) {
  if (view.kind === 'home') return <Home />;
  if (view.kind === 'room') return <RoomPage id={view.id} />;
  if (view.kind === 'report') return <ReportForm about={view.about} />;
  return <Sheet view={view} />;
}

/**
 * Where the knowledge comes from, how reliable it is and where it stops. The Atlas explains the
 * phenomena; this explains the sources. It lies over the scene and never touches it.
 */
export function OpenKnowledge() {
  const copy = useCopy().library;
  const lang = useSettings((s) => s.language);
  const { trail, query, setQuery, back, go } = useLibrary();
  const view = trail.at(-1) ?? { kind: 'home' as const };
  const place = query ? 'search' : `${view.kind} ${'id' in view ? view.id : ''} ${trail.length}`;
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    body.current?.closest('[role=dialog]')?.scrollTo(0, 0);
  }, [place]);
  const results = query ? find(query, lang) : [];
  return (
    <Dialog title={copy.title} closeLabel={copy.close} wide>
      <div className={css.library} ref={body}>
        <div className={css.tools}>
          <div className={know.search}>
            {trail.length > 1 || query ? (
              <IconButton label={copy.back} onClick={back}>
                <ArrowLeft />
              </IconButton>
            ) : (
              <Search aria-hidden className={know.searchIcon} />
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
          {/* A sheet has its own, which names what it is about. */}
          {(query || view.kind === 'home' || view.kind === 'room' || view.kind === 'method') && (
            <Button tone="quiet" onClick={() => go({ kind: 'report', about: '' })}>
              <Flag aria-hidden />
              {copy.report.open}
            </Button>
          )}
        </div>
        {query ? (
          <section aria-label={copy.results}>
            <p role="status" className={css.aside}>
              {results.length > 0 ? `${results.length} ${copy.count[results.length === 1 ? 0 : 1]}` : copy.none}
            </p>
            <Items items={results} />
          </section>
        ) : (
          <Page key={place} view={view} />
        )}
      </div>
    </Dialog>
  );
}
