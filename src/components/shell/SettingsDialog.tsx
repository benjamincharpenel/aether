import { CircleHelp } from 'lucide-react';
import { Pace } from '@/components/contemplation/Pace';
import { KnowledgeLinks } from '@/components/knowledge/Atlas';
import { LevelPicker } from '@/components/knowledge/LevelPicker';
import { Button } from '@/components/ui/Button';
import { DataRow, Segmented, Toggle } from '@/components/ui/Controls';
import { useCopy } from '@/i18n';
import { formatFixed } from '@/i18n/format';
import { REST_DELAYS, useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import { openOverlay } from '@/stores/navigation';
import { Dialog } from './Dialog';
import { GuideSettings } from './HelpDialog';
import { LightPicker } from './LightPicker';
import { ResetPreferences } from './ResetPreferences';
import { SoundSettings } from './SoundSettings';
import { VersionDetails } from './VersionMark';
import css from './shell.module.css';

const QUALITIES = ['auto', 'low', 'medium', 'high', 'ultra'] as const;
const MOTIONS = ['system', 'full', 'reduced'] as const;

export function SettingsDialog() {
  const { settings: copy, level: levels, help, contemplation, version } = useCopy();
  const { quality, motion, language, level, material, rest, set } = useSettings();
  const fps = useStage((s) => s.fps);
  const [w, h] = useStage((s) => s.resolution);
  return (
    <Dialog title={copy.title} closeLabel={copy.close}>
      <div className={css.settings} data-scroll>
        <section>
          <h3>{levels.label}</h3>
          <LevelPicker />
          <p className={css.note}>{levels.notes[level]}</p>
        </section>
        <section>
          <h3>{copy.graphics}</h3>
          <Segmented
            label={copy.graphics}
            value={quality}
            options={QUALITIES.map((value) => ({ value, label: copy.quality[value] }))}
            onChange={(value) => set({ quality: value })}
          />
          {quality === 'auto' && <p className={css.note}>{copy.autoNote}</p>}
          <dl>
            <DataRow label={copy.measured} value={`${formatFixed(fps, language, 0)} FPS`} />
            <DataRow label={copy.render} value={`${w} × ${h} px`} />
          </dl>
        </section>
        <section>
          <h3>{copy.light.title}</h3>
          <LightPicker />
        </section>
        <section>
          <Toggle
            label={copy.glass}
            hint={copy.glassNote}
            checked={material === 'glass'}
            onChange={(on) => set({ material: on ? 'glass' : 'light' })}
          />
        </section>
        <section>
          <h3>{copy.rest}</h3>
          <Segmented
            label={copy.rest}
            value={rest}
            options={REST_DELAYS.map((value) => ({ value, label: value === 'never' ? copy.restNever : `${value}\u00a0s` }))}
            onChange={(value) => set({ rest: value })}
          />
          <p className={css.note}>{copy.restNote}</p>
        </section>
        <section>
          <h3>{copy.motion}</h3>
          <Segmented
            label={copy.motion}
            value={motion}
            options={MOTIONS.map((value) => ({ value, label: copy.motions[value] }))}
            onChange={(value) => set({ motion: value })}
          />
        </section>
        <section>
          <h3>{copy.language}</h3>
          <Segmented
            label={copy.language}
            value={language}
            options={[
              { value: 'fr', label: 'Français' },
              { value: 'en', label: 'English' },
            ]}
            onChange={(value) => set({ language: value })}
          />
        </section>
        <SoundSettings />
        <section>
          <h3>{contemplation.pace.title}</h3>
          <Pace note />
        </section>
        <section>
          <div className={css.actions}>
            <Button onClick={() => openOverlay('help')}>
              <CircleHelp aria-hidden />
              {help.open}
            </Button>
          </div>
          <GuideSettings />
        </section>
        <ResetPreferences />
        <section>
          <h3>{copy.credits}</h3>
          <p className={css.note}>{copy.creditsText}</p>
          <KnowledgeLinks />
        </section>
        <section>
          <h3>{version.title}</h3>
          <VersionDetails />
        </section>
      </div>
    </Dialog>
  );
}
