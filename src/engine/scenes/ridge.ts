import type { LiveAudioFrame } from '../../types/studio';
import {
  type Box, type Instrument, type Look, type Rgb,
  bandMean, clamp01, COBALT, css, EMBER, INK, lerp, mix, ramp, ROSE, smooth, WHITE,
} from './instrument';

/** Recorded lines behind the live one. */
const ROWS = 21;
/** Seconds between two recordings. */
const ROW_SEC = 1 / 15;
/** Heights across a line; the middle one is the lowest frequency. */
const SAMPLES = 129;
const CENTER = SAMPLES >> 1;
/** How much smaller the last row appears than the live line, less one. */
const RECESSION = 1.35;
const EAR_BANDS = 8;

/** Flattens the last stretch of each wing, so lines end as bare horizontals. */
const taper = (a: number) => smooth((1 - a) / 0.22);

/** How each sample listens to the spectrum. The wings differ slightly: balanced, not mirrored. */
const EARS = Array.from({ length: SAMPLES }, (_, i) => {
  const a = Math.abs(i - CENTER) / CENTER;
  const pos = 2 + 61 * a ** (i < CENTER ? 1.16 : 1.32);
  const first = Math.min(Math.max(Math.floor(pos) - EAR_BANDS / 2 + 1, 0), 64 - EAR_BANDS);
  const blend = Array.from({ length: EAR_BANDS }, (_, k) => Math.exp(-((first + k - pos) ** 2) / 3.4));
  const total = blend.reduce((sum, w) => sum + w);
  return {
    first,
    blend: blend.map(w => w / total),
    stature: (1 - 0.38 * a) * taper(a),
    core: Math.exp(-((a / 0.13) ** 2)),
    shine: a * taper(a),
  };
});

interface Line {
  height: Float32Array;
  /** Beat strength when the line was recorded. */
  heat: number;
}

const flat = (): Line => ({ height: new Float32Array(SAMPLES), heat: 0 });

/** Wear off a little fine detail: ripples fade within a few rows while hills reach the horizon. */
function erode(height: Float32Array) {
  let before = height[0];
  for (let i = 1; i < SAMPLES - 1; i++) {
    const here = height[i];
    height[i] = here + 0.12 * (before - 2 * here + height[i + 1]);
    before = here;
  }
}

/** One line on screen: its middle, half its width, where it ends, its ground and its tallest rise. */
interface Place {
  cx: number;
  half: number;
  end: number;
  base: number;
  rise: number;
}

function trace(ctx: CanvasRenderingContext2D, height: Float32Array, { cx, half, end, base, rise }: Place) {
  const reach = Math.ceil(Math.min(end / half, 1) * CENTER);
  const x = (i: number) => cx + ((i - CENTER) / CENTER) * half;
  const y = (i: number) => base - height[i] * rise;
  const last = CENTER + reach;
  ctx.moveTo(x(CENTER - reach), y(CENTER - reach));
  for (let i = CENTER - reach + 1; i < last; i++) {
    ctx.quadraticCurveTo(x(i), y(i), (x(i) + x(i + 1)) / 2, (y(i) + y(i + 1)) / 2);
  }
  ctx.lineTo(x(last), y(last));
}

/**
 * `Ridge`: every line is one moment of the spectrum, bass in the middle and treble on the wings.
 * The live line stands in front and the last seconds of sound recede to the horizon.
 */
export class Ridge implements Instrument {
  private live = flat();
  private rows = Array.from({ length: ROWS }, flat);
  /** Slow average per sample; heights measure what rises above it. */
  private bed = new Float32Array(SAMPLES);
  private newest = 0;
  private phase = 0;
  private clock = 0;

  step(frame: LiveAudioFrame, dt: number) {
    this.listen(frame, dt);
    this.phase += dt / ROW_SEC;
    while (this.phase >= 1) {
      this.phase -= 1;
      this.newest = (this.newest + ROWS - 1) % ROWS;
      for (let k = 2; k < ROWS; k += 2) erode(this.rows[(this.newest + k) % ROWS].height);
      const row = this.rows[this.newest];
      row.height.set(this.live.height);
      row.heat = this.live.heat;
    }
  }

  private listen({ bands, beat, treble }: LiveAudioFrame, dt: number) {
    this.clock += dt;
    const attack = 1 - Math.exp(-dt / 0.018);
    const release = 1 - Math.exp(-dt / 0.12);
    const drift = 1 - Math.exp(-dt / 2.8);
    const swell = bandMean(bands, 0, 4) * (0.08 + 0.2 * beat);
    const lift = 0.94 + 0.12 * beat;
    const { height } = this.live;
    for (let i = 0; i < SAMPLES; i++) {
      const ear = EARS[i];
      let band = 0;
      for (let k = 0; k < EAR_BANDS; k++) band += ear.blend[k] * bands[ear.first + k];
      this.bed[i] += (band - this.bed[i]) * drift;
      const sill = 0.06 + 0.5 * this.bed[i];
      const risen = Math.max((band - sill) / (0.86 - sill), 0);
      const ripple = 0.5 + 0.5 * Math.sin(i * 0.88 + this.clock * 5.1) * Math.sin(i * 0.37 - this.clock * 3.3);
      const target = risen * Math.sqrt(risen) * ear.stature * lift
        + swell * ear.core
        + ripple * ear.shine * (0.025 * band + 0.11 * treble);
      height[i] += (target - height[i]) * (target > height[i] ? attack : release);
    }
    this.live.heat = Math.max(beat, this.live.heat + (beat - this.live.heat) * release);
  }

  paint(ctx: CanvasRenderingContext2D, { x, y, w, h }: Box, { dark, glass }: Look) {
    const tint = (hue: Rgb, lift: number) => mix(mix(hue, INK, 0.08), mix(hue, WHITE, lift + 0.14 * glass), dark);
    const hues = [tint(COBALT, 0.17), tint(ROSE, 0.04), tint(EMBER, 0.08)] as const;
    const hot = mix(INK, WHITE, dark);
    const cx = x + w / 2;
    const front = y + h * 0.9;
    const horizon = y - h * 0.34;

    /** Colour runs from bass in the middle to treble at both ends, where the line fades out. */
    const ink = ({ half, end }: Place, heat: number, alpha: number) => {
      const gradient = ctx.createLinearGradient(cx - end, 0, cx + end, 0);
      for (const at of [-1, -0.84, -0.56, -0.28, 0, 0.28, 0.56, 0.84, 1]) {
        const d = Math.abs(at);
        const hue = mix(ramp(...hues, Math.min(d * end / half, 1)), hot, heat * 0.24 * dark);
        gradient.addColorStop((at + 1) / 2, css(hue, alpha * clamp01((1 - d) / 0.16)));
      }
      return gradient;
    };

    ctx.lineJoin = 'round';
    for (let r = ROWS; r >= 0; r--) {
      const line = r ? this.rows[(this.newest + r - 1) % ROWS] : this.live;
      const far = (r ? r - 1 + this.phase : 0) / ROWS;
      const near = 1 - far;
      const s = 1 / (1 + RECESSION * far);
      const fade = 1 - smooth((far - 0.7) / 0.3);
      const alpha = (0.3 + 0.66 * near * near + 0.2 * line.heat) * fade;
      if (alpha < 0.03) continue;
      const half = w * 0.6 * s;
      const place = { cx, half, end: Math.min(half, w * 0.49), base: lerp(horizon, front, s), rise: h * 0.5 * s };

      // A ridge hides what lies behind it. Erasing keeps the picture right over any background.
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      trace(ctx, line.height, place);
      ctx.strokeStyle = ctx.fillStyle = '#000';
      ctx.lineWidth = 2.4 + 5.6 * s;
      ctx.stroke();
      ctx.lineTo(cx + place.end, y + h * 1.2);
      ctx.lineTo(cx - place.end, y + h * 1.2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      if (r === 0) this.cut(ctx, place, ink(place, 0, 1), 0.13 + 0.17 * dark);
      ctx.beginPath();
      trace(ctx, line.height, place);
      ctx.strokeStyle = ink(place, line.heat, alpha);
      ctx.lineWidth = (1 + 0.75 * near * near + 0.7 * line.heat * near) * (0.55 + 0.45 * fade);
      ctx.stroke();
    }
  }

  /** The cut face under the live line, engraved with one stem every few pixels. */
  private cut(ctx: CanvasRenderingContext2D, place: Place, ink: CanvasGradient, strength: number) {
    const { cx, half, end, base, rise } = place;
    const { height } = this.live;
    const crest = Math.max(...height) * rise;
    if (crest < 2) return;
    ctx.save();
    ctx.beginPath();
    trace(ctx, height, place);
    ctx.lineTo(cx + end, base);
    ctx.lineTo(cx - end, base);
    ctx.clip();
    ctx.fillStyle = ink;
    ctx.globalAlpha = strength;
    ctx.fillRect(cx - end, base - crest, end * 2, crest);
    for (let d = -Math.floor(end / 9) * 9; d <= end; d += 9) {
      const tall = height[Math.round(CENTER + (d / half) * CENTER)] * rise - 4;
      if (tall < 2) continue;
      ctx.globalAlpha = 0.08 + 0.42 * Math.min(tall / rise, 1);
      ctx.fillRect(cx + d - 0.5, base - tall, 1, tall);
    }
    // Light by elevation: everything sinks into the ground.
    const sink = ctx.createLinearGradient(0, base - crest, 0, base);
    sink.addColorStop(0, 'transparent');
    sink.addColorStop(1, '#000');
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = sink;
    ctx.fillRect(cx - end, base - crest, end * 2, crest);
    ctx.restore();
  }
}
