import { MODULES } from '@/core/modules/registry';
import { useCopy } from '@/i18n';
import { useSession } from '@/stores/session';
import { Dialog } from './Dialog';
import css from './shell.module.css';

export function ModuleIndex() {
  const copy = useCopy().modules;
  const { activeModule, set } = useSession();
  return (
    <Dialog title={copy.title} closeLabel={copy.close} wide>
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
                onClick={() => set({ activeModule: id, overlay: null })}
              >
                <span className={css.moduleName}>{name}</span>
                <span className={css.moduleTagline}>{tagline}</span>
                <span className={css.moduleStatus}>{!load ? copy.unavailable : active ? copy.current : ''}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}
