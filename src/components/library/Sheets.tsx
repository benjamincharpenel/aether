import { ArrowUpRight, Flag } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { EvidenceMark } from '@/components/ui/EvidenceMark';
import { plain, Rich } from '@/components/ui/Rich';
import { ASSETS } from '@/data/assets';
import { CORRECTIONS } from '@/data/corrections';
import { METHODS } from '@/data/methods';
import { SOURCES, type SourceId } from '@/data/sources';
import { useCopy } from '@/i18n';
import type { Localized } from '@/i18n/types';
import { ATLAS } from '@/knowledge/atlas';
import type { EntryId } from '@/knowledge/atlas/types';
import { formula } from '@/knowledge/formulas';
import { MODELS, type ModelId } from '@/knowledge/models';
import { reliesOn, usesOf, type Place } from '@/knowledge/trace';
import { UNITS } from '@/knowledge/units';
import { openAtlas } from '@/stores/atlas';
import { useLibrary, type LibraryView } from '@/stores/library';
import { useModules } from '@/stores/modules';
import { useSettings } from '@/stores/settings';
import { homeOf, shortReference } from './Links';
import css from './library.module.css';
import { Heading, StatusMark } from './OpenKnowledge';

type SheetView = Exclude<LibraryView, { kind: 'home' | 'room' | 'report' }>;

const useLang = () => useSettings((s) => s.language);
const NO_CLAIMS: never[] = [];

function Facts({ rows }: { rows: readonly (readonly [name: string, value: ReactNode])[] }) {
  return (
    <dl className={css.facts}>
      {rows.map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={css.block}>
      <h4>{title}</h4>
      {children}
    </section>
  );
}

function Points({ title, items }: { title: string; items: readonly Localized<string>[] }) {
  const lang = useLang();
  if (items.length === 0) return null;
  return (
    <Block title={title}>
      <ul className={css.points}>
        {items.map((i) => (
          <li key={i.en}>
            <Rich text={i[lang]} />
          </li>
        ))}
      </ul>
    </Block>
  );
}

function ReportButton({ about }: { about: string }) {
  const copy = useCopy().library.report;
  const go = useLibrary((s) => s.go);
  return (
    <p className={css.end}>
      <Button tone="quiet" onClick={() => go({ kind: 'report', about })}>
        <Flag aria-hidden />
        {copy.open}
      </Button>
    </p>
  );
}

function SourceLinks({ ids }: { ids: readonly SourceId[] }) {
  const go = useLibrary((s) => s.go);
  return (
    <ul className={css.links}>
      {ids.map((id) => (
        <li key={id}>
          <button type="button" title={SOURCES[id].title} onClick={() => go({ kind: 'source', id })}>
            {shortReference(id)}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** What relies on a source or on a model, each line leading there. */
function Places({ places }: { places: readonly Place[] }) {
  const copy = useCopy().library;
  const lang = useLang();
  const go = useLibrary((s) => s.go);
  // One line per article: its levels often repeat the same source.
  const entries = [...new Map(places.filter((p) => p.kind === 'entry').map((p) => [p.id, p])).values()];
  const others = places.filter((p) => p.kind !== 'entry');
  const name = (p: Place): string =>
    p.kind === 'entry' ? ATLAS[p.id].title[lang]
    : p.kind === 'unit' ? UNITS[p.id].name[lang]
    : p.kind === 'formula' ? formula(p.id).title[lang]
    : p.kind === 'comparison' ? p.name[lang]
    : p.kind === 'model' ? MODELS[p.id].title[lang]
    : p.kind === 'correction' ? `${p.id}, ${p.title[lang]}`
    : plain(p.text[lang]);
  const open = (p: Place): (() => void) | null => {
    if (p.kind === 'entry' || p.kind === 'unit') return () => openAtlas(p.id);
    if (p.kind === 'formula') {
      const home: EntryId | null = homeOf(p.id);
      return home && (() => openAtlas(home));
    }
    if (p.kind === 'model') return () => go({ kind: 'model', id: p.id });
    if (p.kind === 'correction') return () => go({ kind: 'correction', id: p.id });
    return null;
  };
  return (
    <ul className={css.places}>
      {[...entries, ...others].map((p) => {
        const run = open(p);
        return (
          <li key={`${p.kind} ${p.id}`}>
            <span>{copy.places[p.kind]}</span>
            {run ? (
              <button type="button" onClick={run}>
                <Rich text={name(p)} />
              </button>
            ) : (
              <span className={css.placeText}>{name(p)}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const useClaims = () => useModules((s) => s.load.bundle?.claims) ?? NO_CLAIMS;

function SourceSheet({ id }: { id: SourceId }) {
  const all = useCopy().library;
  const copy = all.source;
  const lang = useLang();
  const s = SOURCES[id];
  const uses = usesOf(id, useClaims());
  const date = (iso: string): string => new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));
  return (
    <>
      <Heading lang="en">{s.title}</Heading>
      <StatusMark status={s.check.status} />
      <p>
        <a className={css.external} href={s.url} target="_blank" rel="noreferrer">
          {copy.open}
          <ArrowUpRight aria-hidden />
          <span className={css.unseen}>, {copy.newTab}</span>
        </a>
      </p>
      <Facts
        rows={[
          [copy.authors, s.authors],
          [copy.published, s.date ? date(s.date) : (s.year ?? copy.unknown)],
          [copy.type, all.types[s.type]],
          [copy.where, s.venue],
          [copy.doi, s.doi ?? copy.noneKnown],
          [copy.arxiv, s.arxiv ?? copy.noneKnown],
          [copy.version, s.version ?? copy.unknown],
          [copy.rights, s.rights ?? copy.cited],
        ]}
      />
      <Block title={copy.checked}>
        <Facts
          rows={[
            [copy.on, s.check.on ? date(s.check.on) : copy.never],
            [copy.read, s.check.read[lang]],
          ]}
        />
      </Block>
      <Points title={s.access === 'opened' ? copy.found : copy.confirmed} items={s.check.found} />
      <Points title={copy.limits} items={s.check.limits} />
      <Block title={copy.uses}>{uses.length > 0 ? <Places places={uses} /> : <p>{copy.unused}</p>}</Block>
      <ReportButton about={`${shortReference(id)}, ${s.title}`} />
    </>
  );
}

function ModelSheet({ id }: { id: ModelId }) {
  const copy = useCopy().library.model;
  const lang = useLang();
  const m = MODELS[id];
  const relies = reliesOn(id, useClaims());
  return (
    <>
      <Heading>{m.title[lang]}</Heading>
      <EvidenceMark kind={m.evidence} />
      <p className={css.lead}><Rich text={m.represents[lang]} /></p>
      {m.equations.length > 0 && (
        <Block title={copy.equations}>
          <ul className={css.equations}>
            {m.equations.map((e) => (
              <li key={e}>
                <Rich text={e} />
              </li>
            ))}
          </ul>
        </Block>
      )}
      <Points title={copy.assumptions} items={m.assumptions} />
      <Points title={copy.validity} items={m.validity} />
      <Points title={copy.simplifications} items={m.simplifications} />
      <Points title={copy.uncertainties} items={m.uncertainties} />
      <Points title={copy.absent} items={m.absent} />
      <Points title={copy.artistic} items={m.artistic} />
      {m.sources.length > 0 && (
        <Block title={copy.sources}>
          <SourceLinks ids={m.sources} />
        </Block>
      )}
      <Block title={copy.tests}>
        {m.tests.length > 0 ? (
          <ul className={css.tests} lang="en">
            {m.tests.map((x) => (
              <li key={x.file + x.title}>
                {x.title} <span>{x.file}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>{copy.noTest}</p>
        )}
      </Block>
      <Points title={copy.testLimits} items={m.testLimits} />
      {relies.length > 0 && (
        <Block title={copy.relies}>
          <Places places={relies} />
        </Block>
      )}
      <p className={css.aside}>{copy.history.replace('{since}', m.since).replace('{changed}', m.changed)}</p>
      <ReportButton about={m.title[lang]} />
    </>
  );
}

function CorrectionSheet({ id }: { id: string }) {
  const copy = useCopy().library.correction;
  const lang = useLang();
  const c = CORRECTIONS.find((x) => x.id === id);
  if (!c) return null;
  return (
    <>
      <Heading>{c.title[lang]}</Heading>
      <p className={css.aside}>
        {c.id}, {new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(c.date))}, v{c.version}
      </p>
      <Block title={copy.before}><p><Rich text={c.before[lang]} /></p></Block>
      <Block title={copy.after}><p><Rich text={c.after[lang]} /></p></Block>
      <Block title={copy.why}><p><Rich text={c.why[lang]} /></p></Block>
      <Block title={copy.impact}><p><Rich text={c.impact[lang]} /></p></Block>
      <Block title={copy.sources}><SourceLinks ids={c.sources} /></Block>
      <Block title={copy.tests}>
        {c.tests.length > 0 ? <ul className={css.tests}>{c.tests.map((t) => <li key={t}>{t}</li>)}</ul> : <p>{copy.none}</p>}
      </Block>
      <ReportButton about={`${c.id}, ${c.title[lang]}`} />
    </>
  );
}

function AssetSheet({ id }: { id: string }) {
  const all = useCopy().library;
  const copy = all.asset;
  const lang = useLang();
  const a = ASSETS.find((x) => x.id === id);
  if (!a) return null;
  return (
    <>
      <Heading>{a.title[lang]}</Heading>
      <Facts
        rows={[
          [copy.author, a.author],
          [copy.origin, a.origin[lang]],
          [copy.version, a.version ?? all.source.unknown],
          [copy.license, a.license[lang]],
          [copy.changes, a.changes[lang]],
        ]}
      />
      <Points title={copy.duties} items={a.duties} />
      <Points title={copy.open} items={a.open} />
      {a.source && (
        <Block title={all.correction.sources}>
          <SourceLinks ids={[a.source]} />
        </Block>
      )}
      {!a.shipped && <p className={css.aside}>{copy.notShipped}</p>}
      <ReportButton about={a.title[lang]} />
    </>
  );
}

function MethodSheet({ id }: { id: string }) {
  const lang = useLang();
  const m = METHODS.find((x) => x.id === id);
  if (!m) return null;
  return (
    <>
      <Heading>{m.title[lang]}</Heading>
      {m.paragraphs.map((p) => (
        <p key={p.en} className={css.paragraph}>
          {p[lang]}
        </p>
      ))}
    </>
  );
}

export function Sheet({ view }: { view: SheetView }) {
  return (
    <article className={css.sheet}>
      {view.kind === 'source' ? <SourceSheet id={view.id} />
      : view.kind === 'model' ? <ModelSheet id={view.id} />
      : view.kind === 'correction' ? <CorrectionSheet id={view.id} />
      : view.kind === 'asset' ? <AssetSheet id={view.id} />
      : <MethodSheet id={view.id} />}
    </article>
  );
}
