import type { LiveAudioFrame } from '../types/studio';
import { bandMean } from './scenes/instrument';

const BEATS_PER_SEC = 84 / 60;
const ROOTS = [5, 3.5, 7, 4.5];
const CHORDS = [[15, 20, 25], [13, 19, 24], [16, 22, 27], [14, 18, 26]];
/** Band of each half-beat note, `0` for a rest. */
const MELODY = [38, 0, 41, 36, 43, 41, 0, 34, 38, 45, 0, 43, 40, 0, 36, 31];

/** Loudness of something struck every `period` beats from `offset` on, fading over `decay` beats. */
function struck(beats: number, period: number, offset: number, decay: number): number {
  return Math.exp(-(((beats - offset) % period + period) % period) / decay);
}

function around(band: number, center: number, width: number): number {
  return Math.exp(-(((band - center) / width) ** 2));
}

/** Fill in what follows from the bands alone. */
export function summarize(out: LiveAudioFrame) {
  out.bass = bandMean(out.bands, 0, 11);
  out.mid = bandMean(out.bands, 11, 36);
  out.treble = bandMean(out.bands, 36, 64);
  out.rms = Math.min(1.3 * bandMean(out.bands, 0, 64), 1);
}

/** The nocturne as the scenes would hear it, so they can perform while the page is silent. */
export function performNocturne(timeSec: number, out: LiveAudioFrame) {
  const beats = timeSec * BEATS_PER_SEC;
  const bar = Math.floor(beats / 4) % 4;
  const kick = Math.max(struck(beats, 4, 0, 0.32), 0.7 * struck(beats, 4, 1.5, 0.28), 0.9 * struck(beats, 4, 2.5, 0.3));
  const snare = struck(beats, 2, 1, 0.17);
  const hat = struck(beats, 0.5, 0, 0.08) * (Math.floor(beats * 2) % 2 ? 1 : 0.6);
  const bass = struck(beats, 1, 0, 0.6);
  const chord = 0.55 + 0.45 * Math.sin(Math.PI * (beats % 4) / 4);
  const note = MELODY[Math.floor(beats * 2) % MELODY.length];
  const voice = note ? struck(beats, 0.5, 0, 0.42) : 0;

  for (let i = 0; i < 64; i++) {
    const level = 0.17 + 0.03 * Math.sin(i * 0.9 + timeSec * 1.7)
      + 0.72 * kick * around(i, 0, 4.4)
      + 0.4 * bass * around(i, ROOTS[bar] + 2, 2.2)
      + 0.32 * chord * CHORDS[bar].reduce((sum, center) => sum + around(i, center, 1.5), 0)
      + voice * (0.56 * around(i, note, 1.4) + 0.26 * around(i, note + 12, 1.7))
      + 0.4 * snare * around(i, 33, 11)
      + 0.38 * hat * around(i, 56, 6);
    out.bands[i] = Math.min(level, 0.96);
  }
  out.beat = kick;
  summarize(out);
}
