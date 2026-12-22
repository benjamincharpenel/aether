import { ChevronDown, EyeOff, Maximize, Minimize, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { IconButton } from '@/components/ui/Controls';
import { Wordmark } from '@/components/ui/Wordmark';
import { returnToIntro } from '@/stores/journey';
import { toggleFullscreen, useFullscreen } from '@/hooks/useFullscreen';
import { useCopy } from '@/i18n';
import { toggleAtlas } from '@/stores/atlas';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import css from './shell.module.css';

export function TopBar() {
  const copy = useCopy();
  const { activeModule, soundOn, overlay, panelOpen, panelView, set } = useSession();
  const language = useSettings((s) => s.language);
  const setSettings = useSettings((s) => s.set);
  const fullscreen = useFullscreen();
  return (
    <header className={css.topBar}>
      <nav className={css.identity}>
        <button type="button" className={css.home} onClick={returnToIntro} aria-label={copy.top.home} title={copy.top.home}>
          <Wordmark weight={3} />
        </button>
        <button
          type="button"
          className={css.moduleButton}
          aria-label={`${copy.top.modules} (${copy.modules.items[activeModule][0]})`}
          aria-expanded={overlay === 'modules'}
          onClick={() => set({ overlay: 'modules' })}
        >
          {copy.modules.items[activeModule][0]}
          <ChevronDown aria-hidden />
        </button>
        <button type="button" className={css.atlasButton} aria-pressed={panelOpen && panelView === 'atlas'} title={copy.atlas.open} onClick={toggleAtlas}>
          {copy.atlas.title}
        </button>
      </nav>
      <div className={css.utilities}>
        <button
          type="button"
          className={css.language}
          aria-label={copy.top.language}
          title={copy.top.language}
          onClick={() => setSettings({ language: language === 'fr' ? 'en' : 'fr' })}
        >
          <span data-on={language === 'fr'}>FR</span>
          <span data-on={language === 'en'}>EN</span>
        </button>
        <IconButton label={soundOn ? copy.top.soundOff : copy.top.soundOn} onClick={() => set({ soundOn: !soundOn })}>
          {soundOn ? <Volume2 /> : <VolumeX />}
        </IconButton>
        <IconButton label={copy.top.settings} onClick={() => set({ overlay: 'settings' })}>
          <SlidersHorizontal />
        </IconButton>
        {fullscreen.supported && (
          <IconButton label={fullscreen.active ? copy.top.exitFullscreen : copy.top.fullscreen} onClick={toggleFullscreen}>
            {fullscreen.active ? <Minimize /> : <Maximize />}
          </IconButton>
        )}
        <IconButton label={copy.top.hide} onClick={() => set({ interfaceVisible: false })}>
          <EyeOff />
        </IconButton>
      </div>
    </header>
  );
}
