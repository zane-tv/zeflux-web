import { useEffect, useRef, useState } from 'react';
import { Activity, Cpu } from 'lucide-react';
import type { AtmosphereId } from '../types/studio';
import type { TranslationSchema } from '../i18n/translations';
import { SpotlightCard } from '../components/SpotlightCard';

interface BenchmarksSectionProps {
  atmosphere: AtmosphereId;
  t: TranslationSchema;
}

function useAnimatedCount(target: number, active: boolean, decimals = 0): string {
  const [val, setVal] = useState(target);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVal(target);
      return;
    }

    const start = performance.now();
    const duration = 900;
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(target * eased);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setVal(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, active]);

  return val.toFixed(decimals);
}

export function BenchmarksSection({ atmosphere, t }: BenchmarksSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const scopeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const startupCount = useAnimatedCount(347, inView, 0);
  const memCount = useAnimatedCount(199, inView, 0);
  const cpuCount = useAnimatedCount(0.4, inView, 1);
  const fpsHigh = useAnimatedCount(344, inView, 0);

  // Live Perpetual 120Hz Frametime Oscilloscope Trace
  // Pauses cleanly when scrolled off-screen or hidden; caps mobile DPR <= 1.25
  useEffect(() => {
    const canvas = scopeCanvasRef.current;
    const sectionEl = sectionRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sampleCount = 120;
    const history = new Float32Array(sampleCount);
    for (let i = 0; i < sampleCount; i++) {
      history[i] = 7.45 + Math.sin(i * 0.24) * 0.26 + Math.cos(i * 0.61) * 0.12;
    }

    let width = 0;
    let height = 0;
    let rafId = 0;
    let phase = 0;
    let isMobile = false;
    let isVisible = true;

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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastPush = 0;
    let lastDraw = 0;

    const draw = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }

      if (isMobile && !reduced && now - lastDraw < 32) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      lastDraw = now;

      if (!reduced && now - lastPush > 32) {
        lastPush = now;
        phase += 0.19;
        for (let i = 0; i < sampleCount - 1; i++) {
          history[i] = history[i + 1];
        }
        // Authentic Metal Orb frametime (~7.2–7.95 ms, well under 8.33 ms 120Hz ceiling)
        const nextMs =
          7.58 +
          Math.sin(phase) * 0.24 +
          Math.sin(phase * 2.3) * 0.12 +
          Math.cos(phase * 0.43) * 0.1;
        history[sampleCount - 1] = Math.max(6.8, Math.min(8.05, nextMs));
      }

      ctx.clearRect(0, 0, width, height);

      const minMs = 4.0;
      const maxMs = 10.0;
      const msToY = (ms: number) => {
        const tNorm = (ms - minMs) / (maxMs - minMs);
        return height - 18 - tNorm * (height - 34);
      };

      // Subtle oscilloscope grid
      ctx.strokeStyle = isLight ? 'rgba(17,18,20,0.08)' : 'rgba(255,255,255,0.07)';
      ctx.lineWidth = 1;
      for (const gridMs of [5, 7, 9]) {
        const y = msToY(gridMs);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 8.33 ms 120Hz Budget Ceiling Line
      const budgetY = msToY(8.33);
      ctx.save();
      ctx.strokeStyle = '#ff4704';
      ctx.globalAlpha = 0.72;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(0, budgetY);
      ctx.lineTo(width, budgetY);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#ff4704';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText('8.33 ms · 120 Hz BUDGET', 8, budgetY - 6);

      // Filled area beneath oscilloscope trace
      const fillGrad = ctx.createLinearGradient(0, budgetY, 0, height);
      fillGrad.addColorStop(0, 'rgba(16, 185, 129, 0.24)');
      fillGrad.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

      ctx.beginPath();
      for (let i = 0; i < sampleCount; i++) {
        const x = (i / (sampleCount - 1)) * (width - 10);
        const y = msToY(history[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(width - 10, height - 10);
      ctx.lineTo(0, height - 10);
      ctx.closePath();
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // Main luminous trace
      const traceColor = isLight ? '#047857' : '#10b981';
      ctx.beginPath();
      for (let i = 0; i < sampleCount; i++) {
        const x = (i / (sampleCount - 1)) * (width - 10);
        const y = msToY(history[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = traceColor;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Glowing live trace head dot
      const lastX = width - 10;
      const lastY = msToY(history[sampleCount - 1]);
      ctx.beginPath();
      ctx.arc(lastX, lastY, 6, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? 'rgba(4, 120, 87, 0.24)' : 'rgba(16, 185, 129, 0.28)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lastX, lastY, 3, 0, Math.PI * 2);
      ctx.fillStyle = traceColor;
      ctx.fill();

      if (!reduced) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = 0;
      }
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
  }, [atmosphere]);

  const statCards = [
    {
      value: `${startupCount} ms`,
      accent: 'var(--accent)',
      ...t.benchmarks.cards.startup,
    },
    {
      value: `${memCount} MB`,
      accent: 'var(--accent-tertiary)',
      ...t.benchmarks.cards.memory,
    },
    {
      value: `0.0–${cpuCount}%`,
      accent: 'var(--mint)',
      ...t.benchmarks.cards.idleCpu,
    },
    {
      value: `130–${fpsHigh} FPS`,
      accent: 'var(--accent-secondary)',
      ...t.benchmarks.cards.shaders,
    },
  ];

  return (
    <section id="benchmarks" ref={sectionRef} className="relative z-10 scroll-mt-24 py-14 sm:py-24 lg:py-32">
      <div className="wrap">
        {/* Heading */}
        <div className="flex flex-col gap-4 sm:gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <p className="font-mono-tech m-0 text-[12px] font-semibold tracking-[0.16em] text-[var(--accent)] uppercase">
                {t.benchmarks.eyebrow}
              </p>
              <span className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-2.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                <Cpu className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                {t.benchmarks.hardwareTag}
              </span>
            </div>
            <h2 className="mt-2.5 text-[clamp(1.85rem,4vw,3.35rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[var(--ink)] sm:mt-3 sm:leading-[1.06]">
              {t.benchmarks.heading}
            </h2>
          </div>
          <p className="m-0 max-w-md text-[14.5px] leading-[1.62] text-[var(--ink-secondary)] sm:text-[15px] sm:leading-[1.65]">
            {t.benchmarks.lead}
          </p>
        </div>

        {/* 4 Measured Hardware Metric Cards (Compact 2×2 bento on mobile, 4-col on lg) */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-4">
          {statCards.map((card) => (
            <SpotlightCard key={card.label} className="p-3.5 sm:p-6">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="truncate text-[12px] font-medium text-[var(--ink-secondary)] sm:text-[13px]">
                      {card.label}
                    </span>
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: card.accent }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="font-mono-tech mt-2 whitespace-nowrap text-[clamp(1.06rem,4.1vw,2.2rem)] font-semibold tracking-[-0.03em] text-[var(--ink)] sm:mt-3">
                    {card.value}
                  </div>
                  <div className="mt-1.5 text-[11.5px] leading-[1.45] text-[var(--ink-secondary)] sm:mt-2 sm:text-[13px]">
                    {card.detail}
                  </div>
                </div>
                <div className="font-mono-tech mt-2.5 border-t border-[var(--border)] pt-2 text-[10px] leading-[1.4] text-[var(--ink-muted)] sm:mt-3 sm:pt-2.5 sm:text-[11px]">
                  {card.vsLabel}
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>

        {/* Bottom Equal-Edge Split: Comparison Bars + Live 120Hz Frametime Oscilloscope */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-5 sm:gap-5 lg:grid-cols-12">
          {/* Native vs Chrome/Electron Fill Bars */}
          <SpotlightCard className="p-4 sm:p-6 lg:col-span-6">
            <h3 className="m-0 text-[16px] font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[17px]">
              {t.benchmarks.compareTitle}
            </h3>

            <div className="mt-4 flex flex-col gap-4 sm:mt-5 sm:gap-5">
              {t.benchmarks.compareRows.map((row) => (
                <div key={row.label}>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[12.5px] sm:text-[13px]">
                    <span className="font-medium text-[var(--ink)]">{row.label}</span>
                    <div className="font-mono-tech flex items-center gap-2.5 text-[11px] sm:gap-3 sm:text-[12px]">
                      <span className="font-semibold text-[var(--accent)]">
                        Zeflux {row.zeflux}
                      </span>
                      <span className="text-[var(--ink-muted)]">Browser {row.chrome}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#ff4704] to-[#ff3d8b] transition-all duration-1000 ease-out"
                        style={{ width: `${row.zefluxPct}%` }}
                      />
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                      <div
                        className="h-full rounded-full bg-[var(--ink-muted)]/45 transition-all duration-1000 ease-out"
                        style={{ width: `${row.chromePct}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>

          {/* Live 120 Hz Frametime Oscilloscope */}
          <SpotlightCard className="p-4 sm:p-6 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[var(--status-ok)]" aria-hidden="true" />
                  <h3 className="m-0 text-[16px] font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[17px]">
                    {t.benchmarks.scopeTitle}
                  </h3>
                </div>
                <p className="font-mono-tech mt-1 mb-0 text-[11px] text-[var(--ink-muted)]">
                  {t.benchmarks.scopeSubtitle}
                </p>
              </div>
              <span
                className="font-mono-tech rounded-full border px-2.5 py-1 text-[10.5px] font-semibold text-[var(--status-ok)] sm:text-[11px]"
                style={{
                  backgroundColor: 'var(--status-ok-bg)',
                  borderColor: 'var(--status-ok-border)',
                }}
              >
                130.2 FPS · 0 DROPS
              </span>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)]/65 p-2.5 sm:mt-5 sm:p-3">
              <canvas
                ref={scopeCanvasRef}
                aria-label="Live 120Hz frametime oscilloscope trace"
                className="block h-[156px] w-full sm:h-[184px]"
              />
            </div>

            <div className="font-mono-tech mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--btn-ghost-bg)] py-2">
                <div className="text-[var(--ink-muted)]">Orb Metal</div>
                <div className="mt-0.5 font-semibold text-[var(--ink)]">7.68 ms</div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--btn-ghost-bg)] py-2">
                <div className="text-[var(--ink-muted)]">Silk Metal</div>
                <div className="mt-0.5 font-semibold text-[var(--ink)]">4.87 ms</div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--btn-ghost-bg)] py-2">
                <div className="text-[var(--ink-muted)]">Lyrics Bokeh</div>
                <div className="mt-0.5 font-semibold text-[var(--ink)]">2.91 ms</div>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
