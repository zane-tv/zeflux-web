import { useEffect, useState } from 'react';
import { Lock, Play, ShieldCheck, SkipBack, SkipForward } from 'lucide-react';
import type { TranslationSchema } from '../i18n/translations';
import { SpotlightCard } from '../components/SpotlightCard';

interface FeaturesSectionProps {
  t: TranslationSchema;
}

const QUEUE_ITEMS = [
  { title: 'Midnight Analog Session', channel: 'Nils Frahm', tag: 'Up Next' },
  { title: 'Kiasmos — Blurred (Live)', channel: 'KEXP Studio', tag: 'Up Next' },
  { title: 'Rival Consoles — Odyssey', channel: 'Auto-Mix', tag: 'Auto' },
];

const TIMESTAMPS = [
  { time: '00:42', chapter: 'Analog Synth Intro' },
  { time: '02:18', chapter: 'Resonant Bass Drop' },
  { time: '04:05', chapter: 'Studio Coda & Strings' },
];

export function FeaturesSection({ t }: FeaturesSectionProps) {
  // Synchronized subtle 3.2s cycle driving the Queue promotion, Inspector seek, and Vault status micro-loops
  const [cycleStep, setCycleStep] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const id = window.setInterval(() => {
      setCycleStep((prev) => (prev + 1) % 3);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  const cards = t.features.cards;

  return (
    <section id="features" className="relative z-10 scroll-mt-24 py-14 sm:py-24 lg:py-32">
      <div className="wrap">
        {/* Heading */}
        <div className="flex flex-col gap-4 sm:gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono-tech m-0 text-[12px] font-semibold tracking-[0.16em] text-[var(--accent)] uppercase">
              {t.features.eyebrow}
            </p>
            <h2 className="mt-2.5 text-[clamp(1.85rem,4vw,3.35rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[var(--ink)] sm:mt-3 sm:leading-[1.06]">
              {t.features.heading}
            </h2>
          </div>
          <p className="m-0 max-w-md text-[14.5px] leading-[1.62] text-[var(--ink-secondary)] sm:text-[15px] sm:leading-[1.65]">
            {t.features.lead}
          </p>
        </div>

        {/* 6 Asymmetric Editorial Bento Cards (4+2, 3+3, 2+4 — exact equal left/right edges) */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-5 md:grid-cols-6">
          {/* CARD 1 (4 cols): True Video Fullscreen & Glass HUD */}
          <SpotlightCard className="p-4 sm:p-6 md:col-span-4">
            <div className="flex h-full flex-col justify-between gap-5 sm:gap-6">
              {/* Perpetual Looping Video Fullscreen + Auto-Fade Glass HUD Visual */}
              <div
                aria-hidden="true"
                className="relative h-[176px] overflow-hidden rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[#121622] via-[#1c1317] to-[#0a0c10] p-3.5 sm:h-[184px] sm:p-4"
              >
                {/* Ambient stage light */}
                <div
                  className="animate-aura pointer-events-none absolute -top-10 left-1/4 h-40 w-72 rounded-full blur-3xl"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,71,4,0.38) 0%, rgba(56,189,248,0.18) 65%, transparent 100%)',
                  }}
                />
                {/* Top HUD Badges */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="font-mono-tech min-w-0 truncate rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[10px] text-white/90 backdrop-blur-md">
                    4K · 60 FPS · VideoToolbox HW
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="font-mono-tech rounded-full border border-white/15 bg-black/45 px-2 py-0.5 text-[10px] text-white/80">
                      1.25×
                    </span>
                    <span className="font-mono-tech rounded-full border border-[#ff4704]/45 bg-[#ff4704]/25 px-2 py-0.5 text-[10px] text-white">
                      CC
                    </span>
                  </div>
                </div>

                {/* Center Floating Glass Transport Pill + Click Ripple */}
                <div className="relative z-10 mt-6 flex items-center justify-center">
                  <div className="relative flex items-center gap-4 rounded-full border border-white/18 bg-black/55 px-5 py-2.5 text-white shadow-xl backdrop-blur-xl">
                    <SkipBack className="h-3.5 w-3.5 text-white/70" />
                    <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#ff4704] text-white">
                      <span className="animate-ripple pointer-events-none absolute inset-0 rounded-full border-2 border-[#ff4704]" />
                      <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" />
                    </div>
                    <SkipForward className="h-3.5 w-3.5 text-white/70" />
                  </div>
                </div>

                {/* Bottom Looping Timeline Scrubber */}
                <div className="absolute inset-x-4 bottom-3.5 z-10">
                  <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[10px] text-white/70">
                    <span>02:14</span>
                    <span>05:48</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    <div className="animate-hud-scrub relative h-full rounded-full bg-gradient-to-r from-[#ff4704] via-[#ff3d8b] to-[#38bdf8]" />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[18px]">
                    {cards.fullscreen.title}
                  </h3>
                  <span className="font-mono-tech shrink-0 rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-2.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                    {cards.fullscreen.metric}
                  </span>
                </div>
                <p className="mt-2.5 mb-0 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                  {cards.fullscreen.body}
                </p>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 2 (2 cols): Smart 2-Section Queue & Autoplay */}
          <SpotlightCard className="p-4 sm:p-6 md:col-span-2">
            <div className="flex h-full flex-col justify-between gap-5 sm:gap-6">
              {/* Looping 2-Section Queue Promotion */}
              <div
                aria-hidden="true"
                className="flex h-[184px] flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)]/70 p-3"
              >
                <div className="flex items-center justify-between px-0.5">
                  <span className="font-mono-tech text-[10px] font-semibold tracking-[0.12em] text-[var(--accent)] uppercase">
                    UP NEXT · PINNED
                  </span>
                  <span className="font-mono-tech text-[10px] text-[var(--ink-muted)]">
                    AUTO-MIX
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {QUEUE_ITEMS.map((item, idx) => {
                    const active = idx === cycleStep;
                    return (
                      <div
                        key={item.title}
                        className={`flex items-center justify-between rounded-xl border px-2.5 py-1.5 transition-all duration-500 ${
                          active
                            ? 'border-[var(--border-accent)] bg-[var(--ember-soft)]'
                            : 'border-[var(--border)] bg-[var(--bg-elevated)]/65 opacity-80'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[11.5px] leading-tight font-semibold text-[var(--ink)]">
                            {item.title}
                          </div>
                          <div className="truncate text-[10px] leading-tight text-[var(--ink-muted)]">
                            {item.channel}
                          </div>
                        </div>
                        <span className="font-mono-tech ml-2 shrink-0 text-[9.5px] text-[var(--ink-secondary)]">
                          {active ? 'NOW' : item.tag}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="m-0 text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                    {cards.queue.title}
                  </h3>
                </div>
                <p className="mt-2 mb-0 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                  {cards.queue.body}
                </p>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 3 (3 cols): Inspector Info & Live Comments */}
          <SpotlightCard className="p-4 sm:p-6 md:col-span-3">
            <div className="flex h-full flex-col justify-between gap-5 sm:gap-6">
              {/* Looping Clickable Timestamps + Live Comment Pulse */}
              <div
                aria-hidden="true"
                className="flex h-[176px] flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)]/70 p-3.5 sm:p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1 sm:gap-1.5">
                    <span className="shrink-0 rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                      Info
                    </span>
                    <span className="shrink-0 rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--ink-muted)]">
                      Chapters
                    </span>
                    <span className="hidden shrink-0 rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--ink-muted)] sm:inline-block">
                      Comments
                    </span>
                  </div>
                  <span className="font-mono-tech flex shrink-0 items-center gap-1.5 text-[10px] text-[var(--status-ok)]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--status-ok)]" />
                    OPUS 251 · 1080p
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  {TIMESTAMPS.map((ts, idx) => {
                    const active = idx === cycleStep;
                    return (
                      <div
                        key={ts.time}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 transition-all duration-500 ${
                          active
                            ? 'border-[var(--border-accent)] bg-[var(--ember-soft)]'
                            : 'border-[var(--border)] bg-[var(--bg-elevated)]/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`font-mono-tech rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold ${
                              active
                                ? 'bg-[var(--accent)] text-white'
                                : 'bg-[var(--btn-ghost-bg)] text-[var(--accent)]'
                            }`}
                          >
                            {ts.time}
                          </span>
                          <span className="text-[12px] font-medium text-[var(--ink)]">
                            {ts.chapter}
                          </span>
                        </div>
                        <span className="font-mono-tech text-[10px] text-[var(--ink-muted)]">
                          {active ? 'SEEK →' : 'JUMP'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[18px]">
                    {cards.inspector.title}
                  </h3>
                  <span className="font-mono-tech shrink-0 rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-2.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                    {cards.inspector.metric}
                  </span>
                </div>
                <p className="mt-2.5 mb-0 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                  {cards.inspector.body}
                </p>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 4 (3 cols): Keychain Vault & Zero-Trace Incognito */}
          <SpotlightCard className="p-4 sm:p-6 md:col-span-3">
            <div className="flex h-full flex-col justify-between gap-5 sm:gap-6">
              {/* Looping Concentric Vault Shield */}
              <div
                aria-hidden="true"
                className="relative flex h-[176px] items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)]/70"
              >
                <div className="relative flex items-center justify-center">
                  <span className="animate-pulse-ring absolute h-32 w-32 rounded-full border border-[var(--accent)]/45" />
                  <span
                    className="animate-pulse-ring absolute h-24 w-24 rounded-full border border-[var(--accent-tertiary)]/40"
                    style={{ animationDelay: '0.9s' }}
                  />
                  <div className="animate-orbit-cw absolute h-28 w-28 rounded-full border border-dashed border-[var(--border-strong)]" />
                  <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-accent)] bg-[var(--bg-elevated)] shadow-lg">
                    {cycleStep === 2 ? (
                      <ShieldCheck className="h-6 w-6 text-[var(--status-ok)]" />
                    ) : (
                      <Lock className="h-6 w-6 text-[var(--accent)]" />
                    )}
                  </div>
                </div>

                <div className="font-mono-tech absolute bottom-3 left-3 max-w-[64%] truncate rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/90 px-2.5 py-1 text-[10px] text-[var(--ink-secondary)] sm:left-3.5 sm:max-w-none">
                  {cycleStep === 2 ? 'INCOGNITO · 0 AUTH HEADERS' : 'KEYCHAIN · com.zeflux.auth'}
                </div>
                <div className="font-mono-tech absolute right-3 bottom-3 shrink-0 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/90 px-2.5 py-1 text-[10px] text-[var(--status-ok)] sm:right-3.5">
                  SQLite WAL
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[18px]">
                    {cards.vault.title}
                  </h3>
                  <span className="font-mono-tech shrink-0 rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-2.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                    {cards.vault.metric}
                  </span>
                </div>
                <p className="mt-2.5 mb-0 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                  {cards.vault.body}
                </p>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 5 (2 cols): Zero-Shader Pulse (0 MB VRAM) */}
          <SpotlightCard className="p-4 sm:p-6 md:col-span-2">
            <div className="flex h-full flex-col justify-between gap-5 sm:gap-6">
              {/* Perpetual Concentric Rotating Orbital Vinyl Rings & Bark Ticks */}
              <div
                aria-hidden="true"
                className="relative flex h-[176px] items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)]/70"
              >
                <svg viewBox="0 0 180 180" className="h-[156px] w-[156px]">
                  <g className="animate-orbit-cw origin-center" style={{ transformOrigin: '90px 90px' }}>
                    <circle
                      cx="90"
                      cy="90"
                      r="74"
                      fill="none"
                      stroke="var(--border-strong)"
                      strokeWidth="1"
                      strokeDasharray="3 6"
                    />
                    {Array.from({ length: 32 }).map((_, i) => {
                      const angle = (i / 32) * Math.PI * 2;
                      const len = 6 + ((i * 7) % 10);
                      const x1 = 90 + Math.cos(angle) * 56;
                      const y1 = 90 + Math.sin(angle) * 56;
                      const x2 = 90 + Math.cos(angle) * (56 + len);
                      const y2 = 90 + Math.sin(angle) * (56 + len);
                      return (
                        <line
                          key={i}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={i % 4 === 0 ? '#ff4704' : 'var(--ink-muted)'}
                          strokeOpacity={i % 4 === 0 ? 0.9 : 0.45}
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      );
                    })}
                  </g>
                  <g className="animate-orbit-ccw origin-center" style={{ transformOrigin: '90px 90px' }}>
                    <circle
                      cx="90"
                      cy="90"
                      r="44"
                      fill="none"
                      stroke="#ff4704"
                      strokeOpacity="0.65"
                      strokeWidth="1.5"
                      strokeDasharray="28 14 8 14"
                    />
                  </g>
                  <circle cx="90" cy="90" r="24" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.5" />
                  <circle cx="90" cy="90" r="6" fill="#ff4704" />
                </svg>
                <span className="font-mono-tech absolute top-3 right-3 rounded-full border border-[var(--border-accent)] bg-[var(--ember-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink)]">
                  0 MB VRAM
                </span>
              </div>

              <div>
                <h3 className="m-0 text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                  {cards.pulse.title}
                </h3>
                <p className="mt-2 mb-0 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                  {cards.pulse.body}
                </p>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 6 (4 cols): Native Signal Pipeline */}
          <SpotlightCard className="p-4 sm:p-6 md:col-span-4">
            <div className="flex h-full flex-col justify-between gap-5 sm:gap-6">
              {/* Pulsing Light Packets Flowing Along Signal Lanes */}
              <div
                aria-hidden="true"
                className="relative flex h-[132px] flex-col justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)]/70 px-2.5 py-3 sm:h-[176px] sm:px-6 sm:py-4"
              >
                <svg viewBox="0 0 620 120" className="h-full max-h-[112px] w-full">
                  {/* Base static lane paths */}
                  <path
                    d="M 75 60 C 140 60, 155 28, 225 28 L 385 28 C 455 28, 470 60, 545 60"
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeWidth="2"
                  />
                  <path
                    d="M 75 60 L 545 60"
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeWidth="2"
                  />
                  <path
                    d="M 75 60 C 140 60, 155 92, 225 92 L 385 92 C 455 92, 470 60, 545 60"
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeWidth="2"
                  />

                  {/* Animated glowing light packets */}
                  <path
                    d="M 75 60 C 140 60, 155 28, 225 28 L 385 28 C 455 28, 470 60, 545 60"
                    fill="none"
                    stroke="#ff4704"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeDasharray="36 204"
                    className="animate-packet"
                  />
                  <path
                    d="M 75 60 L 545 60"
                    fill="none"
                    stroke="#ff3d8b"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeDasharray="42 198"
                    className="animate-packet"
                    style={{ animationDelay: '-0.85s' }}
                  />
                  <path
                    d="M 75 60 C 140 60, 155 92, 225 92 L 385 92 C 455 92, 470 60, 545 60"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeDasharray="34 206"
                    className="animate-packet"
                    style={{ animationDelay: '-1.7s' }}
                  />

                  {/* Stage Nodes */}
                  {[
                    { x: 52, y: 60, title: 'YouTube', sub: 'AV1 / Opus' },
                    { x: 230, y: 28, title: 'f64 DSP', sub: '69.3 µs' },
                    { x: 230, y: 92, title: '2048 FFT', sub: '11.4 µs' },
                    { x: 388, y: 60, title: 'Metal / VK', sub: 'DX12 GPU' },
                    { x: 556, y: 60, title: '120 Hz', sub: '7.68 ms' },
                  ].map((node) => (
                    <g key={node.title} transform={`translate(${node.x}, ${node.y})`}>
                      <rect
                        x="-46"
                        y="-19"
                        width="92"
                        height="38"
                        rx="11"
                        fill="var(--bg-elevated)"
                        stroke="var(--border-strong)"
                      />
                      <text
                        y="-2"
                        textAnchor="middle"
                        fill="var(--ink)"
                        fontSize="10.5"
                        fontWeight="600"
                        fontFamily="var(--font-sans)"
                      >
                        {node.title}
                      </text>
                      <text
                        y="11"
                        textAnchor="middle"
                        fill="var(--ink-muted)"
                        fontSize="9"
                        fontFamily="var(--font-mono)"
                      >
                        {node.sub}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[18px]">
                    {cards.pipeline.title}
                  </h3>
                  <span className="font-mono-tech shrink-0 rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-2.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                    {cards.pipeline.metric}
                  </span>
                </div>
                <p className="mt-2.5 mb-0 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                  {cards.pipeline.body}
                </p>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
