import { motion } from 'framer-motion';
import { Compass, Eye, FlaskConical, Lightbulb } from 'lucide-react';
import type { ReactNode } from 'react';
import { PLATE } from '@/components/ui/Controls';
import ui from '@/components/ui/ui.module.css';
import { useCopy } from '@/i18n';
import { enterContemplation, openOverlay, toggleSection } from '@/stores/navigation';
import { useSession } from '@/stores/session';
import css from './shell.module.css';

interface ItemProps {
  name: string;
  description: string;
  label?: string;
  shortcut: string;
  icon: ReactNode;
  guide: string;
  active?: boolean;
  onClick: () => void;
}

function Item({ name, description, label, shortcut, icon, guide, active, onClick }: ItemProps) {
  return (
    <button
      type="button"
      className={`${css.intent} ${ui.iconButton}`}
      aria-label={label ?? name}
      aria-pressed={active}
      data-guide={guide}
      onClick={onClick}
    >
      {active && <motion.span layoutId="intent" className={css.intentPlate} transition={PLATE} aria-hidden />}
      <span className={css.intentIcon} aria-hidden>
        {icon}
      </span>
      <span className={css.intentName}>{name}</span>
      <span className={ui.tip} data-side="below" aria-hidden>
        {description}
        <kbd>{shortcut}</kbd>
      </span>
    </button>
  );
}

/**
 * The four things one can want here, in words: explore, understand, experiment, contemplate. In
 * the bar on large screens, under the thumb on small ones.
 */
export function IntentNav() {
  const { nav, top, modules } = useCopy();
  const { activeModule, panelOpen, section, overlay } = useSession();
  const place = modules.items[activeModule][0];
  const experimenting = panelOpen && section === 'experiment';
  return (
    <nav className={css.intents} aria-label={nav.label} data-guide="nav">
      <Item
        name={nav.explore.name}
        description={nav.explore.hint}
        label={`${nav.explore.name}. ${top.modules} (${place})`}
        shortcut="G"
        icon={<Compass />}
        guide="explore"
        active={overlay === 'modules'}
        onClick={() => openOverlay('modules')}
      />
      <Item
        name={nav.understand.name}
        description={nav.understand.hint}
        shortcut="I"
        icon={<Lightbulb />}
        guide="understand"
        active={panelOpen && !experimenting}
        onClick={() => toggleSection(panelOpen && !experimenting ? section : 'observe')}
      />
      <Item
        name={nav.experiment.name}
        description={nav.experiment.hint}
        shortcut="E"
        icon={<FlaskConical />}
        guide="experiment"
        active={experimenting}
        onClick={() => toggleSection('experiment')}
      />
      <Item
        name={nav.contemplate.name}
        description={nav.contemplate.hint}
        shortcut="C"
        icon={<Eye />}
        guide="contemplate"
        onClick={enterContemplation}
      />
    </nav>
  );
}
