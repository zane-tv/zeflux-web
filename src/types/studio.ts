export type ShaderId = 'orb' | 'aurora';
export type VectorId = 'ridge' | 'pulse' | 'grille';
export type SceneId = ShaderId | VectorId | 'lyrics';

export type AtmosphereId = 'obsidian' | 'dark-glass' | 'light';

export type AmbientLayerId = 'vinyl' | 'rain' | 'brown';

export type Locale = 'en' | 'vi';

export interface LiveAudioFrame {
  /** 64 logarithmically spaced Bark-like frequency bins, normalized 0..1 */
  bands: Float32Array;
  /** Overall RMS energy 0..1 */
  rms: number;
  /** Low-frequency energy 0..1 */
  bass: number;
  /** Mid-frequency energy 0..1 */
  mid: number;
  /** High-frequency energy 0..1 */
  treble: number;
  /** Beat onset impulse 0..1 */
  beat: number;
  /** Loudness estimate in LUFS (e.g. -24..-8) */
  lufs: number;
  /** Peak level in dBFS (e.g. -36..-0.5) */
  peakDb: number;
  /** True when live Web Audio synth is playing; false during perpetual harmonic idle */
  isAudioLive: boolean;
}

export function createEmptyAudioFrame(): LiveAudioFrame {
  return {
    bands: new Float32Array(64),
    rms: 0.24,
    bass: 0.32,
    mid: 0.28,
    treble: 0.2,
    beat: 0,
    lufs: -14.0,
    peakDb: -1.4,
    isAudioLive: false,
  };
}

export interface SceneProps {
  atmosphere: AtmosphereId;
  /** Off while motion is paused: the scene then shows a still. */
  running: boolean;
  /** The sound at this moment. */
  listen: () => LiveAudioFrame;
}

export interface IZefluxAudioEngine {
  start(): Promise<void>;
  stop(): void;
  isRunning(): boolean;
  setEqGains(gainsDb: number[]): void;
  setAmbient(layer: AmbientLayerId, level: number): void;
  sampleFrame(timeSec: number, out: LiveAudioFrame): void;
  dispose(): void;
}
