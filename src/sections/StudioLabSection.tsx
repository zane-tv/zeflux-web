import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import { motion } from 'framer-motion';
import { Disc3, RotateCcw, Volume2, VolumeX, Waves } from 'lucide-react';
import type { AmbientLayerId, AtmosphereId, LiveAudioFrame } from '../types/studio';
import type { TranslationSchema } from '../i18n/translations';
import { EQ_LABELS, EQ_PRESETS } from '../data/zefluxData';
import type { EqPresetId } from '../data/zefluxData';
import { SpotlightCard } from '../components/SpotlightCard';
import { ZefluxLogo } from '../components/ZefluxLogo';

interface StudioLabSectionProps {
  audioRef: RefObject<LiveAudioFrame>;
  atmosphere: AtmosphereId;
  isSoundLive: boolean;
  onToggleSound: () => void;
  eqGains: number[];
  onEqChange: (gains: number[]) => void;
  ambientLevels: Record<AmbientLayerId, number>;
  onAmbientChange: (layer: AmbientLayerId, level: number) => void;
  t: TranslationSchema;
}

const SVG_W = 560;
const SVG_H = 204;
const PAD_X = 34;
const PAD_TOP = 24;
const PAD_BOTTOM = 18;
const PLOT_H = SVG_H - PAD_TOP - PAD_BOTTOM;

const PRESET_ORDER: EqPresetId[] = ['flat', 'warm', 'bass', 'vocal', 'night'];
const AMBIENT_ORDER: AmbientLayerId[] = ['vinyl', 'rain', 'brown'];

function gainToY(db: number): number {
  const clamped = Math.max(-12, Math.min(12, db));
  return PAD_TOP + ((12 - clamped) / 24) * PLOT_H;
}

function yToGain(y: number): number {
  const norm = (y - PAD_TOP) / PLOT_H;
  const db = 12 - norm * 24;
  return Math.round(Math.max(-12, Math.min(12, db)) * 10) / 10;
}

function bandToX(index: number): number {
  return PAD_X + (index / (EQ_LABELS.length - 1)) * (SVG_W - PAD_X * 2);
}

/**
 * Generates a smooth Catmull-Rom cubic Bezier SVG path through the 10 EQ control points.
 */
function buildCatmullRomPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return '';
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  const tension = 0.22;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = Math.max(PAD_TOP - 6, Math.min(PAD_TOP + PLOT_H + 6, p1.y + (p2.y - p0.y) * tension));
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = Math.max(PAD_TOP - 6, Math.min(PAD_TOP + PLOT_H + 6, p2.y - (p3.y - p1.y) * tension));

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  return d;
}

export function StudioLabSection({
  audioRef,
  atmosphere,
  isSoundLive,
  onToggleSound,
  eqGains,
  onEqChange,
  ambientLevels,
  onAmbientChange,
  t,
}: StudioLabSectionProps) {
  const gradStrokeId = useId();
  const gradFillId = useId();

  const [activePreset, setActivePreset] = useState<EqPresetId | 'custom'>('warm');
  const [draggingBand, setDraggingBand] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const spectrumCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const vinylHaloRef = useRef<HTMLDivElement | null>(null);
  const lufsTextRef = useRef<HTMLSpanElement | null>(null);
  const peakTextRef = useRef<HTMLSpanElement | null>(null);
  const lufsBarRef = useRef<HTMLDivElement | null>(null);
  const peakBarRef = useRef<HTMLDivElement | null>(null);

  const points = useMemo(
    () =>
      eqGains.map((db, i) => ({
        x: bandToX(i),
        y: gainToY(db),
        db,
      })),
    [eqGains]
  );

  const linePath = useMemo(() => buildCatmullRomPath(points), [points]);
  const areaPath = useMemo(() => {
    if (!linePath || points.length === 0) return '';
    const baseY = gainToY(0);
    const first = points[0];
    const last = points[points.length - 1];
    return `${linePath} L ${last.x.toFixed(1)} ${baseY.toFixed(1)} L ${first.x.toFixed(1)} ${baseY.toFixed(1)} Z`;
  }, [linePath, points]);

  const updateBandFromClientY = useCallback(
    (bandIdx: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const svgY = ((clientY - rect.top) / rect.height) * SVG_H;
      const nextDb = yToGain(svgY);
      const next = [...eqGains];
      next[bandIdx] = nextDb;
      setActivePreset('custom');
      onEqChange(next);
    },
    [eqGains, onEqChange]
  );

  const handleSvgPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * SVG_W;
    let nearest = 0;
    let bestDist = Infinity;
    for (let i = 0; i < points.length; i++) {
      const dist = Math.abs(points[i].x - svgX);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = i;
      }
    }
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    setDraggingBand(nearest);
    updateBandFromClientY(nearest, e.clientY);
  };

  const handleSvgPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (draggingBand === null) return;
    updateBandFromClientY(draggingBand, e.clientY);
  };

  const handleSvgPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (draggingBand === null) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDraggingBand(null);
  };

  const applyPreset = (preset: EqPresetId) => {
    setActivePreset(preset);
    onEqChange([...EQ_PRESETS[preset]]);
  };

  // Live 64-band Bark Spectrum + LUFS / Peak Limiter + Vinyl Halo loop
  // Pauses cleanly when scrolled off-screen or tab hidden; caps mobile DPR <= 1.25 & 30fps
  useEffect(() => {
    const canvas = spectrumCanvasRef.current;
    const sectionEl = sectionRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const peaks = new Float32Array(64);
    let rafId = 0;
    let width = 0;
    let height = 0;
    let isMobile = false;
    let isVisible = true;
    let lastDraw = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      isMobile =
        window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
      const dprCap = isMobile ? 1.25 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const isLight = atmosphere === 'light';

    const draw = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }

      if (isMobile && now - lastDraw < 32) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      lastDraw = now;

      const frame = audioRef.current;
      ctx.clearRect(0, 0, width, height);

      const barCount = 64;
      const gap = width < 420 ? 1.5 : 2.5;
      const barW = Math.max(2, (width - gap * (barCount - 1)) / barCount);

      // Subtle horizon baseline
      ctx.fillStyle = isLight ? 'rgba(17, 18, 20, 0.08)' : 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(0, height - 1, width, 1);

      const grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0, '#ff4704');
      grad.addColorStop(0.48, '#ff3d8b');
      grad.addColorStop(1, isLight ? '#0447ff' : '#38bdf8');

      for (let i = 0; i < barCount; i++) {
        const raw = frame ? frame.bands[i] ?? 0 : 0.15;
        const val = Math.max(0.04, Math.min(1, raw));
        if (val > peaks[i]) {
          peaks[i] = val;
        } else {
          peaks[i] = Math.max(val, peaks[i] - 0.011);
        }

        const x = i * (barW + gap);
        const h = Math.max(3, val * (height - 10));
        const y = height - h;

        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.25 + val * 0.75;
        ctx.beginPath();
        const r = Math.min(barW * 0.5, 3);
        ctx.roundRect(x, y, barW, h, [r, r, 0, 0]);
        ctx.fill();

        // Peak hold tick
        const peakY = Math.max(2, height - peaks[i] * (height - 10) - 3);
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = isLight ? '#111214' : '#f5f3ee';
        ctx.fillRect(x, peakY, barW, 1.5);
      }

      ctx.globalAlpha = 1;

      // Update Vinyl Halo & LUFS / Peak telemetry directly without React re-renders
      if (frame) {
        if (vinylHaloRef.current) {
          const haloScale = 1 + frame.bass * 0.16 + frame.beat * 0.08;
          const haloOpacity = 0.45 + frame.rms * 0.5;
          vinylHaloRef.current.style.transform = `scale(${haloScale.toFixed(3)})`;
          vinylHaloRef.current.style.opacity = haloOpacity.toFixed(3);
        }
        if (lufsTextRef.current) {
          lufsTextRef.current.textContent = `${frame.lufs.toFixed(1)} LUFS`;
        }
        if (peakTextRef.current) {
          peakTextRef.current.textContent = `${frame.peakDb.toFixed(1)} dBFS`;
        }
        if (lufsBarRef.current) {
          const pct = Math.max(12, Math.min(100, ((frame.lufs + 30) / 22) * 100));
          lufsBarRef.current.style.width = `${pct.toFixed(1)}%`;
        }
        if (peakBarRef.current) {
          const pct = Math.max(14, Math.min(98, ((frame.peakDb + 24) / 24) * 100));
          peakBarRef.current.style.width = `${pct.toFixed(1)}%`;
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(sectionEl ?? canvas);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    startLoop();
    return () => {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [audioRef, atmosphere]);

  return (
    <section id="studio" ref={sectionRef} className="relative z-10 scroll-mt-24 py-14 sm:py-24 lg:py-32">
      <div className="wrap">
        {/* Heading */}
        <div className="flex flex-col gap-4 sm:gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono-tech m-0 text-[12px] font-semibold tracking-[0.16em] text-[var(--accent)] uppercase">
              {t.studio.eyebrow}
            </p>
            <h2 className="mt-2.5 text-[clamp(1.85rem,4vw,3.35rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[var(--ink)] sm:mt-3 sm:leading-[1.06]">
              {t.studio.heading}
            </h2>
          </div>
          <p className="m-0 max-w-md text-[14.5px] leading-[1.62] text-[var(--ink-secondary)] sm:text-[15px] sm:leading-[1.65]">
            {t.studio.lead}
          </p>
        </div>

        {/* Main Split Studio Deck */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-5 lg:grid-cols-12">
          {/* LEFT 8 COLS: Draggable 10-Band EQ Spline + 64-Band Bark Spectrum */}
          <SpotlightCard className="p-4 sm:p-6 lg:col-span-8 lg:p-7">
            {/* Console Header + Presets */}
            <div className="flex flex-col gap-3.5 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pb-5">
              <div>
                <div className="flex items-center gap-2.5">
                  <Waves className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <h3 className="m-0 text-[17px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                    {t.studio.eqTitle}
                  </h3>
                </div>
                <p className="font-mono-tech mt-1 mb-0 text-[11px] text-[var(--ink-muted)]">
                  {t.studio.eqSubtitle} · {t.studio.dragHint}
                </p>
              </div>

              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={isSoundLive}
                className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-all active:scale-[0.98] sm:w-auto ${
                  isSoundLive
                    ? 'border-[var(--border-accent)] bg-[var(--accent)] text-white shadow-md'
                    : 'border-[var(--border-strong)] bg-[var(--btn-ghost-bg)] text-[var(--ink)] hover:border-[var(--border-accent)] hover:bg-[var(--ember-soft)]'
                }`}
              >
                {isSoundLive ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isSoundLive ? t.studio.soundOn : t.studio.soundOff}</span>
              </button>
            </div>

            {/* Animated Preset Pills (Horizontal snap strip on mobile, wrap on sm+) */}
            <div className="mt-4 flex items-center justify-between gap-2">
              <div
                className="no-scrollbar -mx-1 flex min-w-0 flex-1 snap-x flex-nowrap gap-1.5 overflow-x-auto px-1 pr-6 pb-0.5 [mask-image:linear-gradient(to_right,#000_85%,transparent)] sm:mx-0 sm:flex-initial sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0 sm:pb-0 sm:[mask-image:none]"
                role="group"
                aria-label="EQ Presets"
              >
                {PRESET_ORDER.map((preset) => {
                  const selected = activePreset === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      aria-pressed={selected}
                      className={`relative min-h-[40px] shrink-0 snap-start whitespace-nowrap rounded-full border px-3.5 text-[12px] font-medium transition-colors active:scale-[0.97] ${
                        selected
                          ? 'border-[var(--border-accent)] text-[var(--ink)]'
                          : 'border-[var(--border)] bg-[var(--btn-ghost-bg)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="eq-preset-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          className="absolute inset-0 rounded-full bg-[var(--ember-soft)]"
                        />
                      )}
                      <span className="relative z-10">{t.studio.presets[preset]}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => applyPreset('flat')}
                className="font-mono-tech inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-3 text-[11px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] active:scale-[0.97]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>0 dB</span>
              </button>
            </div>

            {/* Interactive Catmull-Rom 10-Band EQ SVG + Crisp HTML Frequency Footer */}
            <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)]/55 px-2 pt-2 pb-2.5 sm:mt-5 sm:p-3">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                onPointerDown={handleSvgPointerDown}
                onPointerMove={handleSvgPointerMove}
                onPointerUp={handleSvgPointerUp}
                onPointerCancel={handleSvgPointerUp}
                className="h-[192px] w-full cursor-ns-resize touch-none select-none sm:h-[224px]"
                role="group"
                aria-label="Interactive 10-band parametric equalizer curve"
              >
                <defs>
                  <linearGradient id={gradStrokeId} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ff4704" />
                    <stop offset="50%" stopColor="#ff3d8b" />
                    <stop offset="100%" stopColor={atmosphere === 'light' ? '#0447ff' : '#38bdf8'} />
                  </linearGradient>
                  <linearGradient id={gradFillId} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#ff4704" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#ff4704" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Horizontal dB Gridlines */}
                {[12, 6, 0, -6, -12].map((db) => {
                  const y = gainToY(db);
                  const isZero = db === 0;
                  return (
                    <g key={db}>
                      <line
                        x1={PAD_X - 8}
                        y1={y}
                        x2={SVG_W - PAD_X + 8}
                        y2={y}
                        stroke="currentColor"
                        strokeOpacity={isZero ? 0.24 : 0.09}
                        strokeDasharray={isZero ? undefined : '4 5'}
                      />
                      <text
                        x={4}
                        y={y + 4}
                        fill="var(--ink-muted)"
                        fontSize="11"
                        fontFamily="var(--font-mono)"
                      >
                        {db > 0 ? `+${db}` : db}
                      </text>
                    </g>
                  );
                })}

                {/* Vertical Band Rails */}
                {points.map((pt, idx) => (
                  <line
                    key={EQ_LABELS[idx]}
                    x1={pt.x}
                    y1={PAD_TOP}
                    x2={pt.x}
                    y2={PAD_TOP + PLOT_H}
                    stroke="currentColor"
                    strokeOpacity={draggingBand === idx ? 0.22 : 0.06}
                  />
                ))}

                {/* Filled Area Under Spline */}
                <path d={areaPath} fill={`url(#${gradFillId})`} />

                {/* Main Catmull-Rom Glowing Spline */}
                <path
                  d={linePath}
                  fill="none"
                  stroke={`url(#${gradStrokeId})`}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />

                {/* 10 Interactive Thumb-Friendly Control Nodes */}
                {points.map((pt, idx) => {
                  const isDragging = draggingBand === idx;
                  return (
                    <g
                      key={EQ_LABELS[idx]}
                      transform={`translate(${pt.x}, ${pt.y})`}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                          e.preventDefault();
                          const step = e.key === 'ArrowUp' ? 1 : -1;
                          const next = [...eqGains];
                          next[idx] = Math.max(-12, Math.min(12, Math.round((next[idx] + step) * 10) / 10));
                          setActivePreset('custom');
                          onEqChange(next);
                        }
                      }}
                      role="slider"
                      tabIndex={0}
                      aria-label={`${EQ_LABELS[idx]} Hz EQ band`}
                      aria-valuemin={-12}
                      aria-valuemax={12}
                      aria-valuenow={pt.db}
                      className="cursor-ns-resize focus:outline-none"
                    >
                      {/* Generous invisible hit area */}
                      <circle r="22" fill="transparent" />
                      {/* Outer resonant ring */}
                      <circle
                        r={isDragging ? 16 : 11.5}
                        fill="var(--accent)"
                        fillOpacity={isDragging ? 0.3 : 0.16}
                      />
                      {/* Solid core node */}
                      <circle
                        r={isDragging ? 7.5 : 6.2}
                        fill="var(--bg-elevated)"
                        stroke="var(--accent)"
                        strokeWidth="2.6"
                      />
                      {/* Live dB readout pill when active or non-zero */}
                      {(isDragging || Math.abs(pt.db) >= 0.4) && (
                        <text
                          y={pt.db >= 8 ? 24 : -15}
                          textAnchor="middle"
                          fill="var(--ink)"
                          fontSize="11"
                          fontWeight="600"
                          fontFamily="var(--font-mono)"
                        >
                          {pt.db > 0 ? `+${pt.db.toFixed(1)}` : pt.db.toFixed(1)}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Crisp HTML 10-band Frequency Labels — legible & collision-free even at 360px */}
              <div
                aria-hidden="true"
                className="font-mono-tech mt-1 grid grid-cols-10 gap-0.5 px-2 text-center text-[9.5px] leading-none text-[var(--ink-muted)] sm:px-4 sm:text-[11px]"
              >
                {EQ_LABELS.map((label, idx) => (
                  <span
                    key={label}
                    className={draggingBand === idx ? 'font-semibold text-[var(--accent)]' : ''}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {/* Live 64-Band Bark Spectrum Canvas */}
            <div className="mt-4 sm:mt-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
                <span className="font-mono-tech text-[11px] font-medium tracking-[0.08em] text-[var(--ink-secondary)] uppercase">
                  {t.studio.spectrumLabel}
                </span>
                <span className="font-mono-tech text-[10.5px] text-[var(--ink-muted)] sm:text-[11px]">
                  {isSoundLive ? t.studio.soundHintLive : t.studio.soundHintIdle}
                </span>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)]/55 p-2.5 sm:p-3">
                <canvas
                  ref={spectrumCanvasRef}
                  aria-label="Live 64-band Bark frequency spectrum"
                  className="block h-[72px] w-full sm:h-[84px]"
                />
              </div>
            </div>
          </SpotlightCard>

          {/* RIGHT 4 COLS: Vinyl Artwork Halo + LUFS Limiter + Ambient Mixer */}
          <div className="flex flex-col gap-4 sm:gap-5 lg:col-span-4">
            {/* Spinning Vinyl Disc & Real-Time LUFS / Peak Telemetry */}
            <SpotlightCard className="p-4 sm:p-6">
              <div className="flex items-center gap-4">
                <div className="relative flex h-[86px] w-[86px] shrink-0 items-center justify-center">
                  {/* Audio-reactive breathing harmonic halo */}
                  <div
                    ref={vinylHaloRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2 rounded-full blur-lg"
                    style={{
                      background:
                        'conic-gradient(from 0deg, rgba(255,71,4,0.65), rgba(255,61,139,0.55), rgba(4,71,255,0.55), rgba(255,71,4,0.65))',
                      willChange: 'transform, opacity',
                    }}
                  />
                  {/* Grooved Spinning Vinyl Disc */}
                  <div
                    className="animate-vinyl relative flex h-[78px] w-[78px] items-center justify-center rounded-full border border-white/15 shadow-lg"
                    style={{
                      background:
                        'repeating-radial-gradient(circle at center, #121418 0px, #121418 3px, #1e222a 4px, #121418 5px)',
                    }}
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0b0c10] text-white">
                      <ZefluxLogo size={16} />
                    </div>
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="font-mono-tech flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-[var(--accent)] uppercase">
                    <Disc3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isSoundLive ? 'LIVE SYNTH' : 'HARMONIC IDLE'}</span>
                  </div>
                  <div className="mt-1 truncate text-[15px] font-semibold text-[var(--ink)]">
                    {t.studio.nowPlayingTrack}
                  </div>
                  <div className="font-mono-tech mt-0.5 truncate text-[11px] text-[var(--ink-muted)]">
                    {t.studio.nowPlayingArtist}
                  </div>
                </div>
              </div>

              {/* LUFS & -0.5 dBFS Limiter Telemetry Bars */}
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-4">
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[var(--ink-muted)]">{t.studio.lufsLabel}</span>
                    <span
                      ref={lufsTextRef}
                      className="font-mono-tech font-semibold text-[var(--ink)]"
                    >
                      -14.0 LUFS
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                    <div
                      ref={lufsBarRef}
                      className="h-full rounded-full bg-gradient-to-r from-[#0447ff] via-[#ff3d8b] to-[#ff4704]"
                      style={{ width: '72%' }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[var(--ink-muted)]">{t.studio.limiterLabel}</span>
                    <span
                      ref={peakTextRef}
                      className="font-mono-tech font-semibold text-[var(--ink)]"
                    >
                      -0.5 dBFS
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                    <div
                      ref={peakBarRef}
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: '88%' }}
                    />
                  </div>
                </div>
              </div>
            </SpotlightCard>

            {/* 3 Ambient Soundscape Faders */}
            <SpotlightCard className="flex-1 p-4 sm:p-6">
              <div>
                <h3 className="m-0 text-[16px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                  {t.studio.ambientTitle}
                </h3>
                <p className="font-mono-tech mt-1 mb-0 text-[11px] text-[var(--ink-muted)]">
                  {t.studio.ambientSubtitle}
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-4">
                {AMBIENT_ORDER.map((layer) => {
                  const val = ambientLevels[layer];
                  const pct = Math.round(val * 100);
                  const copy = t.studio.ambientLayers[layer];
                  return (
                    <div
                      key={layer}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-3.5 py-3"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div>
                          <label
                            htmlFor={`ambient-${layer}`}
                            className="block text-[13px] font-medium text-[var(--ink)]"
                          >
                            {copy.name}
                          </label>
                          <span className="text-[11px] text-[var(--ink-muted)]">
                            {copy.detail}
                          </span>
                        </div>
                        <span className="font-mono-tech rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink)]">
                          {pct}%
                        </span>
                      </div>
                      <input
                        id={`ambient-${layer}`}
                        type="range"
                        min={0}
                        max={100}
                        value={pct}
                        onChange={(e) => onAmbientChange(layer, Number(e.target.value) / 100)}
                        className="studio-slider"
                      />
                    </div>
                  );
                })}
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </section>
  );
}
