/**
 * Procedural ambience, synthesised with the Web Audio API: a low drone, a filtered noise bed and a
 * generated reverberation. ARTISTIC: sound does not travel through the vacuum of space.
 */
export class AmbientEngine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private tone: BiquadFilterNode | null = null;
  private rumble: GainNode | null = null;
  private suspendTimer: ReturnType<typeof setTimeout> | undefined;

  /** Must be called from a user gesture the first time. */
  async start(volume: number): Promise<void> {
    clearTimeout(this.suspendTimer);
    const context = this.context ?? this.build();
    await context.resume();
    this.setVolume(volume, 2.5);
  }

  stop(): void {
    this.setVolume(0, 0.8);
    this.suspendTimer = setTimeout(() => void this.context?.suspend(), 3000);
  }

  setVolume(volume: number, seconds = 0.2): void {
    if (!this.context || !this.master) return;
    this.master.gain.setTargetAtTime(volume * volume * 0.5, this.context.currentTime, seconds / 3);
  }

  /** 0 far away, 1 close to the horizon: opens the filter and raises the low end. */
  setProximity(p: number): void {
    if (!this.context || !this.tone || !this.rumble) return;
    const now = this.context.currentTime;
    this.tone.frequency.setTargetAtTime(170 + 620 * p * p, now, 0.6);
    this.rumble.gain.setTargetAtTime(0.1 + 0.5 * p, now, 0.6);
  }

  dispose(): void {
    clearTimeout(this.suspendTimer);
    void this.context?.close();
    this.context = null;
    this.master = null;
  }

  private build(): AudioContext {
    const ctx = new AudioContext({ latencyHint: 'playback' });
    const master = new GainNode(ctx, { gain: 0 });
    const limiter = new DynamicsCompressorNode(ctx, { threshold: -14, ratio: 6 });
    master.connect(limiter).connect(ctx.destination);

    const reverb = new ConvolverNode(ctx, { buffer: impulse(ctx, 6) });
    const wet = new GainNode(ctx, { gain: 0.7 });
    reverb.connect(wet).connect(master);

    const tone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 240, Q: 0.4 });
    tone.connect(master);
    tone.connect(reverb);

    // Drone: a low D with its fifth and octaves, slowly beating.
    const voices: [number, OscillatorType, number, number][] = [
      [36.71, 'sine', 0.34, 0.031],
      [55.0, 'triangle', 0.13, 0.047],
      [73.42, 'sawtooth', 0.035, 0.023],
      [110.3, 'sine', 0.045, 0.061],
      [146.6, 'triangle', 0.022, 0.017],
    ];
    for (const [frequency, type, level, rate] of voices) {
      const osc = new OscillatorNode(ctx, { type, frequency });
      const gain = new GainNode(ctx, { gain: level });
      const lfo = new OscillatorNode(ctx, { frequency: rate });
      const depth = new GainNode(ctx, { gain: level * 0.6 });
      const detune = new GainNode(ctx, { gain: 5 });
      lfo.connect(depth).connect(gain.gain);
      lfo.connect(detune).connect(osc.detune);
      osc.connect(gain).connect(tone);
      osc.start();
      lfo.start();
    }

    const noise = new AudioBufferSourceNode(ctx, { buffer: brownNoise(ctx, 12), loop: true });
    const low = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 95, Q: 0.8 });
    const rumble = new GainNode(ctx, { gain: 0.2 });
    noise.connect(low).connect(rumble).connect(master);
    const airBand = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 900, Q: 0.7 });
    const air = new GainNode(ctx, { gain: 0.05 });
    noise.connect(airBand).connect(air).connect(reverb);
    noise.start();

    this.context = ctx;
    this.master = master;
    this.tone = tone;
    this.rumble = rumble;
    return ctx;
  }
}

function brownNoise(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(seconds * ctx.sampleRate);
  const fade = Math.floor(ctx.sampleRate * 0.5);
  const buffer = new AudioBuffer({ length, numberOfChannels: 2, sampleRate: ctx.sampleRate });
  for (let c = 0; c < 2; c++) {
    const raw = new Float32Array(length + fade);
    let last = 0;
    for (let i = 0; i < raw.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      raw[i] = last * 3.2;
    }
    // The start is cross-faded with what follows the end, so that the loop has no click.
    const data = buffer.getChannelData(c);
    for (let i = 0; i < length; i++) {
      const k = Math.min(1, i / fade);
      data[i] = (raw[i] ?? 0) * k + (k < 1 ? (raw[length + i] ?? 0) * (1 - k) : 0);
    }
  }
  return buffer;
}

function impulse(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(seconds * ctx.sampleRate);
  const buffer = new AudioBuffer({ length, numberOfChannels: 2, sampleRate: ctx.sampleRate });
  for (let c = 0; c < 2; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp((-5.5 * i) / length);
  }
  return buffer;
}
