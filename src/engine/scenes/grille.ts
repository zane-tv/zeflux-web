import type { LiveAudioFrame } from '../../types/studio';
import {
  type Box, type Instrument, type Look, type Rgb,
  CHALK, clamp01, COBALT, css, EMBER, INK, lerp, mix, ramp, ROSE, smooth, WHITE,
} from './instrument';

const TAU = Math.PI * 2;
/** Pitch groups across a quarter turn, low to high. A moment holds them and then the beat. */
const TONES = 16;
const PARTS = TONES + 1;
/** Seconds a wavefront needs to reach the far end of the panel. */
const TRAVEL_SEC = 1.25;
/** Recorded moments; together they outlast `TRAVEL_SEC`. */
const SLOTS = 128;
const SLOT_SEC = 1 / 96;
/** Radial resolution of the wave field the holes read from. */
const RADII = 96;
/** Steps from a hole at rest to a fully lit one, and of the flash a beat adds. */
const LEVELS = 32;
const FLASHES = 4;

interface Hole {
  x: number;
  y: number;
  /** Direction a passing wave pushes it. */
  dx: number;
  dy: number;
  /** Position in the wave field and among the tones. */
  radius: number;
  tone: number;
  /** Share of the full hole size left near the rim. */
  size: number;
}

/** Staggered concentric rings, cropped to a wide rounded panel whose rim holes shrink away. */
function layOut(w: number, h: number): { pitch: number; holes: Hole[] } {
  const halfW = w / 2 - Math.max(w * 0.03, 8);
  const halfH = Math.min(h / 2 - Math.max(h * 0.05, 8), halfW);
  const pitch = Math.min(Math.max(Math.sqrt(w * h / 4300), 8), 19);
  const holes: Hole[] = [{ x: 0, y: 0, dx: 0, dy: 0, radius: 0, tone: 0, size: 1 }];
  for (let ring = 1; ring <= halfW / pitch; ring++) {
    const r = ring * pitch;
    const count = 4 * Math.round(1.5 * ring);
    const snug = Math.min(TAU * r / (count * pitch), 1);
    for (let i = 0; i < count; i++) {
      const turn = (i + 0.5 * (ring % 2)) / count * TAU;
      const [dx, dy] = [Math.cos(turn), Math.sin(turn)];
      const beyond = Math.max(Math.abs(dx * r) - (halfW - halfH), 0);
      const inside = halfH - Math.hypot(beyond, dy * r);
      if (inside <= pitch * 0.5) continue;
      holes.push({
        x: dx * r, y: dy * r, dx, dy,
        radius: Math.min(r / halfW * (RADII - 1), RADII - 1.001),
        tone: Math.min(dy * dy * (TONES - 1), TONES - 1.001),
        size: snug * (0.34 + 0.66 * smooth(inside / (pitch * 5))),
      });
    }
  }
  return { pitch, holes };
}

/** Colour of a hole by tone, energy and flash: neutral until sound arrives. */
function palette({ dark, glass }: Look): string[] {
  const quiet = mix(INK, CHALK, dark);
  const quietAlpha = 0.24 - 0.06 * dark + 0.1 * glass;
  const tint = (hue: Rgb, lift: number) => mix(hue, mix(hue, WHITE, lift + 0.12 * glass), dark);
  const hues = [tint(COBALT, 0.14), tint(ROSE, 0.04), tint(EMBER, 0.06)] as const;
  const crest = mix(INK, WHITE, dark);
  const colors: string[] = [];
  for (let flash = 0; flash < FLASHES; flash++) {
    for (let k = 0; k < TONES; k++) {
      const hue = ramp(...hues, k / (TONES - 1));
      for (let i = 0; i < LEVELS; i++) {
        const energy = i / (LEVELS - 1);
        const lit = mix(mix(quiet, hue, smooth(energy / 0.35)), crest, flash / (FLASHES - 1) * 0.52);
        colors.push(css(lit, lerp(quietAlpha, 0.96, smooth(energy / 0.62))));
      }
    }
  }
  return colors;
}

/**
 * `Grille`: a loudspeaker panel with sound travelling through it. Distance from the centre is time
 * since the sound, direction is pitch: bass runs along the panel and treble across it.
 */
export class Grille implements Instrument {
  private now = new Float32Array(PARTS);
  private past = Array.from({ length: SLOTS }, () => new Float32Array(PARTS));
  private newest = 0;
  /** Slots elapsed since `newest` was recorded. */
  private phase = 0;
  private bed = new Float32Array(TONES);
  private field = Array.from({ length: RADII }, () => new Float32Array(PARTS));
  private panel = { w: 0, h: 0, ...layOut(0, 0) };
  private inks = { dark: -1, glass: -1, colors: [] as string[] };
  /** Circles waiting to be drawn, by colour: every shade is a single path. */
  private dots = Array.from({ length: FLASHES * TONES * LEVELS }, () => [] as number[]);

  step({ bands, beat }: LiveAudioFrame, dt: number) {
    const drift = 1 - Math.exp(-dt / 2.5);
    const next = new Float32Array(PARTS);
    for (let k = 0; k < TONES; k++) {
      const level = (bands[4 * k] + bands[4 * k + 1] + bands[4 * k + 2] + bands[4 * k + 3]) / 4;
      this.bed[k] += (level - this.bed[k]) * drift;
      const sill = 0.05 + 0.55 * this.bed[k];
      const lifted = clamp01((level - sill) / (0.8 - sill));
      next[k] = lifted * Math.sqrt(lifted);
    }
    next[TONES] = beat * beat;

    // Store every slot boundary passed on the way from the previous moment to this one.
    const slots = dt / SLOT_SEC;
    const end = this.phase + slots;
    for (let boundary = 1; boundary <= end; boundary++) {
      this.newest = (this.newest + 1) % SLOTS;
      const slot = this.past[this.newest];
      const t = (boundary - this.phase) / slots;
      for (let k = 0; k < PARTS; k++) slot[k] = lerp(this.now[k], next[k], t);
    }
    this.phase = end % 1;
    this.now = next;
  }

  /** Lay the last seconds out along the radius. Waves weaken on their way; the beat carries farther. */
  private spread() {
    const at = (back: number) => this.past[(this.newest + SLOTS - Math.min(back, SLOTS - 1)) % SLOTS];
    for (let i = 0; i < RADII; i++) {
      const way = i / (RADII - 1);
      const age = way * TRAVEL_SEC / SLOT_SEC;
      const back = Math.floor(age - this.phase);
      const [a, b, t] = age < this.phase
        ? [this.now, at(0), age / this.phase]
        : [at(back), at(back + 1), age - this.phase - back];
      for (let k = 0; k < PARTS; k++) {
        this.field[i][k] = lerp(a[k], b[k], t) * (1 - (k === TONES ? 0.4 : 0.55) * way);
      }
    }
  }

  paint(ctx: CanvasRenderingContext2D, { x, y, w, h }: Box, look: Look) {
    if (this.panel.w !== w || this.panel.h !== h) this.panel = { w, h, ...layOut(w, h) };
    if (this.inks.dark !== look.dark || this.inks.glass !== look.glass) {
      this.inks = { ...look, colors: palette(look) };
    }
    this.spread();

    const { pitch, holes } = this.panel;
    const [cx, cy] = [x + w / 2, y + h / 2];
    const bloom = look.dark * (1 - 0.4 * look.glass);
    const halos: number[][] = Array.from({ length: TONES }, () => []);
    for (const hole of holes) {
      const [i, k] = [Math.floor(hole.radius), Math.floor(hole.tone)];
      const [out, up] = [hole.radius - i, hole.tone - k];
      const [near, far] = [this.field[i], this.field[i + 1]];
      const tone = lerp(lerp(near[k], near[k + 1], up), lerp(far[k], far[k + 1], up), out);
      const beat = lerp(near[TONES], far[TONES], out);
      const energy = Math.min(tone * 0.8 + beat * 0.75, 1);
      const r = pitch * hole.size * (0.15 + 0.31 * energy);
      const push = pitch * (0.42 * beat + 0.12 * tone);
      const [px, py] = [cx + hole.x + hole.dx * push, cy + hole.y + hole.dy * push];
      const flash = Math.round(clamp01((beat - 0.3) / 0.7) * (FLASHES - 1));
      const shade = Math.round(hole.tone) * LEVELS + Math.round(energy * (LEVELS - 1));
      this.dots[flash * TONES * LEVELS + shade].push(px, py, r);
      if (bloom > 0.01 && energy > 0.5) halos[Math.round(hole.tone)].push(px, py, r * 2.1);
    }

    const circles = (list: number[], color: string) => {
      ctx.beginPath();
      for (let i = 0; i < list.length; i += 3) {
        ctx.moveTo(list[i] + list[i + 2], list[i + 1]);
        ctx.arc(list[i], list[i + 1], list[i + 2], 0, TAU);
      }
      ctx.fillStyle = color;
      ctx.fill();
      list.length = 0;
    };
    ctx.globalAlpha = 0.075 * bloom;
    halos.forEach((list, k) => list.length && circles(list, this.inks.colors[k * LEVELS + LEVELS - 1]));
    ctx.globalAlpha = 1;
    this.dots.forEach((list, i) => list.length && circles(list, this.inks.colors[i]));
  }
}
