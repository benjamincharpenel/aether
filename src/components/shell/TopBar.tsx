import { CircleHelp, Maximize, Minimize, Settings, Volume2, VolumeX } from 'lucide-react';
import { IconButton } from '@/components/ui/Controls';
import { Wordmark } from '@/components/ui/Wordmark';
import { returnToIntro } from '@/stores/journey';
import { toggleFullscreen, useFullscreen } from '@/hooks/useFullscreen';
import { useCopy } from '@/i18n';
import { openOverlay } from '@/stores/navigation';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { IntentNav } from './IntentNav';
import css from './shell.module.css';

export function TopBar() {
  const copy = useCopy();
  const { activeModule, soundOn, set } = useSession();
  const language = useSettings((s) => s.language);
  const setSettings = useSettings((s) => s.set);
  const fullscreen = useFullscreen();
  return (
    <header className={css.topBar}>
      <div className={css.identity}>
        <button type="button" className={css.home} onClick={returnToIntro} aria-label={copy.top.home} title={copy.top.home}>
          <Wordmark weight={3} />
        </button>
        <span className={css.placeTitle}>{copy.modules.items[activeModule][0]}</span>
      </div>
      <IntentNav />
      <div className={css.utilities}>
        <button
          type="button"
          className={css.language}
          aria-label={`FR EN, ${copy.top.language}`}
          title={copy.top.language}
          onClick={() => setSettings({ language: language === 'fr' ? 'en' : 'fr' })}
        >
          <span data-on={language === 'fr'}>FR</span>{' '}
          <span data-on={language === 'en'}>EN</span>
        </button>
        <IconButton label={soundOn ? copy.top.soundOff : copy.top.soundOn} shortcut="S" pressed={soundOn} onClick={() => set({ soundOn: !soundOn })}>
          {soundOn ? <Volume2 /> : <VolumeX />}
        </IconButton>
        {fullscreen.supported && (
          <IconButton label={fullscreen.active ? copy.top.exitFullscreen : copy.top.fullscreen} shortcut="F" onClick={toggleFullscreen}>
            {fullscreen.active ? <Minimize /> : <Maximize />}
          </IconButton>
        )}
        <IconButton label={copy.help.open} shortcut="?" tip="below-end" onClick={() => openOverlay('help')}>
          <CircleHelp />
        </IconButton>
        <IconButton label={copy.top.settings} tip="below-end" guide="settings" onClick={() => openOverlay('settings')}>
          <Settings />
        </IconButton>
      </div>
    </header>
  );
}
