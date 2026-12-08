import type { AmbientLayerId, IZefluxAudioEngine, LiveAudioFrame } from '../types/studio';

const EQ_FREQUENCIES_HZ = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000] as const;

// Lush studio ambient chord progression: Dm9 -> Bbmaj7 -> Fmaj9 -> Cadd9 (frequencies in Hz)
interface ChordVoicing {
  rootHz: number;
  notesHz: readonly number[];
  arpHz: readonly number[];
}

const STUDIO_PROGRESSION: readonly ChordVoicing[] = [
  {
    // D minor 9 (D2 sub, D3 F3 A3 C4 E4)
    rootHz: 73.42,
    notesHz: [146.83, 174.61, 220.0, 261.63, 329.63],
    arpHz: [329.63, 440.0, 523.25, 659.25],
  },
  {
    // Bb major 7 (Bb1 sub, Bb2 D3 F3 A3 C4)
    rootHz: 58.27,
    notesHz: [116.54, 146.83, 174.61, 220.0, 261.63],
    arpHz: [293.66, 349.23, 440.0, 587.33],
  },
  {
    // F major 9 (F2 sub, F3 A3 C4 E4 G4)
    rootHz: 87.31,
    notesHz: [174.61, 220.0, 261.63, 329.63, 392.0],
    arpHz: [349.23, 440.0, 523.25, 659.25],
  },
  {
    // C add9 (C2 sub, C3 E3 G3 B3 D4)
    rootHz: 65.41,
    notesHz: [130.81, 164.81, 196.0, 246.94, 293.66],
    arpHz: [329.63, 392.0, 493.88, 587.33],
  },
];

const CHORD_DURATION_SEC = 4.0;
const STEP_DURATION_SEC = 0.5; // 120 BPM eighth-note pulse

function clamp(v: number, min: number, max: number): number {
  return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;
}

function createVinylBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 4.5);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lp = lp * 0.94 + white * 0.06;
      // Warm gentle tape floor + sparse delicate vinyl dust pops
      let sample = lp * 0.14;
      const r = Math.random();
      if (r > 0.99945) {
        sample += (Math.random() * 2 - 1) * 0.62;
      } else if (r > 0.9982) {
        sample += (Math.random() * 2 - 1) * 0.16;
      }
      data[i] = sample;
    }
  }
  return buffer;
}

function createPinkRainBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 5.0);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    // Paul Kellet 7-pole pink noise filter
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
      // Gentle rain sheen swell
      const swell = 0.85 + 0.15 * Math.sin((i / length) * Math.PI * 4 + ch * 1.4);
      data[i] = pink * swell;
    }
  }
  return buffer;
}

function createBrownBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 5.0);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.6;
    }
    // Crossfade loop seam (last 2048 samples) for 100% click-free continuous rumble
    const fadeLen = Math.min(2048, Math.floor(length * 0.05));
    for (let i = 0; i < fadeLen; i++) {
      const k = i / fadeLen;
      data[length - fadeLen + i] = data[length - fadeLen + i] * (1 - k) + data[i] * k;
    }
  }
  return buffer;
}

/**
 * Zeflux Web Audio Procedural Studio Synth + Real 10-Band Parametric EQ + Live 64-Band Bark FFT.
 *
 * - Starts stopped/muted by default (zero unwanted autoplay audio).
 * - Routes warm Rhodes/pad synth + 3 procedural ambient layers (`vinyl`, `rain`, `brown`)
 *   through 10 real peaking `BiquadFilterNode`s (`31 Hz .. 16 kHz`) -> soft master
 *   `DynamicsCompressorNode` (`-0.5 dBFS` ceiling) -> `AnalyserNode` -> `destination`.
 * - When stopped/muted, `sampleFrame` synthesizes organic perpetual harmonic wave curves
 *   modulated by current EQ & ambient settings so all visualizers stay alive at 60-120fps.
 */
export class ZefluxAudioEngine implements IZefluxAudioEngine {
  private ctx: AudioContext | null = null;
  private running = false;
  private disposed = false;

  private synthBus: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private eqNodes: BiquadFilterNode[] = [];
  private analyser: AnalyserNode | null = null;

  private ambientGains: Record<AmbientLayerId, GainNode | null> = {
    vinyl: null,
    rain: null,
    brown: null,
  };
  private ambientSources: AudioBufferSourceNode[] = [];

  private eqGainsDb: number[] = new Array<number>(10).fill(0);
  private ambientLevels: Record<AmbientLayerId, number> = {
    vinyl: 0,
    rain: 0,
    brown: 0,
  };

  // Lookahead musical scheduler state
  private schedulerId: number | null = null;
  private suspendTimeoutId: number | null = null;
  private nextChordTime = 0;
  private nextStepTime = 0;
  private chordIndex = 0;
  private stepIndex = 0;

  // Reusable FFT analysis buffers (zero per-frame allocations)
  private freqBins: Uint8Array<ArrayBuffer> | null = null;
  private timeSamples: Float32Array<ArrayBuffer> | null = null;
  private barkBinRanges: Array<[number, number]> = [];
  private prevEnergy = 0;
  private beatEnvelope = 0;
  private smoothLufs = -15.2;
  private lastSampleTime = 0;
  private iosSessionPrimed = false;

  // Bound iOS Safari interruption / visibility recovery listeners
  private readonly handleContextStateChange = (): void => {
    const ctx = this.ctx;
    if (!ctx || this.disposed) return;
    const state = ctx.state as string;
    if (state === 'interrupted') {
      // Pause lookahead scheduler while iOS holds an audio interruption (call / app switch)
      if (this.schedulerId !== null) {
        window.clearInterval(this.schedulerId);
        this.schedulerId = null;
      }
      return;
    }
    if (this.running && state === 'running') {
      this.ensureSchedulerRunning(ctx);
    }
  };

  private readonly handleVisibilityResume = (): void => {
    if (this.disposed || !this.running || document.visibilityState !== 'visible') return;
    const ctx = this.ctx;
    if (!ctx) return;
    if (this.isResumableState(ctx.state)) {
      ctx
        .resume()
        .then(() => {
          if (!this.disposed && this.running && this.ctx === ctx && ctx.state === 'running') {
            this.ensureSchedulerRunning(ctx);
          }
        })
        .catch(() => {
          // Ignore mobile autoplay restriction until next direct touch gesture
        });
    }
  };

  public isRunning(): boolean {
    return this.running;
  }

  public async start(): Promise<void> {
    if (this.disposed) return;

    if (!this.ctx) {
      try {
        this.initGraph();
      } catch {
        this.running = false;
        return;
      }
    }

    const ctx = this.ctx;
    if (!ctx) return;

    if (this.suspendTimeoutId !== null) {
      window.clearTimeout(this.suspendTimeoutId);
      this.suspendTimeoutId = null;
    }

    // Synchronously unlock iOS Safari / Android touch audio session inside the direct gesture
    this.primeIosAudioSession(ctx);

    if (this.isResumableState(ctx.state)) {
      try {
        await ctx.resume();
      } catch {
        this.running = false;
        return;
      }
    }
    if (this.disposed || this.ctx !== ctx) return;
    if ((ctx.state as string) !== 'running') {
      this.running = false;
      return;
    }

    this.running = true;

    const now = ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.72, now, 0.14);
    }

    // Apply current EQ & ambient presets cleanly on start
    this.applyEqImmediate();
    this.applyAmbientImmediate();

    // Start musical lookahead scheduler
    this.ensureSchedulerRunning(ctx);
  }

  public stop(): void {
    this.running = false;

    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.suspendTimeoutId !== null) {
      window.clearTimeout(this.suspendTimeoutId);
      this.suspendTimeoutId = null;
    }

    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.05);
    }

    // Suspend cleanly after fade-out so zero CPU is used while muted
    this.suspendTimeoutId = window.setTimeout(() => {
      this.suspendTimeoutId = null;
      if (!this.running && this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {
          // Ignore suspend errors during mobile teardown or interruption
        });
      }
    }, 220);
  }

  public setEqGains(gainsDb: number[]): void {
    for (let i = 0; i < 10; i++) {
      this.eqGainsDb[i] = clamp(gainsDb[i] ?? 0, -12, 12);
    }
    if (this.ctx && this.eqNodes.length === 10) {
      const now = this.ctx.currentTime;
      for (let i = 0; i < 10; i++) {
        this.eqNodes[i].gain.setTargetAtTime(this.eqGainsDb[i], now, 0.028);
      }
    }
  }

  public setAmbient(layer: AmbientLayerId, level: number): void {
    const clamped = clamp(level, 0, 1);
    this.ambientLevels[layer] = clamped;

    const node = this.ambientGains[layer];
    if (this.ctx && node) {
      const scale = layer === 'vinyl' ? 0.34 : layer === 'rain' ? 0.42 : 0.38;
      node.gain.setTargetAtTime(clamped * scale, this.ctx.currentTime, 0.055);
    }
  }

  public sampleFrame(timeSec: number, out: LiveAudioFrame): void {
    const dt =
      this.lastSampleTime > 0
        ? clamp(timeSec - this.lastSampleTime, 0.001, 0.08)
        : 1 / 60;
    this.lastSampleTime = timeSec;

    if (
      this.running &&
      this.ctx &&
      this.ctx.state === 'running' &&
      this.analyser &&
      this.freqBins &&
      this.timeSamples
    ) {
      this.sampleLiveAudio(dt, out);
      return;
    }

    this.samplePerpetualIdle(timeSec, dt, out);
  }

  public dispose(): void {
    this.disposed = true;
    this.running = false;

    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.suspendTimeoutId !== null) {
      window.clearTimeout(this.suspendTimeoutId);
      this.suspendTimeoutId = null;
    }

    for (const src of this.ambientSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.ambientSources = [];

    document.removeEventListener('visibilitychange', this.handleVisibilityResume);

    if (this.ctx) {
      this.ctx.removeEventListener('statechange', this.handleContextStateChange);
      this.ctx.close().catch(() => {
        // Ignore already-closed AudioContext on mobile unload
      });
      this.ctx = null;
    }
    this.iosSessionPrimed = false;
    this.eqNodes = [];
    this.analyser = null;
    this.synthBus = null;
    this.masterGain = null;
    this.ambientGains = { vinyl: null, rain: null, brown: null };
  }

  private isResumableState(state: AudioContextState | string): boolean {
    return state === 'suspended' || state === 'interrupted';
  }

  private primeIosAudioSession(ctx: AudioContext): void {
    if (this.iosSessionPrimed) return;
    try {
      const silentBuf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silentBuf;
      src.connect(ctx.destination);
      src.start(0);
      this.iosSessionPrimed = true;
    } catch {
      // Ignore if AudioContext cannot start silent unlock buffer yet
    }
  }

  private ensureSchedulerRunning(ctx: AudioContext): void {
    const now = ctx.currentTime;
    if (this.nextChordTime < now - 0.1 || this.nextChordTime > now + CHORD_DURATION_SEC * 2) {
      this.nextChordTime = now + 0.04;
    }
    if (this.nextStepTime < now - 0.1 || this.nextStepTime > now + STEP_DURATION_SEC * 4) {
      this.nextStepTime = now + 0.04;
    }
    this.scheduleLoop();
    if (this.schedulerId === null) {
      this.schedulerId = window.setInterval(() => {
        this.scheduleLoop();
      }, 110);
    }
  }

  private initGraph(): void {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return;
    }
    const ctx = new AudioCtx();
    this.ctx = ctx;
    ctx.addEventListener('statechange', this.handleContextStateChange);
    document.addEventListener('visibilitychange', this.handleVisibilityResume);

    // Musical synth bus + gentle stereo echo send for studio width
    const synthBus = ctx.createGain();
    synthBus.gain.value = 0.78;
    this.synthBus = synthBus;

    const delayL = ctx.createDelay(1.0);
    const delayR = ctx.createDelay(1.0);
    delayL.delayTime.value = 0.375;
    delayR.delayTime.value = 0.5;

    const fbL = ctx.createGain();
    const fbR = ctx.createGain();
    fbL.gain.value = 0.28;
    fbR.gain.value = 0.24;

    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 2100;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.24;

    const merger = ctx.createChannelMerger(2);
    synthBus.connect(delayFilter);
    delayFilter.connect(delayL);
    delayFilter.connect(delayR);
    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(delayL);
    delayL.connect(merger, 0, 0);
    delayR.connect(merger, 0, 1);
    merger.connect(wetGain);

    // Master pre-EQ mix bus
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    this.masterGain = masterGain;

    synthBus.connect(masterGain);
    wetGain.connect(masterGain);

    // 3 Procedural Stereo Ambient Noise Layers
    this.setupAmbientLayer(ctx, 'vinyl', createVinylBuffer(ctx), 'bandpass', 1450, 0.7, masterGain);
    this.setupAmbientLayer(ctx, 'rain', createPinkRainBuffer(ctx), 'bandpass', 1750, 0.55, masterGain);
    this.setupAmbientLayer(ctx, 'brown', createBrownBuffer(ctx), 'lowpass', 185, 0.7, masterGain);

    // Real 10-Band Peaking Parametric EQ chain (31 Hz -> 16 kHz)
    let chainHead: AudioNode = masterGain;
    this.eqNodes = EQ_FREQUENCIES_HZ.map((freq, idx) => {
      const filter = ctx.createBiquadFilter();
      filter.type = 'peaking';
      filter.frequency.value = freq;
      filter.Q.value = 1.4;
      filter.gain.value = this.eqGainsDb[idx];
      chainHead.connect(filter);
      chainHead = filter;
      return filter;
    });

    // Soft Master Limiter / DynamicsCompressor (-0.5 dBFS ceiling protection)
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -6.0;
    compressor.knee.value = 12.0;
    compressor.ratio.value = 6.0;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.14;
    chainHead.connect(compressor);

    const ceilingTrim = ctx.createGain();
    ceilingTrim.gain.value = 0.94; // ~ -0.5 dBFS headroom ceiling
    compressor.connect(ceilingTrim);

    // Live FFT Analyser (fftSize = 1024, smoothingTimeConstant = 0.82)
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.82;
    analyser.minDecibels = -86;
    analyser.maxDecibels = -8;
    ceilingTrim.connect(analyser);
    analyser.connect(ctx.destination);
    this.analyser = analyser;

    this.freqBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    this.timeSamples = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
    this.buildBarkBinMap(ctx.sampleRate, analyser.fftSize, analyser.frequencyBinCount);
  }

  private setupAmbientLayer(
    ctx: AudioContext,
    id: AmbientLayerId,
    buffer: AudioBuffer,
    filterType: BiquadFilterType,
    freqHz: number,
    q: number,
    dest: AudioNode,
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freqHz;
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start();

    this.ambientGains[id] = gain;
    this.ambientSources.push(src);
  }

  private applyEqImmediate(): void {
    if (!this.ctx || this.eqNodes.length !== 10) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 10; i++) {
      this.eqNodes[i].gain.setTargetAtTime(this.eqGainsDb[i], now, 0.025);
    }
  }

  private applyAmbientImmediate(): void {
    for (const id of ['vinyl', 'rain', 'brown'] as const) {
      this.setAmbient(id, this.ambientLevels[id]);
    }
  }

  private buildBarkBinMap(sampleRate: number, fftSize: number, binCount: number): void {
    const minFreq = 28;
    const maxFreq = Math.min(16500, sampleRate * 0.48);
    const ratio = maxFreq / minFreq;
    const ranges: Array<[number, number]> = [];

    for (let i = 0; i < 64; i++) {
      const f0 = minFreq * Math.pow(ratio, i / 64);
      const f1 = minFreq * Math.pow(ratio, (i + 1) / 64);
      const b0 = Math.max(1, Math.min(binCount - 1, Math.floor((f0 * fftSize) / sampleRate)));
      const b1 = Math.max(b0, Math.min(binCount - 1, Math.ceil((f1 * fftSize) / sampleRate)));
      ranges.push([b0, b1]);
    }
    this.barkBinRanges = ranges;
  }

  private scheduleLoop(): void {
    if (!this.running || !this.ctx || !this.synthBus) return;
    const lookahead = this.ctx.currentTime + 0.32;

    while (this.nextChordTime < lookahead) {
      const voicing = STUDIO_PROGRESSION[this.chordIndex % STUDIO_PROGRESSION.length];
      this.triggerAmbientPadChord(voicing, this.nextChordTime, CHORD_DURATION_SEC);
      this.chordIndex = (this.chordIndex + 1) % STUDIO_PROGRESSION.length;
      this.nextChordTime += CHORD_DURATION_SEC;
    }

    while (this.nextStepTime < lookahead) {
      const currentChordIdx =
        (this.chordIndex + STUDIO_PROGRESSION.length - 1) % STUDIO_PROGRESSION.length;
      const voicing = STUDIO_PROGRESSION[currentChordIdx];
      this.triggerPulseStep(voicing, this.stepIndex, this.nextStepTime);
      this.stepIndex = (this.stepIndex + 1) % 8;
      this.nextStepTime += STEP_DURATION_SEC;
    }
  }

  private triggerAmbientPadChord(
    voicing: ChordVoicing,
    startTime: number,
    duration: number,
  ): void {
    const ctx = this.ctx;
    const bus = this.synthBus;
    if (!ctx || !bus) return;

    // Breathing warm low-pass filter for the lush studio chord pad
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.Q.value = 1.1;
    padFilter.frequency.setValueAtTime(620, startTime);
    padFilter.frequency.exponentialRampToValueAtTime(1780, startTime + duration * 0.48);
    padFilter.frequency.exponentialRampToValueAtTime(740, startTime + duration + 0.55);

    const padEnv = ctx.createGain();
    padEnv.gain.setValueAtTime(0.0001, startTime);
    padEnv.gain.linearRampToValueAtTime(0.18, startTime + 0.72);
    padEnv.gain.setValueAtTime(0.16, startTime + duration - 0.6);
    padEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.85);

    padFilter.connect(padEnv);
    padEnv.connect(bus);

    // Warm slightly detuned Rhodes/pad chord voices
    voicing.notesHz.forEach((freq, idx) => {
      const oscA = ctx.createOscillator();
      oscA.type = idx % 2 === 0 ? 'triangle' : 'sine';
      oscA.frequency.setValueAtTime(freq, startTime);
      oscA.detune.setValueAtTime((idx - 2) * 3.5, startTime);

      const oscB = ctx.createOscillator();
      oscB.type = 'sine';
      oscB.frequency.setValueAtTime(freq * 2, startTime);
      oscB.detune.setValueAtTime((2 - idx) * 2.5, startTime);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.value = 0.16;

      oscA.connect(padFilter);
      oscB.connect(overtoneGain);
      overtoneGain.connect(padFilter);

      const stopTime = startTime + duration + 0.92;
      oscA.start(startTime);
      oscB.start(startTime);
      oscA.stop(stopTime);
      oscB.stop(stopTime);
    });

    // Warm deep sine + subtle triangle sub-bass root anchor
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(voicing.rootHz, startTime);

    const subHarm = ctx.createOscillator();
    subHarm.type = 'triangle';
    subHarm.frequency.setValueAtTime(voicing.rootHz * 2, startTime);

    const subFilter = ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.value = 220;

    const subEnv = ctx.createGain();
    subEnv.gain.setValueAtTime(0.0001, startTime);
    subEnv.gain.linearRampToValueAtTime(0.24, startTime + 0.18);
    subEnv.gain.setValueAtTime(0.2, startTime + duration - 0.45);
    subEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.4);

    subOsc.connect(subFilter);
    subHarm.connect(subFilter);
    subFilter.connect(subEnv);
    subEnv.connect(bus);

    subOsc.start(startTime);
    subHarm.start(startTime);
    subOsc.stop(startTime + duration + 0.45);
    subHarm.stop(startTime + duration + 0.45);
  }

  private triggerPulseStep(voicing: ChordVoicing, step: number, startTime: number): void {
    const ctx = this.ctx;
    const bus = this.synthBus;
    if (!ctx || !bus) return;

    // Soft heartbeat sub kick on beats 0 and 4 for clean optical beat reactivity
    if (step === 0 || step === 4) {
      const kickOsc = ctx.createOscillator();
      kickOsc.type = 'sine';
      kickOsc.frequency.setValueAtTime(98, startTime);
      kickOsc.frequency.exponentialRampToValueAtTime(42, startTime + 0.14);

      const kickGain = ctx.createGain();
      kickGain.gain.setValueAtTime(0.0001, startTime);
      kickGain.gain.linearRampToValueAtTime(step === 0 ? 0.24 : 0.15, startTime + 0.008);
      kickGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.34);

      kickOsc.connect(kickGain);
      kickGain.connect(bus);
      kickOsc.start(startTime);
      kickOsc.stop(startTime + 0.38);
    }

    // Ethereal soft Rhodes tine arpeggio notes on selected steps
    if (step === 0 || step === 2 || step === 3 || step === 5 || step === 6) {
      const noteIdx = (step + this.chordIndex) % voicing.arpHz.length;
      const freq = voicing.arpHz[noteIdx];

      const tine = ctx.createOscillator();
      tine.type = 'sine';
      tine.frequency.setValueAtTime(freq, startTime);

      const bell = ctx.createOscillator();
      bell.type = 'triangle';
      bell.frequency.setValueAtTime(freq * 2, startTime);

      const bellGain = ctx.createGain();
      bellGain.gain.setValueAtTime(0.055, startTime);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.28);

      const tineEnv = ctx.createGain();
      const vel = step === 0 || step === 3 ? 0.11 : 0.07;
      tineEnv.gain.setValueAtTime(0.0001, startTime);
      tineEnv.gain.linearRampToValueAtTime(vel, startTime + 0.015);
      tineEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.35);

      tine.connect(tineEnv);
      bell.connect(bellGain);
      bellGain.connect(tineEnv);
      tineEnv.connect(bus);

      tine.start(startTime);
      bell.start(startTime);
      tine.stop(startTime + 1.42);
      bell.stop(startTime + 0.35);
    }
  }

  private sampleLiveAudio(dt: number, out: LiveAudioFrame): void {
    const analyser = this.analyser!;
    const freqBins = this.freqBins!;
    const timeSamples = this.timeSamples!;

    analyser.getByteFrequencyData(freqBins);
    analyser.getFloatTimeDomainData(timeSamples);

    // Map FFT bins logarithmically into 64 perceptual Bark bands
    const bands = out.bands;
    for (let i = 0; i < 64; i++) {
      const [b0, b1] = this.barkBinRanges[i] ?? [1, 1];
      let sum = 0;
      let peak = 0;
      const count = b1 - b0 + 1;
      for (let b = b0; b <= b1; b++) {
        const v = freqBins[b] / 255;
        sum += v;
        if (v > peak) peak = v;
      }
      const raw = (sum / count) * 0.55 + peak * 0.45;
      // Subtle perceptual treble tilt boost so high bands remain vivid
      const tilt = 1.0 + (i / 63) * 0.42;
      bands[i] = clamp(raw * tilt, 0, 1);
    }

    // Compute real time-domain RMS and Peak dBFS
    let sqSum = 0;
    let maxAbs = 0;
    for (let i = 0; i < timeSamples.length; i++) {
      const s = timeSamples[i];
      sqSum += s * s;
      const a = Math.abs(s);
      if (a > maxAbs) maxAbs = a;
    }
    const rmsRaw = Math.sqrt(sqSum / timeSamples.length);
    const rmsNorm = clamp(rmsRaw * 2.8, 0, 1);
    const peakDb = clamp(20 * Math.log10(Math.max(maxAbs, 1e-4)), -48, -0.5);
    const instLufs = clamp(20 * Math.log10(Math.max(rmsRaw, 1e-4)) - 0.6, -28, -7.5);
    this.smoothLufs += (instLufs - this.smoothLufs) * (1 - Math.exp(-dt * 4.5));

    const bass = averageRange(bands, 0, 11);
    const mid = averageRange(bands, 11, 36);
    const treble = averageRange(bands, 36, 64);

    // Spectral-flux beat onset detector
    const lowEnergy = bass * 0.72 + rmsNorm * 0.28;
    const flux = Math.max(0, lowEnergy - this.prevEnergy);
    this.prevEnergy = this.prevEnergy * 0.84 + lowEnergy * 0.16;
    if (flux > 0.045) {
      this.beatEnvelope = Math.min(1, Math.max(this.beatEnvelope, flux * 5.2));
    }
    this.beatEnvelope *= Math.exp(-dt * 5.6);

    out.rms = rmsNorm;
    out.bass = bass;
    out.mid = mid;
    out.treble = treble;
    out.beat = clamp(this.beatEnvelope, 0, 1);
    out.lufs = this.smoothLufs;
    out.peakDb = peakDb;
    out.isAudioLive = true;
  }

  private samplePerpetualIdle(timeSec: number, dt: number, out: LiveAudioFrame): void {
    // Rich, organic, non-repetitive perpetual harmonic wave curves (irrational phase ratios)
    const t = timeSec;
    const swellA = 0.5 + 0.5 * Math.sin(t * 0.37);
    const swellB = 0.5 + 0.5 * Math.sin(t * 0.618 + 1.4);
    const swellC = 0.5 + 0.5 * Math.cos(t * 0.241 - 0.8);

    // Gentle organic musical pulse (~106 BPM subtle breathing heartbeat)
    const beatCycle = (t * 0.885) % 1;
    const organicBeat =
      Math.exp(-beatCycle * 5.2) * (0.34 + 0.24 * swellA) +
      Math.exp(-(((beatCycle + 0.5) % 1) * 7.5)) * 0.16;

    const bands = out.bands;
    const vinylAmt = this.ambientLevels.vinyl;
    const rainAmt = this.ambientLevels.rain;
    const brownAmt = this.ambientLevels.brown;

    for (let i = 0; i < 64; i++) {
      const u = i / 63;

      // Sculpted perceptual bell curve: warm bass, lyrical mid swell, airy treble shimmer
      const lowBody = Math.exp(-Math.pow((u - 0.1) * 5.2, 2)) * (0.48 + 0.28 * swellA + organicBeat * 0.28);
      const midWave =
        Math.exp(-Math.pow((u - 0.42) * 3.4, 2)) *
        (0.32 + 0.22 * Math.sin(t * 0.92 + u * 5.4) * 0.5 + 0.16 * swellB);
      const airShimmer =
        Math.exp(-Math.pow((u - 0.78) * 3.8, 2)) *
        (0.18 + 0.16 * (0.5 + 0.5 * Math.cos(t * 1.618 - u * 9.2)) + 0.1 * swellC);

      const harmonicRipple =
        0.075 * Math.sin(u * 14.0 - t * 1.35) * Math.cos(u * 6.2 + t * 0.73) +
        0.045 * Math.sin(u * 27.0 + t * 2.18);

      // Reflect user's live 10-band EQ curve smoothly across the 64 Bark bands even while muted
      const eqPos = u * 9;
      const eq0 = Math.floor(eqPos);
      const eq1 = Math.min(9, eq0 + 1);
      const eqFrac = eqPos - eq0;
      const eqDb = this.eqGainsDb[eq0] * (1 - eqFrac) + this.eqGainsDb[eq1] * eqFrac;
      const eqGainMult = Math.pow(10, eqDb / 30); // tasteful visual sculpting

      // Reflect ambient faders subtly across their natural frequency regions
      const ambientBoost =
        brownAmt * 0.22 * Math.exp(-u * 6.5) +
        rainAmt * 0.18 * Math.exp(-Math.pow((u - 0.62) * 3.0, 2)) +
        vinylAmt * 0.15 * Math.exp(-Math.pow((u - 0.8) * 3.6, 2)) * (0.7 + 0.3 * Math.sin(t * 11 + i * 3.1));

      const raw = (0.06 + lowBody + midWave + airShimmer + harmonicRipple + ambientBoost) * eqGainMult;
      bands[i] = clamp(raw, 0.03, 0.98);
    }

    const bass = averageRange(bands, 0, 11);
    const mid = averageRange(bands, 11, 36);
    const treble = averageRange(bands, 36, 64);
    const rms = clamp(bass * 0.42 + mid * 0.38 + treble * 0.2, 0.08, 0.92);

    const targetLufs = -17.5 + rms * 7.2;
    this.smoothLufs += (targetLufs - this.smoothLufs) * (1 - Math.exp(-dt * 4.0));

    out.rms = rms;
    out.bass = bass;
    out.mid = mid;
    out.treble = treble;
    out.beat = clamp(organicBeat, 0, 1);
    out.lufs = this.smoothLufs;
    out.peakDb = clamp(-4.6 + rms * 3.6 + organicBeat * 0.9, -12, -0.6);
    out.isAudioLive = false;
  }
}

function averageRange(arr: Float32Array, start: number, end: number): number {
  let sum = 0;
  const count = Math.max(1, end - start);
  for (let i = start; i < end; i++) {
    sum += arr[i] ?? 0;
  }
  return clamp(sum / count, 0, 1);
}
