import { RotateCcw } from 'lucide-react';
import { DataRow, Slider, Toggle } from '@/components/ui/Controls';
import { Rich } from '@/components/ui/Rich';
import { EvidenceMark } from '@/components/ui/EvidenceMark';
import { formatDuration, formatFixed, formatLength, formatNumber, formatPercent, formatTemperature } from '@/i18n/format';
import { useSettings } from '@/stores/settings';
import { useSingularityCopy } from '../content';
import { derive, MASS_PRESETS } from '../derived';
import { RANGES, useSingularity, type EffectParams, type OverlayParams } from '../store';
import css from './panel.module.css';

type SliderKey = keyof typeof RANGES;
const EFFECTS: readonly (keyof EffectParams)[] = ['lensing', 'doppler', 'redshift'];
const OVERLAYS: readonly (keyof OverlayParams)[] = ['labels', 'guides', 'grid'];
const VISUAL: readonly SliderKey[] = ['temperature', 'contrast', 'opacity', 'exposure', 'bloom', 'stars'];

export function ExperimentTab() {
  const lang = useSettings((s) => s.language);
  const { experiment: copy, bands } = useSingularityCopy();
  const params = useSingularity();
  const { set, paused } = params;
  const d = derive(params);

  const show: Record<SliderKey, (v: number) => string> = {
    mass: (v) => `${formatNumber(v, lang)} M☉`,
    eddington: (v) => formatPercent(v, lang, 2),
    innerRadius: (v) => `${formatFixed(v, lang, 1)} r_s`,
    outerRadius: (v) => `${formatFixed(v, lang, 1)} r_s`,
    temperature: (v) => formatTemperature(Math.round(v / 100) * 100, lang),
    timeRate: (v) => (paused ? copy.paused : `× ${formatNumber(v * d.timeUnit, lang, 2)}`),
    contrast: (v) => formatPercent(v, lang, 2),
    opacity: (v) => formatPercent(v, lang, 2),
    exposure: (v) => formatPercent(v, lang, 2),
    bloom: (v) => formatPercent(v, lang, 2),
    stars: (v) => formatPercent(v, lang, 2),
  };
  const slider = (key: SliderKey, log = false) => (
    <Slider
      key={key}
      label={copy.controls[key].label}
      hint={copy.controls[key].hint}
      value={params[key]}
      range={RANGES[key]}
      display={show[key](params[key])}
      log={log}
      onChange={(v) => set({ [key]: v })}
    />
  );
  const toggle = (key: keyof EffectParams | keyof OverlayParams) => (
    <Toggle
      key={key}
      label={copy.controls[key].label}
      hint={copy.controls[key].hint}
      checked={params[key]}
      onChange={(v) => set({ [key]: v })}
    />
  );
  const isSgr = params.mass === MASS_PRESETS[1].mass;

  return (
    <>
      <section className={css.group}>
        <h3 className={css.groupTitle}>{copy.effects}</h3>
        <p className={css.note}>{copy.effectsNote}</p>
        {EFFECTS.map(toggle)}
      </section>

      <section className={css.group}>
        <h3 className={css.groupTitle}>{copy.physical}</h3>
        <p className={css.note}>{copy.physicalNote}</p>
        {slider('mass', true)}
        <div className={css.presets} role="group" aria-label={copy.presets}>
          {MASS_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              className={css.preset}
              aria-pressed={params.mass === p.mass}
              onClick={() => set({ mass: p.mass })}
            >
              {p.name}
            </button>
          ))}
        </div>
        <p className={css.note}>{copy.massNote}</p>
        {slider('eddington', true)}
        {!d.thinDiskValid && <p className={`${css.note} ${css.caution}`}>{copy.thinDiskWarning}</p>}
        {isSgr && <p className={css.note}>{copy.sgrNote}</p>}
        {slider('innerRadius')}
        {slider('outerRadius')}
      </section>

      <section className={css.group}>
        <h3 className={css.groupTitle}>{copy.computed}</h3>
        <p className={css.note}>{copy.computedNote}</p>
        <EvidenceMark kind="calculated" />
        <dl>
          <DataRow label={copy.rs} value={formatLength(d.rs, lang)} />
          <DataRow label={copy.period} value={formatDuration(d.innerPeriod, lang)} />
          <DataRow label={copy.temperature} value={formatTemperature(d.temperature, lang)} />
          <DataRow label={copy.band} value={bands[d.band]} />
          <DataRow label={copy.tide} value={`${formatNumber(d.tide, lang)} g`} />
        </dl>
        <EvidenceMark kind="hypothesis" />
        <dl>
          <DataRow label={copy.hawking} value={formatTemperature(d.hawking, lang)} />
        </dl>
      </section>

      <section className={css.group}>
        <h3 className={css.groupTitle}>{copy.overlays}</h3>
        {OVERLAYS.map(toggle)}
      </section>

      <section className={css.group}>
        <h3 className={css.groupTitle}>{copy.visual}</h3>
        <p className={css.note}>
          <Rich text={copy.visualNote} />
        </p>
        {slider('timeRate')}
        {VISUAL.map((key) => slider(key))}
        <button type="button" className={css.action} onClick={params.resetParams}>
          <RotateCcw aria-hidden />
          {copy.reset}
        </button>
      </section>
    </>
  );
}
