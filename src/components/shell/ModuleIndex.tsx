import { ArrowRight } from 'lucide-react';
import { MODULES } from '@/core/modules/registry';
import { useCopy } from '@/i18n';
import { useModules } from '@/stores/modules';
import { closeOverlay, goToVista } from '@/stores/navigation';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { Dialog } from './Dialog';
import css from './explore.module.css';
import { ModuleArt } from './ModuleArt';

/**
 * The catalogue of destinations. First the place one is in and its viewpoints, one touch away;
 * then the journeys to come, drawn and never photographed, since they do not exist yet.
 */
export function ModuleIndex() {
  const { modules: copy, places, nav } = useCopy();
  const lang = useSettings((s) => s.language);
  const bundle = useModules((s) => s.load.bundle);
  const { activeModule, set } = useSession();
  const open = MODULES.filter((m) => m.load);
  const coming = MODULES.filter((m) => !m.load);
  return (
    <Dialog title={nav.explore.name} closeLabel={copy.close} wide>
      <div className={css.catalogue}>
        <ul className={css.open} aria-label={places.open}>
          {open.map(({ id }) => {
            const [name, tagline] = copy.items[id];
            const here = id === activeModule;
            return (
              <li key={id}>
                <button
                  type="button"
                  className={css.hero}
                  aria-current={here || undefined}
                  onClick={() => {
                    set({ activeModule: id });
                    closeOverlay();
                  }}
                >
                  {bundle && <img src={bundle.pictures.cover} alt="" width="1280" height="640" />}
                  <span className={css.heroText}>
                    <span className={css.status}>{here ? copy.current : copy.available}</span>
                    <span className={css.name}>{name}</span>
                    {/* An evocative line sets the mood; the plain one below says what the place is about. */}
                    {copy.evoke[id] && <span className={css.tagline}>{copy.evoke[id]}</span>}
                    <span className={css.subject}>{tagline}</span>
                    <span className={css.go}>
                      {here ? copy.back : copy.go}
                      <ArrowRight aria-hidden />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <section aria-label={places.here}>
          <h3>{places.here}</h3>
          <p className={css.sub}>{places.hereNote}</p>
          <div className={css.vistas}>
            {bundle?.vistas.map((v, i) => (
              <button key={v.name.en} type="button" onClick={() => goToVista(i)}>
                <img src={bundle.pictures.vistas[i]} alt="" width="480" height="300" loading="lazy" />
                <span>{v.name[lang]}</span>
              </button>
            ))}
          </div>
        </section>

        <section aria-label={places.coming}>
          <h3>{places.coming}</h3>
          <p className={css.sub}>{places.comingNote}</p>
          <ul className={css.coming}>
            {coming.map(({ id }) => {
              const [name, tagline] = copy.items[id];
              return (
                <li key={id}>
                  <button type="button" className={css.card} disabled>
                    <ModuleArt id={id} />
                    <span className={css.cardText}>
                      <span className={css.name}>{name}</span>
                      <span className={css.tagline}>{tagline}</span>
                      <span className={css.status}>{copy.unavailable}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </Dialog>
  );
}
