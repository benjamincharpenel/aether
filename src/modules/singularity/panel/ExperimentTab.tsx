import { RotateCcw } from 'lucide-react';
import { SizeFigure } from '@/components/knowledge/Figures';
import { Comparisons, MeasureRow, Quantity } from '@/components/knowledge/Quantity';
import { Explain } from '@/components/knowledge/Explain';
import { LightPicker } from '@/components/shell/LightPicker';
import { EvidenceMark } from '@/components/ui/EvidenceMark';
import { Button } from '@/components/ui/Button';
import { Slider, Toggle } from '@/components/ui/Controls';
import { G, G_STANDARD, GM_SUN } from '@/core/physics/constants';
import { useCopy } from '@/i18n';
import { Rich } from '@/components/ui/Rich';
import type { EntryId } from '@/knowledge/atlas/types';
import { formatMeasure, type Measure } from '@/knowledge/measure';
import { useLevel, useSettings } from '@/stores/settings';
import { useSingularityCopy } from '../content';
import { derive, MASS_PRESETS } from '../derived';
import { useActiveSpin } from '../engine';
import { DEFAULT_PARAMS, RANGES, useSingularity, type EffectParams, type OverlayParams } from '../store';
import { forgetExperience } from '../experience';
import { Dragging } from './Dragging';
import css from './panel.module.css';
import { Rotation } from './Rotation';

type SliderKey = Exclude<keyof typeof RANGES, 'spin' | 'innerRadius'>;
const EFFECTS: readonly (keyof EffectParams)[] = ['lensing', 'doppler', 'redshift'];
const OVERLAYS: readonly (keyof OverlayParams)[] = ['labels', 'guides', 'grid'];
const VISUAL: readonly SliderKey[] = ['temperature', 'contrast', 'opacity', 'exposure', 'bloom', 'stars'];

/** Entries that explain the parameters. Purely visual settings have none. */
const EXPLAINED: Partial<Record<SliderKey, EntryId>> = {
  mass: 'solarMass',
  eddington: 'eddingtonLimit',
  outerRadius: 'accretionDisk',
  temperature: 'blackbody',
};

export function ExperimentTab() {
  const lang = useSettings((s) => s.language);
  const words = useLevel() === 'discovery';
  const { light } = useCopy().settings;
  const { experiment: copy, bands } = useSingularityCopy();
  const params = useSingularity();
  const { set, paused } = params;
  const a = useActiveSpin();
  const d = derive(params, a);

  const radius = (v: number): Measure => ({ aspect: 'radius', si: v * d.rs, unit: 'schwarzschildRadius', unitSize: d.rs, decimals: 2 });
  const share = (v: number): Measure => ({ aspect: 'share', si: Number(v.toPrecision(2)) });
  const mass = (v: number): Measure => ({ aspect: 'mass', si: (v * GM_SUN) / G });
  const measures: Record<SliderKey, (v: number) => Measure> = {
    mass,
    eddington: share,
    outerRadius: (v) => ({ ...radius(v), decimals: 1 }),
    temperature: (v) => ({ aspect: 'temperature', si: Math.round(v / 100) * 100 }),
    timeRate: (v) => ({ aspect: 'multiple', si: Number((v * d.timeUnit).toPrecision(2)) }),
    contrast: share,
    opacity: share,
    exposure: share,
    bloom: share,
    stars: share,
  };
  const slider = (key: SliderKey, log = false) => {
    const measure = measures[key](params[key]);
    const { label, hint } = copy.controls[key];
    const entry = EXPLAINED[key];
    const stopped = key === 'timeRate' && paused;
    return (
      <Slider
        key={key}
        label={label}
        labelNode={entry && <Explain entry={entry}>{label}</Explain>}
        valueNode={stopped ? undefined : <Quantity measure={measure} />}
        hint={hint}
        value={params[key]}
        range={RANGES[key]}
        display={stopped ? copy.paused : formatMeasure(measure, lang, words)}
        log={log}
        onChange={(v) => set({ [key]: v })}
      />
    );
  };
  const toggle = (key: keyof EffectParams | keyof OverlayParams) => (
    <Toggle
      key={key}
      label={copy.controls[key].label}
      hint={copy.controls[key].hint}
      checked={params[key]}
      onChange={(v) => set({ [key]: v })}
    />
  );
  const untouched = (Object.keys(DEFAULT_PARAMS) as (keyof typeof DEFAULT_PARAMS)[]).every((k) => params[k] === DEFAULT_PARAMS[k]);
  const isSgr = params.mass === MASS_PRESETS[1].mass;
  const diameter: Measure = { aspect: 'diameter', si: 2 * d.rs };

  return (
    <>
      <section className={css.group}>
        <h3 className={css.groupTitle}>{copy.effects}</h3>
        <p className={css.note}>{copy.effectsNote}</p>
        {EFFECTS.map(toggle)}
        <div role="status">
          {EFFECTS.filter((e) => !params[e]).map((e) => <p key={e} className={`${css.note} ${css.caution}`}>{copy.effectsOff[e]}</p>)}
          {EFFECTS.some((e) => !params[e]) && <p className={css.note}>{copy.effectsMeasures}</p>}
        </div>
      </section>

      <section className={css.group}>
        <h3 className={css.groupTitle}>{copy.physical}</h3>
        <p className={css.note}>{copy.physicalNote}</p>
        <Rotation />
        {toggle('dragging')}
        {params.dragging && <Dragging />}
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
        <Comparisons measure={mass(params.mass)} />
        <p className={css.note}>{copy.massNote}</p>
        {slider('eddington', true)}
        {!d.thinDiskValid && <p className={`${css.note} ${css.caution}`}>{copy.thinDiskWarning}</p>}
        {isSgr && <p className={css.note}>{copy.sgrNote}</p>}
        <Slider
          label={copy.controls.innerRadius.label}
          labelNode={<Explain entry="isco">{copy.controls.innerRadius.label}</Explain>}
          valueNode={<Quantity measure={radius(d.edge)} />}
          hint={copy.controls.innerRadius.hint}
          value={d.edge}
          range={[d.limit, RANGES.innerRadius[1]]}
          display={formatMeasure(radius(d.edge), lang, words)}
          // Pushed against its lower end, the edge is meant to stay there, wherever rotation puts it.
          onChange={(v) => set(v <= d.limit * 1.001 ? { edgeFollows: true } : { edgeFollows: false, innerRadius: v })}
        />
        <Toggle label={copy.follow.label} hint={copy.follow.hint} checked={params.edgeFollows} onChange={(on) => set(on ? { edgeFollows: true } : { edgeFollows: false, innerRadius: d.edge })} />
        {d.held && (
          <p role="status" className={`${css.note} ${css.caution}`}>
            <Rich text={copy.follow.held.replace('{asked}', formatMeasure(radius(params.innerRadius), lang, words)).replace('{applied}', formatMeasure(radius(d.edge), lang, words))} />
          </p>
        )}
        {d.edge > d.limit * 1.001 && <p className={css.note}>{copy.edgeNote}</p>}
        {slider('outerRadius')}
      </section>

      <section className={css.group}>
        <h3 className={css.groupTitle}>{copy.size}</h3>
        <SizeFigure diameter={diameter} />
      </section>

      <section className={css.group}>
        <h3 className={css.groupTitle}>{copy.computed}</h3>
        <p className={css.note}>{copy.computedNote}</p>
        <EvidenceMark kind="calculated" />
        <dl>
          <MeasureRow label={a === 0 ? copy.horizonDiameter : copy.horizonGirth} entry="eventHorizon" measure={diameter} compared />
          <MeasureRow label={copy.rs} entry="schwarzschildRadius" measure={{ aspect: 'radius', si: d.rs }} />
          <MeasureRow label={copy.period} entry="isco" measure={{ aspect: 'period', si: d.innerPeriod }} compared />
          <MeasureRow label={copy.temperature} entry="accretionDisk" measure={{ aspect: 'temperature', si: d.temperature }} compared />
          <MeasureRow label={copy.band} entry="electromagneticSpectrum">{bands[d.band]}</MeasureRow>
          <MeasureRow label={copy.luminosity} entry="eddingtonLimit" measure={{ aspect: 'power', si: d.luminosity }} compared />
          <MeasureRow label={copy.efficiency} entry="isco" measure={{ aspect: 'share', si: d.efficiency }} />
          {a !== 0 && <MeasureRow label={copy.horizonRadius} entry="eventHorizon" measure={radius(d.horizon)} />}
          {d.tide === null ? (
            <MeasureRow label={copy.tide} entry="tidalForces">{copy.notDefined}</MeasureRow>
          ) : (
            <MeasureRow label={copy.tide} entry="tidalForces" measure={{ aspect: 'acceleration', si: d.tide * G_STANDARD }} />
          )}
        </dl>
        {a !== 0 && <p className={css.note}>{copy.horizonNote}</p>}
        <EvidenceMark kind="hypothesis" />
        <dl>
          <MeasureRow label={copy.hawking} entry="hawkingRadiation" measure={{ aspect: 'temperature', si: d.hawking }} compared />
        </dl>
      </section>

      <section className={css.group}>
        <h3 className={css.groupTitle}>{copy.overlays}</h3>
        {OVERLAYS.map(toggle)}
      </section>

      <section className={css.group}>
        <h3 className={css.groupTitle}>{copy.visual}</h3>
        <p className={css.note}>{copy.visualNote}</p>
        <h4 className={`${css.subtitle} ${css.apart}`}>{light.title}</h4>
        <LightPicker />
        {slider('timeRate')}
        {VISUAL.map((key) => slider(key))}
        <Button disabled={untouched} onClick={() => { forgetExperience(); params.resetParams(); }}>
          <RotateCcw aria-hidden />
          {copy.reset}
        </Button>
      </section>
    </>
  );
}
