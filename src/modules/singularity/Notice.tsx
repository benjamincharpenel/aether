import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { Button } from '@/components/ui/Button';
import { formatNumber } from '@/i18n/format';
import css from './Annotations.module.css';
import { endComparison } from './compare';
import { useSingularityCopy } from './content';
import { leaveExperience, useExperience } from './experience';
import { useComparison, useSingularity } from './store';

/** What is on screen when it is not what was chosen, and the way back: a comparison first, then an experiment. */
export function Notice() {
  const { compare, experience, questions } = useSingularityCopy();
  const lang = useSettings((s) => s.language);
  const how = useComparison((s) => s.how);
  const running = useExperience((s) => s.running);
  const chosen = useSingularity((s) => s.spin);
  const { interfaceVisible, panelOpen, overlay } = useSession();
  const visible = interfaceVisible && overlay === null;
  const value = `${chosen > 0 ? '+' : ''}${formatNumber(chosen, lang, 3)}`;
  return (
    <div className={css.notice} data-panel={panelOpen}>
      <p role="status">
        {how && visible && (
          <>
            <strong>{compare.shown}</strong> <span className={css.more}>{compare.same}</span>
          </>
        )}
        {!how && running && visible && (
          <>
            <strong className={css.lent}>{experience.running}</strong> <span className={css.more}>· {questions[running]}</span>
          </>
        )}
      </p>
      {how === 'kept' && visible && <Button onClick={endComparison}>{compare.back.replace('{v}', value)}</Button>}
      {!how && running && visible && <Button onClick={leaveExperience}>{experience.leave}</Button>}
    </div>
  );
}
