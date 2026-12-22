import { MODULES } from '@/core/modules/registry';
import { useCopy } from '@/i18n';
import { useModules } from '@/stores/modules';
import { closeOverlay, goToVista } from '@/stores/navigation';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { Dialog } from './Dialog';
import css from './shell.module.css';

/** Where to go: chosen views of the current place, then the other places. */
export function ModuleIndex() {
  const { modules: copy, places, nav } = useCopy();
  const lang = useSettings((s) => s.language);
  const vistas = useModules((s) => s.load.bundle?.vistas ?? []);
  const { activeModule, set } = useSession();
  return (
    <Dialog title={nav.explore.name} closeLabel={copy.close} wide>
      <div className={css.explore}>
        <section aria-label={places.here}>
          <h3>{places.here}</h3>
          <div className={css.vistas}>
            {vistas.map((v, i) => (
              <button key={v.name.en} type="button" onClick={() => goToVista(i)}>
                {v.name[lang]}
              </button>
            ))}
          </div>
        </section>
        <section aria-label={places.modules}>
          <h3>{places.modules}</h3>
          <ul className={css.modules}>
            {MODULES.map(({ id, load }) => {
              const [name, tagline] = copy.items[id];
              const active = id === activeModule;
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={css.module}
                    disabled={!load}
                    aria-current={active || undefined}
                    onClick={() => {
                      set({ activeModule: id });
                      closeOverlay();
                    }}
                  >
                    <span className={css.moduleName}>{name}</span>
                    <span className={css.moduleTagline}>{tagline}</span>
                    <span className={css.moduleStatus}>{!load ? copy.unavailable : active ? copy.current : ''}</span>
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
