import { Copy, Download } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { sign } from '@/core/audio/signs';
import { MODULES } from '@/core/modules/registry';
import { BUILD, VERSION } from '@/core/version';
import { useCopy } from '@/i18n';
import { natureName, NATURES, writeReport, type Nature } from '@/knowledge/report';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import css from './library.module.css';
import { Heading } from './OpenKnowledge';

/** Prepares a report on this device. Nothing leaves it: there is no address to send it to yet. */
export function ReportForm({ about: initial }: { about: string }) {
  const { library, modules } = useCopy();
  const copy = library.report;
  const lang = useSettings((s) => s.language);
  const active = useSession((s) => s.activeModule);
  const [module, setModule] = useState(modules.items[active][0] ?? 'AETHER');
  const [about, setAbout] = useState(initial);
  const [nature, setNature] = useState<Nature>('science');
  const [description, setDescription] = useState('');
  const [reference, setReference] = useState('');
  const [outcome, setOutcome] = useState('');
  const preview = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  const text = writeReport({ module, about, nature, description, reference, version: BUILD.commit ? `${VERSION}, commit ${BUILD.commit}` : VERSION, language: lang });
  const change = <T,>(set: (value: T) => void) => (value: T): void => {
    set(value);
    setOutcome('');
  };
  const toClipboard = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      setOutcome(copy.copied);
      sign('confirm');
    } catch {
      preview.current?.select();
      setOutcome(copy.copyFailed);
    }
  };
  const toFile = (): void => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `aether-${VERSION}-${lang === 'fr' ? 'signalement' : 'report'}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setOutcome(copy.saved);
    sign('confirm');
  };
  return (
    <form className={css.form} onSubmit={(e) => e.preventDefault()}>
      <Heading>{copy.title}</Heading>
      <p className={css.lead}>{copy.lead}</p>
      <label htmlFor={`${id}m`}>{copy.module}</label>
      <select id={`${id}m`} value={module} onChange={(e) => change(setModule)(e.target.value)}>
        {MODULES.filter((m) => m.load).map((m) => (
          <option key={m.id}>{modules.items[m.id][0]}</option>
        ))}
        <option>{copy.common}</option>
      </select>
      <label htmlFor={`${id}a`}>{copy.about}</label>
      <input id={`${id}a`} type="text" value={about} onChange={(e) => change(setAbout)(e.target.value)} />
      <label htmlFor={`${id}n`}>{copy.nature}</label>
      <select id={`${id}n`} value={nature} onChange={(e) => change(setNature)(e.target.value as Nature)}>
        {NATURES.map((n) => (
          <option key={n} value={n}>
            {natureName(n, lang)}
          </option>
        ))}
      </select>
      <label htmlFor={`${id}d`}>{copy.description}</label>
      <textarea id={`${id}d`} rows={4} value={description} onChange={(e) => change(setDescription)(e.target.value)} />
      <label htmlFor={`${id}r`}>{copy.reference}</label>
      <input id={`${id}r`} type="text" value={reference} onChange={(e) => change(setReference)(e.target.value)} />
      <label htmlFor={`${id}p`}>{copy.preview}</label>
      <textarea id={`${id}p`} ref={preview} rows={11} readOnly value={text} />
      <div className={css.formActions}>
        <Button tone="main" onClick={() => void toClipboard()}>
          <Copy aria-hidden />
          {copy.copy}
        </Button>
        <Button onClick={toFile}>
          <Download aria-hidden />
          {copy.save}
        </Button>
      </div>
      <p role="status" className={css.outcome}>
        {outcome}
      </p>
    </form>
  );
}
