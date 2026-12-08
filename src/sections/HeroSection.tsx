import type { RefObject } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Download, Sliders, Volume2, VolumeX } from 'lucide-react';
import type { AtmosphereId, LiveAudioFrame, VisualizerId } from '../types/studio';
import type { TranslationSchema } from '../i18n/translations';
import type { DetectedPlatform } from '../data/usePlatform';
import type { ReleaseInfo } from '../data/useReleaseInfo';
import { ZefluxShaderStage } from '../engine/ZefluxShaderStage';
import { MagneticButton } from '../components/MagneticButton';

interface HeroSectionProps {
  visualizer: VisualizerId;
  onVisualizerChange: (mode: VisualizerId) => void;
  atmosphere: AtmosphereId;
  audioRef: RefObject<LiveAudioFrame>;
  isSoundLive: boolean;
  onToggleSound: () => void;
  platform: DetectedPlatform;
  release: ReleaseInfo;
  t: TranslationSchema;
}

const VISUALIZER_MODES: VisualizerId[] = ['orb', 'silk', 'aurora', 'pulse'];

export function HeroSection({
  visualizer,
  onVisualizerChange,
  atmosphere,
  audioRef,
  isSoundLive,
  onToggleSound,
  platform,
  release,
  t,
}: HeroSectionProps) {
  const marqueeLoop = [...t.hero.marqueeItems, ...t.hero.marqueeItems];

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-[calc(4.75rem+env(safe-area-inset-top))] sm:pt-24"
    >
      {/* Full-bleed live Three.js / GLSL Shader + Pulse Vector Canvas */}
      <div className="absolute inset-0 z-0">
        <ZefluxShaderStage
          mode={visualizer}
          atmosphere={atmosphere}
          audioRef={audioRef}
          interactive
          className="h-full w-full"
        />
        {/* Calibrated legibility scrim across all 3 atmospheres */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'var(--hero-scrim-top)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{
            background:
              atmosphere === 'light'
                ? 'radial-gradient(ellipse 56% 74% at 24% 48%, rgba(246, 244, 239, 0.84) 0%, rgba(246, 244, 239, 0.42) 38%, transparent 68%)'
                : 'radial-gradient(ellipse 56% 74% at 24% 48%, rgba(9, 10, 12, 0.72) 0%, rgba(9, 10, 12, 0.28) 38%, transparent 68%)',
          }}
        />
        {/* Mobile text-column legibility veil softening bright shader center behind headline & lead */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 lg:hidden"
          style={{
            background:
              atmosphere === 'light'
                ? 'linear-gradient(180deg, rgba(246, 244, 239, 0.68) 0%, rgba(246, 244, 239, 0.78) 36%, rgba(246, 244, 239, 0.56) 64%, rgba(246, 244, 239, 0.82) 100%)'
                : 'linear-gradient(180deg, rgba(9, 10, 12, 0.48) 0%, rgba(9, 10, 12, 0.64) 36%, rgba(9, 10, 12, 0.46) 66%, rgba(9, 10, 12, 0.78) 100%)',
          }}
        />
      </div>

      {/* Main Hero Content */}
      <div className="wrap relative z-10 flex flex-1 flex-col justify-center py-5 sm:py-8">
        <div className="grid grid-cols-1 items-end gap-6 sm:gap-8 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 xl:col-span-7">
            {/* Live Version + Category Pill */}
            <div className="hero-enter mb-4 inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-glass-strong)] px-3 py-1.5 backdrop-blur-xl sm:mb-5 sm:rounded-full sm:px-3.5">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <a
                href={release.htmlUrl}
                target="_blank"
                rel="noreferrer"
                className="font-mono-tech shrink-0 text-[12px] font-semibold text-[var(--ink)] no-underline hover:text-[var(--accent)]"
              >
                {release.version}
              </a>
              <span className="h-3 w-px shrink-0 bg-[var(--border-strong)]" aria-hidden="true" />
              <span className="text-[11.5px] font-medium text-[var(--ink-secondary)] sm:text-[12px]">
                {t.hero.eyebrow}
              </span>
            </div>

            {/* Monumental Editorial Display Heading */}
            <h1 className="hero-enter-d1 m-0 text-[clamp(2.1rem,5.15vw,4.65rem)] leading-[1.09] font-semibold tracking-[-0.035em] text-[var(--ink)] sm:leading-[1.03]">
              <span className="block">{t.hero.headlineLine1}</span>
              <span className="font-display block py-0.5 font-normal italic tracking-[-0.01em] text-[var(--accent)] sm:py-0">
                {t.hero.headlineItalic}
              </span>
              <span className="block text-[0.72em] font-medium tracking-[-0.03em] text-[var(--ink-secondary)]">
                {t.hero.headlineLine2}
              </span>
            </h1>

            {/* Concrete Lead Copy */}
            <p className="hero-enter-d2 mt-4 max-w-[56ch] text-[14.5px] leading-[1.62] text-[var(--ink-secondary)] sm:mt-5 sm:text-[16.5px]">
              {t.hero.lead}
            </p>

            {/* Primary & Secondary Actions (Max 2 Hero Actions) */}
            <div className="hero-enter-d3 mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:items-center sm:gap-3">
              <MagneticButton
                href="#download"
                className="min-h-[48px] w-full gap-2.5 rounded-full bg-[var(--btn-primary-bg)] px-6 py-3 text-[14px] font-semibold text-[var(--btn-primary-fg)] no-underline shadow-lg hover:bg-[var(--btn-primary-hover)] sm:w-auto"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {platform.isMobile
                    ? t.hero.ctaDownloadGeneric
                    : `${t.hero.ctaDownloadFor} ${platform.shortLabel}`}
                </span>
                <span className="font-mono-tech rounded-full bg-current/12 px-2 py-0.5 text-[11px] opacity-80">
                  {release.version}
                </span>
              </MagneticButton>

              <MagneticButton
                href="#studio"
                className="glass-panel min-h-[48px] w-full gap-2 rounded-full px-6 py-3 text-[14px] font-medium text-[var(--ink)] no-underline hover:border-[var(--border-strong)] hover:bg-[var(--bg-glass-strong)] sm:w-auto"
              >
                <Sliders className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <span>{t.hero.ctaExploreStudio}</span>
                <ArrowDownRight className="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
              </MagneticButton>
            </div>

            {/* Hard Measured Facts Strip */}
            <div className="hero-enter-d3 mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 sm:mt-5 sm:gap-x-5 sm:gap-y-2">
              {t.hero.facts.map((fact, idx) => (
                <div
                  key={fact}
                  className="font-mono-tech flex items-center gap-2 text-[12px] text-[var(--ink-muted)]"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor:
                        idx === 0
                          ? 'var(--accent)'
                          : idx === 1
                            ? 'var(--accent-secondary)'
                            : 'var(--accent-tertiary)',
                    }}
                    aria-hidden="true"
                  />
                  <span>{fact}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Floating Interactive Instrument Dock */}
          <div className="hero-enter-d3 lg:col-span-5 xl:col-span-5 lg:flex lg:justify-end">
            <div className="glass-panel-strong w-full max-w-[430px] rounded-[24px] p-3.5 sm:rounded-[26px] sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span className="font-mono-tech text-[10.5px] font-semibold tracking-[0.12em] text-[var(--ink-secondary)] uppercase sm:text-[11px]">
                    {t.hero.dockLabel}
                  </span>
                </div>
                <span className="font-mono-tech rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-2.5 py-0.5 text-[10.5px] text-[var(--ink-secondary)] sm:text-[11px]">
                  {t.visualizers[visualizer].tag} · {t.visualizers[visualizer].vram}
                </span>
              </div>

              {/* 4 Visualizer Mode Switcher */}
              <div
                role="tablist"
                aria-label="Live shader instrument"
                className="grid grid-cols-4 gap-1 rounded-2xl border border-[var(--border)] bg-[var(--btn-ghost-bg)] p-1 sm:gap-1.5"
              >
                {VISUALIZER_MODES.map((modeId) => {
                  const active = visualizer === modeId;
                  const meta = t.visualizers[modeId];
                  return (
                    <button
                      key={modeId}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onVisualizerChange(modeId)}
                      className={`relative flex min-h-[44px] flex-col items-center justify-center rounded-xl px-1 py-2 text-center transition-colors active:scale-[0.97] sm:px-2 ${
                        active
                          ? 'text-[var(--ink)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hero-visualizer-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          className="absolute inset-0 rounded-xl border border-[var(--border-accent)] bg-[var(--bg-elevated)] shadow-sm"
                        />
                      )}
                      <span className="relative z-10 text-[12px] font-semibold sm:text-[13px]">
                        {meta.label}
                      </span>
                      <span className="font-mono-tech relative z-10 mt-0.5 text-[10px] opacity-70">
                        {modeId === 'pulse' ? '0 MB' : 'GLSL'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Sound Preview Row */}
              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--ink)]">
                    <span>{isSoundLive ? t.hero.dockSoundLive : t.hero.dockSoundIdle}</span>
                  </div>
                  <div className="font-mono-tech truncate text-[11px] text-[var(--ink-muted)]">
                    48 kHz · 10-Band EQ · <span className="hidden sm:inline">Keys 1–4 / L</span>
                    <span className="sm:hidden">64-Bark FFT</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-pressed={isSoundLive}
                  className={`flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-3.5 text-[12px] font-semibold transition-all ${
                    isSoundLive
                      ? 'border-[var(--border-accent)] bg-[var(--accent)] text-white shadow-md'
                      : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink)] hover:border-[var(--border-accent)]'
                  }`}
                >
                  {isSoundLive ? (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{isSoundLive ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Perpetual Smooth Kinetic Telemetry Marquee */}
      <div
        aria-label="Hardware telemetry highlights"
        className="glass-panel relative z-10 border-x-0 border-b-0 py-3"
      >
        <div className="overflow-hidden">
          <div className="marquee-track items-center gap-8 pr-8">
            {marqueeLoop.map((item, i) => (
              <div
                key={`${item}-${i}`}
                className="font-mono-tech flex shrink-0 items-center gap-8 text-[11px] font-medium tracking-[0.14em] text-[var(--ink-secondary)] uppercase"
              >
                <span>{item}</span>
                <span
                  className="h-1 w-1 rounded-full bg-[var(--accent)] opacity-80"
                  aria-hidden="true"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
