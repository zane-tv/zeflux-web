import type { LiveAudioFrame } from '../../types/studio';
import {
  type Box, type Instrument, type Look, type Rgb,
  bandMean, CHALK, clamp01, COBALT, css, EMBER, INK, lerp, mix, ramp, ROSE, smooth, WHITE,
} from './instrument';

const TAU = Math.PI * 2;
const BANDS = 64;
/** Bands shown at 12 and 6 o'clock. The ones outside carry rumble, not music. */
const FIRST_BAND = 1;
const LAST_BAND = 60;
/** Needles on one side of the dial, one every 2°. The other side mirrors them, so no seam shows. */
const HALF_NEEDLES = 90;

// Design radii at scale 1, from the record outward.
const DISC = 88;
const MICRO = 95.5;
const COLLAR = 102;
const CROWN = 107;
const INDEX = 193;
const RACE = 200;
const SCALE = 209;
const TRACK = 225;
const POST = 231;
const DIAL = 234;

const MAX_WAVES = 5;
const WAVE_LIFE_SEC = 1.5;
const WAVE_SPEED = 430;
const CLOCK_SEC = 120;
const STRANDS = 7;
const KNOTS = 180;
/** The track the playback arc follows. */
const TRACK_SEC = 96;

/** Colour of the light the record throws on its surroundings. */
const AURA: Rgb = [61, 87, 184];
const HOT: Rgb = [255, 246, 238];

interface Wave {
  age: number;
  strength: number;
}

/** Unit vector `angle` radians clockwise from 12 o'clock. */
const heading = (angle: number) => [Math.sin(angle), -Math.cos(angle)] as const;

/**
 * `Pulse`: a precision dial around a spinning record. Mirrored band needles stand around the disc,
 * two waveforms twist into a cord around them, and each beat sends a wavefront out through the
 * bezel into the strands of the horizon.
 */
export class Pulse implements Instrument {
  private level = new Float32Array(BANDS);
  private peak = new Float32Array(BANDS);
  private hold = new Float32Array(BANDS);
  private fall = new Float32Array(BANDS);
  private waves: Wave[] = [];
  private lastBeat = 0;
  private kick = 0;
  private bass = 0;
  private voice = 0;
  private air = 0;
  private breath = 0;
  /** Constant-rate and loudness-driven clocks, in radians. */
  private drift = 0;
  private flow = 0;
  private position = 0.34;
  private spin = 0;

  constructor(private record: HTMLImageElement) {}

  step(frame: LiveAudioFrame, dt: number) {
    const sub = bandMean(frame.bands, 0, 4);
    this.listen(frame.bands, dt);
    for (const wave of this.waves) wave.age += dt;
    this.waves = this.waves.filter(wave => wave.age < WAVE_LIFE_SEC);
    if (frame.beat > this.lastBeat + 0.22) {
      this.waves.unshift({ age: 0, strength: 0.45 + 0.55 * Math.max(sub, frame.rms) });
      this.waves.length = Math.min(this.waves.length, MAX_WAVES);
    }
    this.lastBeat = frame.beat;
    this.kick = Math.max(frame.beat, this.kick * Math.exp(-dt / 0.2));

    const ease = 1 - Math.exp(-dt / 0.09);
    this.bass += (Math.max(sub, frame.bass) - this.bass) * ease;
    this.voice += (frame.mid - this.voice) * ease;
    this.air += (frame.treble - this.air) * ease;
    this.breath += (frame.rms - this.breath) * (1 - Math.exp(-dt / 0.9));

    const turn = dt * TAU / CLOCK_SEC;
    this.drift += turn;
    this.flow += turn * (0.7 + 0.9 * this.breath + 0.5 * this.kick);
    this.position = (this.position + dt / TRACK_SEC) % 1;
    this.spin += dt * TAU / 14;
  }

  /** Per-band attack and release, plus peak caps that hang for a moment and then fall freely. */
  private listen(bands: Float32Array, dt: number) {
    const attack = 1 - Math.exp(-dt / 0.024);
    for (let i = 0; i < BANDS; i++) {
      const blend = 0.25 * bands[Math.max(i - 1, 0)] + 0.5 * bands[i] + 0.25 * bands[Math.min(i + 1, BANDS - 1)];
      const pitch = i / (BANDS - 1);
      const v = clamp01((blend * (1 + 0.24 * pitch) - 0.08) / 0.8);
      const target = v * v * (1.6 - 0.6 * v);
      const release = 1 - Math.exp(-dt / lerp(0.3, 0.16, pitch));
      this.level[i] += (target - this.level[i]) * (target > this.level[i] ? attack : release);
      if (this.level[i] >= this.peak[i]) {
        this.peak[i] = this.level[i];
        this.hold[i] = 0.32;
        this.fall[i] = 0;
      } else if (this.hold[i] > 0) {
        this.hold[i] -= dt;
      } else {
        this.fall[i] += 2.2 * dt;
        this.peak[i] = Math.max(this.peak[i] - this.fall[i] * dt, this.level[i]);
      }
    }
  }

  paint(ctx: CanvasRenderingContext2D, { x, y, w, h }: Box, { dark, glass }: Look) {
    const [cx, cy, halfW, halfH] = [x + w / 2, y + h / 2, w / 2, h / 2];
    const room = Math.min(halfH, halfW) - 10;
    const k = Math.min(Math.max(room / DIAL, 0.3), 1.8);
    const { kick, breath, bass, voice, air } = this;
    const crown = (CROWN + 3.4 * kick + 1.6 * breath) * k;
    const reach = 72 * k * (0.94 + 0.1 * kick);

    const alpha = (paper: number, night: number, frosted = 0) => lerp(paper, night, dark) + frosted * glass;
    const chrome = mix(INK, CHALK, dark);
    // Paper is a two-colour print, so black ink stands in for rose between cobalt and ember.
    const veil = [mix(COBALT, AURA, 0.24), mix(INK, mix(ROSE, AURA, 0.2), dark), mix(EMBER, AURA, 0.18)] as const;
    const lift = dark * (0.24 + 0.1 * glass + 0.1 * kick);
    const core = [mix(veil[0], WHITE, lift), mix(veil[1], WHITE, lift), mix(veil[2], WHITE, lift)] as const;
    const ember = mix(EMBER, WHITE, 0.1 * dark);

    const ring = (radius: number, width: number, color: string) => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, TAU);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    };
    const mark = (angle: number, from: number, to: number) => {
      const [dx, dy] = heading(angle);
      ctx.moveTo(cx + dx * from, cy + dy * from);
      ctx.lineTo(cx + dx * to, cy + dy * to);
    };
    const needle = (angle: number, from: number, to: number, half: number) => {
      const [dx, dy] = heading(angle);
      const apex = 2 * to - from;
      ctx.moveTo(cx + dx * from - dy * half, cy + dy * from + dx * half);
      ctx.quadraticCurveTo(cx + dx * apex, cy + dy * apex, cx + dx * from + dy * half, cy + dy * from - dx * half);
    };
    const bead = (px: number, py: number, radius: number, color: string) => {
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, TAU);
      ctx.fillStyle = color;
      ctx.fill();
    };
    const glow = (px: number, py: number, radius: number, color: Rgb, strength: number) => {
      const light = ctx.createRadialGradient(px, py, 0, px, py, radius);
      for (const at of [0, 0.35, 0.65, 1]) light.addColorStop(at, css(color, strength * (1 - smooth(at))));
      ctx.fillStyle = light;
      ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);
    };
    /** Bass at 12 o'clock, air at 6. */
    const poles = (hues: readonly [Rgb, Rgb, Rgb], strength: number) => {
      const cap = lerp(0.5, 0.32, dark) / 2;
      const gradient = ctx.createLinearGradient(0, cy - SCALE * k, 0, cy + SCALE * k);
      gradient.addColorStop(cap, css(hues[0], strength));
      gradient.addColorStop(0.5, css(hues[1], strength));
      gradient.addColorStop(1 - cap, css(hues[2], strength));
      return gradient;
    };
    /** Chrome lit from one side; the light follows the glint on the record. */
    const metal = (lit: number, shade: number) => {
      const [dx, dy] = heading(this.spin);
      const r = TRACK * k;
      const gradient = ctx.createLinearGradient(cx - dx * r, cy - dy * r, cx + dx * r, cy + dy * r);
      gradient.addColorStop(0.12, css(chrome, shade));
      gradient.addColorStop(0.88, css(chrome, lit));
      return gradient;
    };

    ctx.lineJoin = 'round';
    const bloom = 0.55 + 0.5 * breath + 0.8 * kick;
    glow(cx - 34 * k, cy - 31 * k, 260 * k, veil[0], alpha(0.05, 0.24) * bloom);
    glow(cx + 38 * k, cy + 34 * k, 240 * k, veil[2], alpha(0.04, 0.17) * bloom);

    const post = POST * k;
    const run = halfW - Math.min(Math.max(halfW * 0.06, 12), 40) - post;
    if (run > 48) {
      this.horizon(ctx, { cx, cy, post, run, tall: Math.min(halfH * 0.36, run * 0.28, 104), k }, core, alpha);
    }

    ring((SCALE + TRACK) / 2 * k, (TRACK - SCALE) * k, css(chrome, 0.03));
    ring(COLLAR * k, 1, css(chrome, alpha(0.16, 0.14, 0.04)));
    ring(RACE * k, 1, css(chrome, alpha(0.14, 0.12, 0.03)));
    ring(SCALE * k, 1, css(chrome, alpha(0.3, 0.26, 0.06)));
    ring(TRACK * k, 1, css(chrome, alpha(0.18, 0.17, 0.05)));

    // A ring dies at the edge of the canvas; past the bezel the strands carry the front on.
    const foot = CROWN * k;
    const fadeRun = Math.max(halfH, TRACK * k + 12) - foot;
    for (const { age, strength } of this.waves) {
      const t = WAVE_SPEED * age / fadeRun;
      const light = strength * Math.max(1 - t, 0) ** 1.5 * alpha(0.46, 0.9, 0.06);
      if (light < 0.02) continue;
      const radius = foot + WAVE_SPEED * age;
      const hue = ramp(...core, clamp01(t));
      ring(radius, 11 * k, css(hue, light * dark * 0.12));
      ring(radius, 4.5 * k, css(hue, light * dark * 0.18));
      ring(radius, 1.1, css(hue, light));
    }

    // Treble micro-ticks hug the record and turn against the graduated bezel, whose marks rise as
    // a wavefront passes underneath them.
    let raised = 0;
    for (const { age, strength } of this.waves) {
      raised += strength / (1 + ((foot + WAVE_SPEED * age - SCALE * k) / 26) ** 2);
    }
    raised = Math.min(raised, 1) * 3 * k;
    ctx.beginPath();
    for (let i = 0; i < 120; i++) {
      const fold = i % 60;
      const band = 34 + (fold < 30 ? fold : 59 - fold);
      needle(i / 120 * TAU + this.drift * 2, MICRO * k, (MICRO + 2.2 + 8 * this.level[band]) * k, 0.62);
    }
    const plate = metal(alpha(0.52, 0.5, 0.1), alpha(0.24, 0.18, 0.06));
    ctx.fillStyle = plate;
    ctx.fill();
    ctx.beginPath();
    for (let i = 0; i < 180; i++) {
      if (i % 15) mark(i / 180 * TAU - this.drift, SCALE * k, (SCALE + (i % 5 ? 4 : 7)) * k + raised);
    }
    // Ten vernier divisions span nine of the 2° marks; the index hand is its zero.
    for (let i = -5; i <= 5; i++) if (i) mark(i * 1.8 / 360 * TAU, (SCALE - 6) * k, SCALE * k - 1);
    ctx.lineWidth = 1;
    ctx.strokeStyle = plate;
    ctx.stroke();

    const needles = Array.from({ length: HALF_NEEDLES }, (_, i) => {
      const angle = (2 * i + 1) / 360 * TAU;
      const level = this.shown(this.level, angle / Math.PI);
      const peak = Math.max(this.shown(this.peak, angle / Math.PI), level);
      return { angle, level, peak, tip: crown + 5 * k + level * reach };
    });
    if (dark > 0.01) {
      ctx.beginPath();
      for (const { angle, level, tip } of needles) {
        if (level < 0.06) continue;
        needle(angle, crown, tip + 5 * k, 1.9 + 0.34 * level);
        needle(-angle, crown, tip + 5 * k, 1.9 + 0.34 * level);
      }
      ctx.fillStyle = poles(veil, 0.46 * dark);
      ctx.fill();
    }
    this.cord(ctx, { cx, cy, k, crown, reach, needles });
    ctx.strokeStyle = poles(veil, alpha(0.62, 0.56, 0.1));
    ctx.lineWidth = 1.1;
    ctx.stroke();

    const crownInk = poles(core, alpha(0.94, 0.94, 0.02));
    ctx.beginPath();
    for (const { angle, level, tip } of needles) {
      needle(angle, crown, tip + 2.5 * k, 0.92 + 0.34 * level);
      needle(-angle, crown, tip + 2.5 * k, 0.92 + 0.34 * level);
    }
    ctx.fillStyle = crownInk;
    ctx.fill();
    ctx.beginPath();
    for (const { angle, level, peak, tip } of needles) {
      // A cap widens as it lets go of its needle.
      const hang = Math.min((peak - level) * reach / (6 * k), 1);
      if (hang < 0.12) continue;
      const radius = tip + (peak - level) * reach + 4.2 * k;
      const span = 0.72 * hang * TAU / 360;
      for (const at of [angle - TAU / 4, -angle - TAU / 4]) {
        ctx.moveTo(cx + Math.cos(at - span) * radius, cy + Math.sin(at - span) * radius);
        ctx.arc(cx, cy, radius, at - span, at + span);
      }
    }
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = crownInk;
    ctx.stroke();

    // The playback arc warms into ember behind its head; the index hand marks the start.
    const head = this.position * TAU;
    ctx.beginPath();
    for (let i = 0; i < 180; i += 15) mark(i / 180 * TAU - this.drift, SCALE * k - 1, (SCALE + 10.5) * k + raised);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = metal(alpha(0.9, 0.92, 0.06), alpha(0.58, 0.5, 0.08));
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, TRACK * k, -TAU / 4, head - TAU / 4);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const from = Math.max(head - 0.6, 0);
      const step = (head - from) / 12;
      ctx.beginPath();
      ctx.arc(cx, cy, TRACK * k, from + step * i - TAU / 4, from + step * (i + 1.1) - TAU / 4);
      ctx.lineWidth = 2.5 * (i + 1) / 12;
      ctx.strokeStyle = css(ember, 1);
      ctx.stroke();
    }
    ctx.beginPath();
    mark(0, INDEX * k, (TRACK - 5) * k);
    ctx.lineWidth = 1.9;
    ctx.stroke();

    for (const [rate, phase, level, hue] of [
      [6, 0.9, bass, core[0]], [-9, 3.1, voice, core[1]], [13, 5, air, core[2]],
    ] as const) {
      const angle = this.drift * rate + phase;
      const trail = Math.sign(rate) * (0.1 + 0.05 * Math.abs(rate));
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        const [a, b] = [angle - trail * i / 8 - TAU / 4, angle - trail * (i + 1) / 8 - TAU / 4];
        ctx.arc(cx, cy, RACE * k, Math.min(a, b), Math.max(a, b));
        ctx.lineWidth = 1.8 * (1 - i / 8);
        ctx.strokeStyle = css(chrome, alpha(0.4, 0.4));
        ctx.stroke();
      }
      const [dx, dy] = heading(angle);
      glow(cx + dx * RACE * k, cy + dy * RACE * k, 9, hue, alpha(0.16, 0.55, 0.05) * (0.3 + level));
      bead(cx + dx * RACE * k, cy + dy * RACE * k, 1.9 + 0.9 * level, css(hue, 1));
    }
    if (run > 48) {
      bead(cx - post, cy, 2.2, css(chrome, 0.9));
      bead(cx + post, cy, 2.2, css(chrome, 0.9));
    }
    bead(cx, cy - INDEX * k, 2.3, css(ember, 1));
    const [hx, hy] = [cx + Math.sin(head) * TRACK * k, cy - Math.cos(head) * TRACK * k];
    glow(hx, hy, 15, ember, alpha(0.3, 0.7) * (0.72 + 0.28 * kick));
    bead(hx, hy, 4 + 0.8 * kick, css(ember, 1));
    bead(hx, hy, 1.5, css(HOT, 1));

    this.disc(ctx, cx, cy, DISC * k, chrome);
  }

  /** Catmull-Rom sample of the shown bands from 12 (0) to 6 o'clock (1), reflected at both ends. */
  private shown(bands: Float32Array, t: number): number {
    const last = LAST_BAND - FIRST_BAND;
    const u = clamp01(t) * last;
    const i = Math.min(Math.floor(u), last - 1);
    const at = (j: number) => bands[FIRST_BAND + (j < 0 ? -j : j > last ? 2 * last - j : j)];
    const [p0, p1, p2, p3, f] = [at(i - 1), at(i), at(i + 1), at(i + 2), u - i];
    return clamp01(p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0))));
  }

  /** Two closed waveforms twisted into one cord that leans with the silhouette of the crown. */
  private cord(ctx: CanvasRenderingContext2D, { cx, cy, k, crown, reach, needles }: {
    cx: number; cy: number; k: number; crown: number; reach: number;
    needles: { angle: number; peak: number }[];
  }) {
    const [round, lean, oval] = [0, 1, 2].map(order =>
      needles.reduce((sum, { angle, peak }) => sum + peak * Math.cos(angle * order), 0) / HALF_NEEDLES * (order ? 2 : 1));
    const ceiling = (RACE - 10) * k;
    const sway = (2 + 6 * this.voice) * k;
    const ripple = (0.4 + 2.5 * this.voice) * k;
    const twist = (1.6 + 6 * this.air) * k;
    ctx.beginPath();
    for (const side of [1, -1]) {
      for (let i = 0; i <= KNOTS; i++) {
        const a = i / KNOTS * TAU;
        const crest = crown + 22 * k + (round + lean * Math.cos(a) + oval * Math.cos(2 * a)) * reach * 0.88;
        const radius = Math.min(crest, ceiling)
          + Math.sin(this.flow * 24 + 3 * a) * sway
          + Math.sin(-this.flow * 46 + 1.7 + 8 * a) * ripple
          + side * Math.sin(this.flow * 96 + 20 * a) * twist;
        const [px, py] = [cx + Math.sin(a) * radius, cy - Math.cos(a) * radius];
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
    }
  }

  /**
   * A bundle of strands per side, tied to the bezel. Loudness sways them and every wavefront that
   * leaves the dial runs on along them. The sides are point-symmetric, as if one string passed
   * behind the dial.
   */
  private horizon(
    ctx: CanvasRenderingContext2D,
    { cx, cy, post, run, tall, k }: { cx: number; cy: number; post: number; run: number; tall: number; k: number },
    core: readonly [Rgb, Rgb, Rgb],
    alpha: (paper: number, night: number, frosted?: number) => number,
  ) {
    const sway = tall * (0.2 + 0.7 * this.bass);
    const voice = tall * (0.05 + 0.5 * this.voice);
    const air = tall * 0.2 * this.air;
    const foot = CROWN * k - post;
    const points = Math.ceil(run / 5);
    for (let strand = STRANDS - 1; strand >= 0; strand--) {
      const depth = strand / (STRANDS - 1);
      const ys = Array.from({ length: points + 1 }, (_, i) => {
        const d = i / points * run;
        let bend = Math.sin(-this.flow * 26 + strand * 0.26 + TAU * d / 310) * sway
          + Math.sin(-this.flow * 47 + strand * 0.42 + 1.1 + TAU * d / 146) * voice
          + Math.sin(-this.flow * 95 + strand * 0.7 + TAU * d / 58) * air;
        for (const { age, strength } of this.waves) {
          const q = (d - foot - WAVE_SPEED * age - strand * 5) / 58;
          if (Math.abs(q) < 1) bend += Math.cos(q * 4.4) * (1 - q * q) ** 2 * strength * (1 - age / WAVE_LIFE_SEC) * tall * 0.72;
        }
        // Tied at the post, widest close to it, still at the margin.
        const u = i / points;
        return bend * smooth(u / 0.24) * (1 - u) * (1 - 0.35 * u) * (1 - 0.42 * depth);
      });
      const strength = alpha(lerp(0.92, 0.3, depth), lerp(0.96, 0.34, depth), 0.05);
      ctx.lineWidth = 0.9 + 0.5 * (1 - depth);
      for (const [side, near, far] of [[1, core[1], core[2]], [-1, core[1], core[0]]] as const) {
        const ink = ctx.createLinearGradient(cx + side * post, 0, cx + side * (post + run), 0);
        ink.addColorStop(0.08, css(near, strength));
        ink.addColorStop(1, css(far, strength * 0.1));
        ctx.beginPath();
        ys.forEach((bend, i) => ctx.lineTo(cx + side * (post + i / points * run), cy + side * bend));
        ctx.strokeStyle = ink;
        ctx.stroke();
      }
    }
  }

  private disc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, chrome: Rgb) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fillStyle = '#17181a';
    ctx.fill();
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.rotate(this.spin);
    if (this.record.complete && this.record.naturalWidth) ctx.drawImage(this.record, -r, -r, r * 2, r * 2);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.lineWidth = 1;
    ctx.strokeStyle = css(chrome, 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.15, 0, TAU);
    ctx.fillStyle = 'rgba(11,10,9,.7)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.3)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.045, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.fill();
  }
}
