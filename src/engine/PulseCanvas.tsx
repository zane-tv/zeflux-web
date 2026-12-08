import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { AtmosphereId, LiveAudioFrame } from '../types/studio';

export interface PulseRenderParams {
  timeSec: number;
  vinylAngle: number;
  darkT: number;
  glassT: number;
  morph: number;
  mouseX: number;
  mouseY: number;
  motionScale: number;
  audio: LiveAudioFrame;
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

const COL_EGGSHELL: RGB = { r: 246, g: 244, b: 239 }; // #f6f4ef
const COL_OBSIDIAN: RGB = { r: 9, g: 10, b: 12 }; // #090a0c
const COL_DARK_GLASS: RGB = { r: 12, g: 15, b: 22 }; // #0c0f16
const COL_INK: RGB = { r: 22, g: 21, b: 20 }; // #161514
const COL_CHALK: RGB = { r: 247, g: 245, b: 242 }; // #f7f5f2
const COL_WHITE: RGB = { r: 255, g: 255, b: 255 };
const COL_VIOLET: RGB = { r: 123, g: 92, b: 255 }; // #7b5cff
const COL_COBALT: RGB = { r: 4, g: 71, b: 255 }; // #0447ff
const COL_ROSE: RGB = { r: 255, g: 79, b: 139 }; // #ff4f8b
const COL_EMBER: RGB = { r: 255, g: 71, b: 4 }; // #ff4704
const COL_CYAN: RGB = { r: 79, g: 209, b: 255 }; // #4fd1ff

function clamp01(v: number): number {
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
}

function sstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(a: RGB, b: RGB, t: number): RGB {
  const k = clamp01(t);
  return {
    r: a.r + (b.r - a.r) * k,
    g: a.g + (b.g - a.g) * k,
    b: a.b + (b.b - a.b) * k,
  };
}

function rgbaStr(c: RGB, a: number): string {
  return `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${clamp01(a).toFixed(4)})`;
}

// Seamless periodic 3-stop harmonic color ring: Violet/Cobalt -> Rose -> Ember -> Violet
function pulseCrownColor(frac: number, cLow: RGB, cMid: RGB, cHigh: RGB): RGB {
  const f = ((frac % 1) + 1) % 1;
  if (f < 1 / 3) return lerpRgb(cLow, cMid, f * 3);
  if (f < 2 / 3) return lerpRgb(cMid, cHigh, (f - 1 / 3) * 3);
  return lerpRgb(cHigh, cLow, (f - 2 / 3) * 3);
}

/**
 * Renders Zeflux's signature zero-shader pure-vector `Pulse` orbital instrument
 * onto a DPR-scaled Canvas2D context at 60-120fps.
 */
export function renderPulseFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: PulseRenderParams,
): void {
  if (width < 16 || height < 16) return;

  const { timeSec: t, vinylAngle, darkT, glassT, morph, mouseX, mouseY, motionScale, audio } =
    params;

  const atm = clamp01(darkT);
  const gt = clamp01(glassT);
  const ms = clamp01(motionScale);

  const bass = clamp01(audio.bass);
  const mid = clamp01(audio.mid);
  const treble = clamp01(audio.treble);
  const rms = clamp01(audio.rms);
  const beat = clamp01(audio.beat);
  const vocal = clamp01(mid * 0.72 + treble * 0.28);
  const bands = audio.bands;

  // Harmonize focal center identically with Resonant Chromatic Orb
  const minDim = Math.min(width, height);
  const aspect = width / Math.max(height, 1);
  const isWide = sstep(1.1, 1.48, aspect);

  const anchorX = lerp(0.0, 0.27, isWide);
  const anchorY = lerp(0.14, 0.075, isWide);
  const cx = width * 0.5 + minDim * anchorX + mouseX * minDim * 0.026 * ms;
  const cy = height * 0.5 - minDim * anchorY - mouseY * minDim * 0.02 * ms;

  const morphScale = lerp(0.92, 1.0, clamp01(morph));
  const scale = Math.min(Math.max(minDim / 480, 0.48), 1.48) * morphScale;

  const cLow = lerpRgb(COL_VIOLET, COL_COBALT, 0.34);
  const cMid = COL_ROSE;
  const cHigh = COL_EMBER;
  const chromeLine = lerpRgb(COL_INK, lerpRgb(COL_CHALK, COL_WHITE, gt * 0.5), atm);

  // ---------------------------------------------------------------------------
  // 0. Tri-Atmosphere Backdrop (Obsidian / Dark Glass / Editorial Light)
  // ---------------------------------------------------------------------------
  const darkBase = lerpRgb(COL_OBSIDIAN, COL_DARK_GLASS, gt);
  const bg = lerpRgb(COL_EGGSHELL, darkBase, atm);
  ctx.fillStyle = rgbaStr(bg, 1);
  ctx.fillRect(0, 0, width, height);

  // Dark Glass 4-layer overhead skylight & corner vibrancy glow
  if (atm > 0.05 && gt > 0.02) {
    const topGlow = ctx.createRadialGradient(
      width * 0.5,
      0,
      0,
      width * 0.5,
      height * 0.08,
      Math.max(width, height) * 0.65,
    );
    topGlow.addColorStop(0, rgbaStr(lerpRgb(COL_CYAN, COL_VIOLET, 0.55), 0.16 * atm * gt));
    topGlow.addColorStop(1, rgbaStr(COL_DARK_GLASS, 0));
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, width, height);

    const cornerGlow = ctx.createRadialGradient(
      width * 0.9,
      height * 0.85,
      0,
      width * 0.9,
      height * 0.85,
      Math.max(width, height) * 0.52,
    );
    cornerGlow.addColorStop(0, rgbaStr(COL_EMBER, 0.1 * atm * gt));
    cornerGlow.addColorStop(1, rgbaStr(COL_DARK_GLASS, 0));
    ctx.fillStyle = cornerGlow;
    ctx.fillRect(0, 0, width, height);
  }

  // Whisper Focal Radial Aura behind the orbital vinyl instrument
  const auraOuterR = (218 + bass * 28 + beat * 16) * scale;
  const auraGrad = ctx.createRadialGradient(cx, cy, 24 * scale, cx, cy, auraOuterR);
  const auraStrength = lerp(0.11, 0.24 + gt * 0.06, atm) * (0.76 + rms * 0.45);
  auraGrad.addColorStop(0, rgbaStr(COL_EMBER, auraStrength * 0.85));
  auraGrad.addColorStop(0.42, rgbaStr(cMid, auraStrength * 0.55));
  auraGrad.addColorStop(0.75, rgbaStr(cLow, auraStrength * 0.28));
  auraGrad.addColorStop(1, rgbaStr(bg, 0));
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, auraOuterR, 0, Math.PI * 2);
  ctx.fill();

  // ---------------------------------------------------------------------------
  // 1. Architectural Horizon Datum Hairlines
  // ---------------------------------------------------------------------------
  const ring3R = (168 + bass * 10 + beat * 5) * scale;
  const axisMargin = Math.min(Math.max(width * 0.04, 16), 56);
  const leftEnd = Math.max(cx - ring3R - 18 * scale, axisMargin);
  const rightStart = Math.min(cx + ring3R + 18 * scale, width - axisMargin);
  const axisAlpha = clamp01(0.09 + 0.07 * atm + 0.04 * gt);

  if (leftEnd > axisMargin + 8) {
    const gL = ctx.createLinearGradient(axisMargin, cy, leftEnd, cy);
    gL.addColorStop(0, rgbaStr(chromeLine, 0));
    gL.addColorStop(1, rgbaStr(chromeLine, axisAlpha));
    ctx.strokeStyle = gL;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(axisMargin, cy);
    ctx.lineTo(leftEnd, cy);
    ctx.stroke();
  }
  if (width - axisMargin > rightStart + 8) {
    const gR = ctx.createLinearGradient(rightStart, cy, width - axisMargin, cy);
    gR.addColorStop(0, rgbaStr(chromeLine, axisAlpha));
    gR.addColorStop(1, rgbaStr(chromeLine, 0));
    ctx.strokeStyle = gR;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rightStart, cy);
    ctx.lineTo(width - axisMargin, cy);
    ctx.stroke();
  }

  // ---------------------------------------------------------------------------
  // 2. Twin Intersecting Harmonic Waveforms + Orbital Lissajous Curves
  // ---------------------------------------------------------------------------
  const waveX0 = axisMargin * 0.4;
  const waveW = Math.max(width - axisMargin * 0.8, 32);
  const segments = 88;
  const maxWaveAmp = Math.min(Math.max(height * 0.13, 24), 84) * scale;
  const amp1 = maxWaveAmp * (0.2 + vocal * 0.56 + mid * 0.28 + beat * 0.16);
  const amp2 = maxWaveAmp * (0.15 + mid * 0.44 + bass * 0.24 + treble * 0.28);

  const gradWave1 = ctx.createLinearGradient(waveX0, cy, waveX0 + waveW, cy);
  const wAlpha1 = clamp01(0.32 + vocal * 0.34 + atm * 0.14 + gt * 0.08);
  gradWave1.addColorStop(0, rgbaStr(cLow, 0));
  gradWave1.addColorStop(0.22, rgbaStr(lerpRgb(cLow, COL_CYAN, gt * 0.3), wAlpha1));
  gradWave1.addColorStop(0.55, rgbaStr(cMid, wAlpha1));
  gradWave1.addColorStop(0.84, rgbaStr(cHigh, wAlpha1));
  gradWave1.addColorStop(1, rgbaStr(cHigh, 0));

  ctx.save();
  ctx.strokeStyle = gradWave1;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const x = waveX0 + u * waveW;
    const env = Math.pow(Math.max(Math.sin(u * Math.PI), 0), 1.3);
    const bandIdx = Math.min(63, Math.round(u * 48));
    const bv = clamp01(bands[bandIdx] ?? 0);
    const p1 =
      Math.sin(u * Math.PI * 4 - t * 1.45 * ms + mouseX * 0.9) * 0.6 +
      Math.sin(u * Math.PI * 9 + t * 2.1 * ms) * 0.24 +
      Math.cos(u * Math.PI * 14 - t * 2.85 * ms) * (0.14 + bv * 0.3);
    const y = cy + p1 * amp1 * env;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const gradWave2 = ctx.createLinearGradient(waveX0, cy, waveX0 + waveW, cy);
  const wAlpha2 = clamp01(0.2 + mid * 0.28 + atm * 0.1 + gt * 0.06);
  gradWave2.addColorStop(0, rgbaStr(cMid, 0));
  gradWave2.addColorStop(0.3, rgbaStr(cMid, wAlpha2));
  gradWave2.addColorStop(0.7, rgbaStr(cHigh, wAlpha2));
  gradWave2.addColorStop(1, rgbaStr(cLow, 0));

  ctx.strokeStyle = gradWave2;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const x = waveX0 + u * waveW;
    const env = Math.pow(Math.max(Math.sin(u * Math.PI), 0), 1.35);
    const bandIdx = Math.min(63, Math.round((1 - u) * 48));
    const bv = clamp01(bands[bandIdx] ?? 0);
    const p2 =
      Math.sin(u * Math.PI * 5 + t * 1.18 * ms + 1.15 - mouseY * 0.8) * 0.56 +
      Math.cos(u * Math.PI * 11 - t * 1.92 * ms) * 0.28 +
      Math.sin(u * Math.PI * 18 + t * 2.6 * ms) * (0.14 + bv * 0.24);
    const y = cy + p2 * amp2 * env;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Twin Intersecting Harmonic Lissajous Loops orbiting the dial
  const lissRx = (154 + mid * 18 + beat * 8) * scale;
  const lissRy = (128 + vocal * 20 + treble * 10) * scale;
  const lissSteps = 128;

  for (let k = 0; k < 2; k++) {
    const fx = k === 0 ? 3 : 2;
    const fy = k === 0 ? 2 : 3;
    const phaseShift = t * (k === 0 ? 0.34 : -0.28) * ms + k * 1.35 + mouseX * 0.45;
    const rot = vinylAngle * (k === 0 ? 0.14 : -0.11) + k * 0.62;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const lissAlpha = clamp01((k === 0 ? 0.2 : 0.14) + rms * 0.16 + atm * 0.08);
    ctx.strokeStyle = rgbaStr(k === 0 ? lerpRgb(cLow, COL_CYAN, 0.35) : cHigh, lissAlpha);
    ctx.lineWidth = k === 0 ? 1.2 : 0.95;
    ctx.beginPath();
    for (let i = 0; i <= lissSteps; i++) {
      const th = (i / lissSteps) * Math.PI * 2;
      const lx = Math.sin(fx * th + phaseShift) * lissRx;
      const ly = Math.sin(fy * th) * lissRy;
      const rx = cx + lx * cosR - ly * sinR;
      const ry = cy + lx * sinR + ly * cosR;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.stroke();
  }
  ctx.restore();

  // ---------------------------------------------------------------------------
  // 3. Expanding Beat-Onset Resonance Ripples & Dual Breathing Rings
  // ---------------------------------------------------------------------------
  const rippleStart = 96 * scale;
  const rippleSpan = 122 * scale;

  if (beat > 0.04) {
    const pBeat = clamp01(1 - beat);
    const rBeat = rippleStart + pBeat * rippleSpan * 0.92;
    const fade = (1 - pBeat) * (1 - pBeat);
    const aBeat = clamp01(fade * (0.48 + 0.16 * atm + 0.08 * gt));
    if (aBeat > 0.01) {
      ctx.strokeStyle = rgbaStr(lerpRgb(cHigh, cMid, pBeat), aBeat);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, rBeat, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  for (let k = 0; k < 2; k++) {
    const phase = (t * 0.38 * ms + k * 0.5) % 1;
    const rRip = rippleStart + phase * rippleSpan;
    const env = (1 - phase) * (1 - phase) * clamp01(phase * 4);
    const aRip = clamp01(env * (0.28 + rms * 0.45 + beat * 0.35) * (0.36 + 0.18 * atm));
    if (aRip > 0.008) {
      const colRip = k === 0 ? lerpRgb(cLow, cMid, phase) : lerpRgb(cMid, cHigh, phase);
      ctx.strokeStyle = rgbaStr(colRip, aRip);
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.arc(cx, cy, rRip, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Precision Concentric Orbital Dial Rings & Rotating Vernier Ticks
  // ---------------------------------------------------------------------------
  const ring1R = (104 + bass * 5) * scale;
  const ring2R = (135 + bass * 8 + beat * 3) * scale;

  const rings: Array<[number, number, number]> = [
    [ring1R, 1.2, clamp01(0.22 + 0.12 * atm + 0.08 * gt + beat * 0.1)],
    [ring2R, 1.0, clamp01(0.14 + 0.07 * atm + 0.06 * gt)],
    [ring3R, 1.0, clamp01(0.1 + 0.06 * atm + 0.05 * gt)],
  ];
  for (const [r, lw, alpha] of rings) {
    ctx.strokeStyle = rgbaStr(chromeLine, alpha);
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Slowly rotating compass vernier ticks
  const compassRot = vinylAngle * 0.26;
  ctx.save();
  // 60 micro-degree bezel ticks along ring3
  ctx.strokeStyle = rgbaStr(chromeLine, clamp01(0.11 + 0.06 * atm + 0.04 * gt));
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  for (let i = 0; i < 60; i++) {
    if (i % 5 === 0) continue;
    const th = compassRot - Math.PI * 0.5 + (i * Math.PI * 2) / 60;
    const cosT = Math.cos(th);
    const sinT = Math.sin(th);
    ctx.moveTo(cx + cosT * (ring3R - 2.4 * scale), cy + sinT * (ring3R - 2.4 * scale));
    ctx.lineTo(cx + cosT * (ring3R + 1.8 * scale), cy + sinT * (ring3R + 1.8 * scale));
  }
  ctx.stroke();

  // 8 minor hour ticks
  ctx.strokeStyle = rgbaStr(chromeLine, clamp01(0.2 + 0.1 * atm + 0.08 * gt));
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    if (i % 3 === 0) continue;
    const th = compassRot - Math.PI * 0.5 + (i * Math.PI * 2) / 12;
    const cosT = Math.cos(th);
    const sinT = Math.sin(th);
    ctx.moveTo(cx + cosT * (ring3R - 5.2 * scale), cy + sinT * (ring3R - 5.2 * scale));
    ctx.lineTo(cx + cosT * (ring3R + 4.2 * scale), cy + sinT * (ring3R + 4.2 * scale));
  }
  ctx.stroke();

  // 4 major cardinal vernier ticks
  ctx.strokeStyle = rgbaStr(chromeLine, clamp01(0.36 + 0.16 * atm + 0.1 * gt));
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 12; i += 3) {
    const th = compassRot - Math.PI * 0.5 + (i * Math.PI * 2) / 12;
    const cosT = Math.cos(th);
    const sinT = Math.sin(th);
    ctx.moveTo(cx + cosT * (ring2R - 4 * scale), cy + sinT * (ring2R - 4 * scale));
    ctx.lineTo(cx + cosT * (ring3R + 8.5 * scale), cy + sinT * (ring3R + 8.5 * scale));
  }
  ctx.stroke();

  // Precision Ember north compass index jewel pip
  const northTh = compassRot - Math.PI * 0.5;
  const pipR = ring3R + 13 * scale;
  const pipX = cx + Math.cos(northTh) * pipR;
  const pipY = cy + Math.sin(northTh) * pipR;
  const pipSz = (2.6 + beat * 1.1) * scale;
  const pipGlow = ctx.createRadialGradient(pipX, pipY, 0, pipX, pipY, pipSz * 4.2);
  pipGlow.addColorStop(0, rgbaStr(COL_EMBER, 0.55));
  pipGlow.addColorStop(1, rgbaStr(COL_EMBER, 0));
  ctx.fillStyle = pipGlow;
  ctx.beginPath();
  ctx.arc(pipX, pipY, pipSz * 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = rgbaStr(COL_EMBER, 0.95);
  ctx.beginPath();
  ctx.arc(pipX, pipY, pipSz, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ---------------------------------------------------------------------------
  // 5. 64-Band Radial Bark Spectrum Crown (Violet/Cobalt -> Rose -> Ember)
  // ---------------------------------------------------------------------------
  const innerBase = (97 + bass * 4.2) * scale;
  const maxReach = 66 * scale;
  const crownRot = vinylAngle * 0.08;
  const needleW = Math.min(Math.max(2.2 * scale, 1.35), 2.75);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = needleW;

  for (let i = 0; i < 64; i++) {
    const prev = clamp01(bands[(i + 63) & 63] ?? 0);
    const cur = clamp01(bands[i] ?? 0);
    const next = clamp01(bands[(i + 1) & 63] ?? 0);
    const smoothed = prev * 0.2 + cur * 0.6 + next * 0.2;
    const energy = clamp01(Math.max(smoothed * 0.94 + rms * 0.08, 0.06));

    const len = 5 * scale + Math.pow(energy, 0.88) * maxReach * (0.9 + beat * 0.18);
    const r0 = innerBase;
    const r1 = Math.min(r0 + len, 174 * scale);

    const th = crownRot - Math.PI * 0.5 + (i * Math.PI * 2) / 64;
    const cosT = Math.cos(th);
    const sinT = Math.sin(th);
    const x0 = cx + cosT * r0;
    const y0 = cy + sinT * r0;
    const x1 = cx + cosT * r1;
    const y1 = cy + sinT * r1;

    const baseHue = pulseCrownColor(i / 64, cLow, cMid, cHigh);
    const needleCol =
      atm < 0.5
        ? lerpRgb(lerpRgb(COL_INK, baseHue, clamp01(0.4 + energy * 0.6)), baseHue, atm * 2)
        : lerpRgb(baseHue, COL_WHITE, clamp01(energy * 0.22 + gt * 0.12));

    const alpha = clamp01(0.36 + energy * 0.6 + beat * 0.08);
    ctx.strokeStyle = rgbaStr(needleCol, alpha);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    // Crisp luminous optical tip bead on energetic harmonic peaks
    if (energy > 0.26) {
      const tipCol = lerpRgb(needleCol, COL_WHITE, (0.32 + gt * 0.24) * atm);
      ctx.fillStyle = rgbaStr(tipCol, alpha);
      ctx.beginPath();
      ctx.arc(x1, y1, needleW * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // ---------------------------------------------------------------------------
  // 6. Spinning Glass Vinyl Disc Core + Ember #ff4704 Vocal Halo
  // ---------------------------------------------------------------------------
  const discR = 84 * scale;

  // Ember breathing vocal halo directly hugging the spinning glass vinyl rim
  const haloR = discR + (10 + vocal * 14 + beat * 8) * scale;
  const emberHalo = ctx.createRadialGradient(cx, cy, discR * 0.88, cx, cy, haloR);
  const haloAlpha = clamp01((0.36 + vocal * 0.34 + beat * 0.24) * lerp(0.75, 1.0, atm));
  emberHalo.addColorStop(0, rgbaStr(COL_EMBER, haloAlpha));
  emberHalo.addColorStop(0.45, rgbaStr(COL_ROSE, haloAlpha * 0.42));
  emberHalo.addColorStop(1, rgbaStr(COL_EMBER, 0));
  ctx.fillStyle = emberHalo;
  ctx.beginPath();
  ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Glass vinyl disc body
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, discR, 0, Math.PI * 2);
  ctx.clip();

  const discBase = ctx.createRadialGradient(
    cx - discR * 0.28,
    cy - discR * 0.3,
    discR * 0.08,
    cx,
    cy,
    discR,
  );
  if (atm >= 0.5) {
    discBase.addColorStop(0, rgbaStr({ r: 34, g: 38, b: 52 }, 0.94));
    discBase.addColorStop(0.55, rgbaStr({ r: 15, g: 17, b: 24 }, 0.96));
    discBase.addColorStop(1, rgbaStr({ r: 8, g: 9, b: 13 }, 0.98));
  } else {
    discBase.addColorStop(0, rgbaStr({ r: 254, g: 252, b: 249 }, 0.96));
    discBase.addColorStop(0.6, rgbaStr({ r: 236, g: 232, b: 226 }, 0.96));
    discBase.addColorStop(1, rgbaStr({ r: 215, g: 210, b: 204 }, 0.98));
  }
  ctx.fillStyle = discBase;
  ctx.fillRect(cx - discR, cy - discR, discR * 2, discR * 2);

  // Rotating specular glass vinyl light wedges (iconic bowed vinyl highlight)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(vinylAngle * 0.55);
  for (let side = 0; side < 2; side++) {
    ctx.rotate(Math.PI);
    const sheenGrad = ctx.createLinearGradient(0, -discR, discR * 0.55, -discR * 0.15);
    const sheenCol = side === 0 ? COL_WHITE : lerpRgb(COL_CYAN, COL_EMBER, 0.45);
    const sheenA = atm >= 0.5 ? (side === 0 ? 0.16 : 0.11) : side === 0 ? 0.42 : 0.16;
    sheenGrad.addColorStop(0, rgbaStr(sheenCol, 0));
    sheenGrad.addColorStop(0.5, rgbaStr(sheenCol, sheenA));
    sheenGrad.addColorStop(1, rgbaStr(sheenCol, 0));
    ctx.fillStyle = sheenGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, discR, -Math.PI * 0.68, -Math.PI * 0.28);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Concentric etched vinyl micro-grooves
  const grooveCol = atm >= 0.5 ? COL_WHITE : COL_INK;
  for (let g = 0; g < 15; g++) {
    const gr = discR * (0.37 + g * 0.041);
    const wobble = 0.04 + 0.035 * Math.sin(g * 1.9 + vinylAngle * 2.0);
    ctx.strokeStyle = rgbaStr(grooveCol, wobble * (atm >= 0.5 ? 1.15 : 0.85));
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(cx, cy, gr, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Center brushed metallic label & rotating Resonant Aperture triple-arc emblem
  const labelR = discR * 0.31;
  const labelGrad = ctx.createRadialGradient(
    cx - labelR * 0.3,
    cy - labelR * 0.3,
    1,
    cx,
    cy,
    labelR,
  );
  labelGrad.addColorStop(0, rgbaStr(COL_EMBER, 0.92));
  labelGrad.addColorStop(0.58, rgbaStr(COL_ROSE, 0.82));
  labelGrad.addColorStop(1, rgbaStr(cLow, 0.9));
  ctx.fillStyle = labelGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, labelR, 0, Math.PI * 2);
  ctx.fill();

  // Rotating subtle Resonant Aperture arcs inside the center label
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(vinylAngle);
  ctx.strokeStyle = rgbaStr(COL_WHITE, 0.65);
  ctx.lineWidth = 1.2 * scale;
  for (let a = 0; a < 3; a++) {
    const startA = (a * Math.PI * 2) / 3 + 0.16;
    ctx.beginPath();
    ctx.arc(0, 0, labelR * 0.68, startA, startA + 1.22);
    ctx.stroke();
  }
  ctx.restore();

  // Precision machined spindle pinhole
  ctx.fillStyle = rgbaStr(bg, 0.98);
  ctx.beginPath();
  ctx.arc(cx, cy, 4.2 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgbaStr(COL_WHITE, atm >= 0.5 ? 0.36 : 0.65);
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();

  // Outer crisp Ember vocal rim stroke + glass bevel on the spinning vinyl disc
  ctx.strokeStyle = rgbaStr(COL_EMBER, clamp01(0.52 + vocal * 0.36 + beat * 0.18));
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, discR + 0.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = rgbaStr(COL_WHITE, atm >= 0.5 ? 0.24 : 0.65);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, discR - 1.2, -Math.PI * 0.85, -Math.PI * 0.15);
  ctx.stroke();
}

export interface PulseCanvasProps {
  atmosphere: AtmosphereId;
  audioRef: RefObject<LiveAudioFrame>;
  className?: string;
  interactive?: boolean;
}

/**
 * Standalone zero-WebGL pure-vector Pulse Canvas2D instrument.
 */
export function PulseCanvas({
  atmosphere,
  audioRef,
  className = '',
  interactive = true,
}: PulseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const atmRef = useRef<AtmosphereId>(atmosphere);
  atmRef.current = atmosphere;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mq.matches;
    const onMqChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    mq.addEventListener('change', onMqChange);

    const coarseMq = window.matchMedia('(pointer: coarse)');
    const computeIsMobile = () => coarseMq.matches || window.innerWidth < 768;
    let isMobile = computeIsMobile();

    let cssW = Math.max(canvas.clientWidth, 1);
    let cssH = Math.max(canvas.clientHeight, 1);
    const resize = () => {
      isMobile = computeIsMobile();
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(rect.width, 1);
      cssH = Math.max(rect.height, 1);
      const maxDpr = isMobile ? 1.25 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.max(Math.floor(cssW * dpr), 1);
      canvas.height = Math.max(Math.floor(cssH * dpr), 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    coarseMq.addEventListener('change', resize);
    window.addEventListener('resize', resize, { passive: true });

    let targetMX = 0;
    let targetMY = 0;
    let mouseX = 0;
    let mouseY = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || isMobile || e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetMX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      targetMY = Math.max(-1, Math.min(1, -(((e.clientY - rect.top) / rect.height) * 2 - 1)));
    };
    if (interactive) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    let darkT = atmRef.current === 'light' ? 0 : 1;
    let glassT = atmRef.current === 'dark-glass' ? 1 : 0;
    let vinylAngle = 0;
    let lastTs = performance.now();
    let lastRenderTs = 0;
    let rafId = 0;
    let disposed = false;
    let isIntersecting = true;
    let isPageVisible = document.visibilityState !== 'hidden';

    const isLoopActive = () => !disposed && isIntersecting && isPageVisible;

    const renderFrame = (now: number) => {
      const dt = Math.min(Math.max((now - lastTs) / 1000, 0.001), 0.08);
      lastTs = now;
      lastRenderTs = now;

      const smooth = 1 - Math.exp(-dt * 6.5);
      const targetDark = atmRef.current === 'light' ? 0 : 1;
      const targetGlass = atmRef.current === 'dark-glass' ? 1 : 0;
      darkT += (targetDark - darkT) * smooth;
      glassT += (targetGlass - glassT) * smooth;
      const allowPointer = interactive && !isMobile;
      mouseX += ((allowPointer ? targetMX : 0) - mouseX) * smooth;
      mouseY += ((allowPointer ? targetMY : 0) - mouseY) * smooth;

      const motionScale = reducedMotion ? 0.22 : 1.0;
      const audio = audioRef.current;
      vinylAngle += dt * (0.48 + audio.rms * 0.28) * motionScale;

      renderPulseFrame(ctx, cssW, cssH, {
        timeSec: now * 0.001,
        vinylAngle,
        darkT,
        glassT,
        morph: 1,
        mouseX,
        mouseY,
        motionScale,
        audio,
      });
    };

    const loop = (now: number) => {
      rafId = 0;
      if (!isLoopActive()) return;
      if (isMobile && lastRenderTs > 0 && now - lastRenderTs < 30) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      renderFrame(now);
      if (isLoopActive()) {
        rafId = requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!isLoopActive() || rafId !== 0) return;
      lastTs = performance.now();
      lastRenderTs = 0;
      rafId = requestAnimationFrame(loop);
    };

    const onVisibilityChange = () => {
      isPageVisible = document.visibilityState !== 'hidden';
      if (isLoopActive()) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isIntersecting = entry.isIntersecting;
          if (isLoopActive()) startLoop();
          else stopLoop();
        },
        { threshold: 0.01 },
      );
      io.observe(canvas);
    }

    renderFrame(performance.now());
    startLoop();

    return () => {
      disposed = true;
      stopLoop();
      ro.disconnect();
      io?.disconnect();
      mq.removeEventListener('change', onMqChange);
      coarseMq.removeEventListener('change', resize);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [audioRef, interactive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block h-full w-full ${className}`}
    />
  );
}
