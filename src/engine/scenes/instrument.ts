import type { AtmosphereId, LiveAudioFrame } from '../../types/studio';

/** Where a scene stands between the three atmospheres: ink on paper, light on black, light on glass. */
export interface Look {
  dark: number;
  glass: number;
}

export const LOOKS: Record<AtmosphereId, Look> = {
  obsidian: { dark: 1, glass: 0 },
  'dark-glass': { dark: 1, glass: 1 },
  light: { dark: 0, glass: 0 },
};

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A vector scene of the desktop app, drawn on a transparent canvas. */
export interface Instrument {
  /** Hear `dt` more seconds of sound. */
  step(frame: LiveAudioFrame, dt: number): void;
  paint(ctx: CanvasRenderingContext2D, box: Box, look: Look): void;
}

export type Rgb = readonly [number, number, number];

export const COBALT: Rgb = [4, 71, 255];
export const ROSE: Rgb = [255, 61, 139];
export const EMBER: Rgb = [255, 71, 4];
export const INK: Rgb = [22, 21, 20];
export const CHALK: Rgb = [247, 245, 242];
export const WHITE: Rgb = [255, 255, 255];

export const clamp01 = (v: number) => (v > 0 ? Math.min(v, 1) : 0);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function smooth(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

/** Ease `look` towards an atmosphere; `dt` of 0 jumps there. */
export function settle(look: Look, atmosphere: AtmosphereId, dt: number) {
  const target = LOOKS[atmosphere];
  const step = dt > 0 ? 1 - Math.exp(-dt / 0.12) : 1;
  for (const key of ['dark', 'glass'] as const) {
    look[key] = Math.abs(target[key] - look[key]) < 0.004 ? target[key] : lerp(look[key], target[key], step);
  }
}

export function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/** Low, middle and high end of the spectrum, `t` from 0 to 1. */
export function ramp(low: Rgb, mid: Rgb, high: Rgb, t: number): Rgb {
  return t < 0.5 ? mix(low, mid, t * 2) : mix(mid, high, t * 2 - 1);
}

export function css(color: Rgb, alpha: number): string {
  return `rgba(${color[0] | 0},${color[1] | 0},${color[2] | 0},${clamp01(alpha).toFixed(3)})`;
}

export function bandMean(bands: Float32Array, from: number, to: number): number {
  let sum = 0;
  for (let i = from; i < to; i++) sum += bands[i];
  return clamp01(sum / (to - from));
}
