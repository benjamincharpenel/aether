import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Controls';
import { APP_SHORTCUTS, keyName } from '@/hooks/shortcuts';
import { usePointerKind } from '@/hooks/usePointerKind';
import { useCopy } from '@/i18n';
import { useGuide } from '@/stores/guide';
import { useModules } from '@/stores/modules';
import { closeOverlay } from '@/stores/navigation';
import { useSettings } from '@/stores/settings';
import { Dialog } from './Dialog';
import css from './shell.module.css';

/** Replay of the first steps and advice, shared by the help and the settings. */
export function GuideSettings() {
  const copy = useCopy().help;
  const tipsOn = useGuide((s) => s.tipsOn);
  const { setTips, replay } = useGuide.getState();
  return (
    <>
      <Button
        onClick={() => {
          closeOverlay();
          replay();
        }}
      >
        <RotateCcw aria-hidden />
        {copy.replay}
      </Button>
      <Toggle label={copy.tips} hint={copy.tipsHint} checked={tipsOn} onChange={setTips} />
    </>
  );
}

function Rows({ rows, keys = false }: { rows: readonly (readonly string[])[]; keys?: boolean }) {
  return (
    <dl className={css.keys}>
      {rows.map(([key, action]) => (
        <div key={key}>
          <dt>{keys ? <kbd>{key}</kbd> : key}</dt>
          <dd>{action}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Gestures of the device in use, then every shortcut, read from the table the keyboard obeys. */
export function HelpDialog() {
  const copy = useCopy().help;
  const lang = useSettings((s) => s.language);
  const kind = usePointerKind();
  const own = useModules((s) => s.load.bundle?.shortcuts ?? []);
  const groups = (['navigate', 'camera', 'scene', 'comfort'] as const).map((group) => ({
    group,
    rows: (group === 'scene' ? own : APP_SHORTCUTS.filter((s) => s.group === group && !s.silent)).map((s) => [keyName(s, lang), s.label[lang]]),
  }));
  return (
    <Dialog title={copy.title} closeLabel={copy.close}>
      <div className={css.settings} data-scroll>
        <section>
          <h3>{copy.gestures}</h3>
          <Rows rows={copy[kind]} />
          <GuideSettings />
        </section>
        <section>
          <h3>{copy.keyboard}</h3>
          <Rows rows={[copy.escape]} keys />
          {groups.map(({ group, rows }) => (
            <div key={group}>
              <h4>{copy.groups[group]}</h4>
              <Rows rows={rows} keys />
            </div>
          ))}
        </section>
      </div>
    </Dialog>
  );
}
