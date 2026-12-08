import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Menu, Volume2, VolumeX, X } from 'lucide-react';
import type { AtmosphereId, Locale } from '../types/studio';
import type { TranslationSchema } from '../i18n/translations';
import { ZefluxLogo } from './ZefluxLogo';
import { MagneticButton } from './MagneticButton';

interface NavbarProps {
  atmosphere: AtmosphereId;
  onAtmosphereChange: (next: AtmosphereId) => void;
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  isSoundLive: boolean;
  onToggleSound: () => void;
  t: TranslationSchema;
}

const ATMOSPHERE_ORDER: AtmosphereId[] = ['obsidian', 'dark-glass', 'light'];

export function Navbar({
  atmosphere,
  onAtmosphereChange,
  locale,
  onLocaleChange,
  isSoundLive,
  onToggleSound,
  t,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#showcase', label: t.nav.showcase },
    { href: '#studio', label: t.nav.studio },
    { href: '#features', label: t.nav.features },
    { href: '#benchmarks', label: t.nav.benchmarks },
  ];

  // Lock body scroll & handle Escape key while mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const cycleAtmosphere = () => {
    const idx = ATMOSPHERE_ORDER.indexOf(atmosphere);
    const next = ATMOSPHERE_ORDER[(idx + 1) % ATMOSPHERE_ORDER.length];
    onAtmosphereChange(next);
  };

  return (
    <>
      {/* Dimmed backdrop scrim behind mobile drawer */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-xs lg:hidden"
        />
      )}

      <header className="safe-top-nav fixed inset-x-0 z-50">
        <div className="wrap">
          <nav
            aria-label="Primary"
            className="glass-panel-strong flex h-14 items-center justify-between gap-1.5 rounded-full px-2.5 sm:h-[60px] sm:gap-2 sm:px-4"
          >
            {/* Brand mark */}
            <a
              href="#top"
              onClick={() => setMobileOpen(false)}
              className="group flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-1.5 text-[var(--ink)] no-underline transition-opacity hover:opacity-90 active:scale-[0.98] sm:gap-2.5 sm:px-2"
            >
              <ZefluxLogo
                size={22}
                className="shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-6 sm:w-6"
              />
              <span className="text-[14.5px] font-semibold tracking-[-0.02em] sm:text-[15px]">
                Zeflux
              </span>
            </a>

            {/* Desktop anchor links */}
            <div className="hidden items-center gap-1 lg:flex">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-3.5 py-2 text-[13px] font-medium text-[var(--ink-secondary)] no-underline transition-colors hover:bg-[var(--btn-ghost-bg)] hover:text-[var(--ink)]"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Right instrument controls */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* Desktop Tri-Atmosphere Segmented Control */}
              <div
                role="group"
                aria-label={t.nav.atmosphereLabel}
                className="hidden items-center rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] p-0.5 md:flex"
              >
                {ATMOSPHERE_ORDER.map((id) => {
                  const active = atmosphere === id;
                  const info = t.atmospheres[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onAtmosphereChange(id)}
                      aria-pressed={active}
                      className={`relative flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium transition-colors ${
                        active
                          ? 'text-[var(--ink)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-atmosphere-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          className="absolute inset-0 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-xs"
                        />
                      )}
                      <span className="relative z-10 text-[11px]" aria-hidden="true">
                        {info.symbol}
                      </span>
                      <span className="relative z-10 hidden xl:inline">{info.short}</span>
                    </button>
                  );
                })}
              </div>

              {/* Mobile Atmosphere Quick Cycle (40x40 touch target) */}
              <button
                type="button"
                onClick={cycleAtmosphere}
                aria-label={`${t.nav.atmosphereLabel}: ${t.atmospheres[atmosphere].label}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] text-sm text-[var(--ink)] transition-colors hover:bg-[var(--btn-ghost-hover)] active:scale-[0.96] md:hidden"
              >
                <span aria-hidden="true">{t.atmospheres[atmosphere].symbol}</span>
              </button>

              {/* EN / VI Toggle (40x40 on mobile) */}
              <button
                type="button"
                onClick={() => onLocaleChange(locale === 'en' ? 'vi' : 'en')}
                aria-label={
                  locale === 'en' ? 'Switch language to Vietnamese' : 'Chuyển sang tiếng Anh'
                }
                className="font-mono-tech flex h-10 min-w-[40px] shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-2 text-[11px] font-semibold tracking-wider text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--btn-ghost-hover)] active:scale-[0.96] sm:h-9 sm:px-2.5"
              >
                {locale === 'en' ? 'EN' : 'VI'}
              </button>

              {/* Live Sound Toggle (40x40 on mobile) */}
              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={isSoundLive}
                aria-label={isSoundLive ? t.nav.soundLive : t.nav.soundOff}
                className={`flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full border text-[12px] font-medium transition-all active:scale-[0.96] sm:h-9 sm:w-auto sm:px-3 ${
                  isSoundLive
                    ? 'border-[var(--border-accent)] bg-[var(--ember-soft)] text-[var(--ink)]'
                    : 'border-[var(--border)] bg-[var(--btn-ghost-bg)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                }`}
              >
                {isSoundLive ? (
                  <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
                    <span className="sound-bar-1 h-full w-[2.5px] origin-bottom rounded-full bg-[var(--accent)]" />
                    <span className="sound-bar-2 h-full w-[2.5px] origin-bottom rounded-full bg-[var(--accent)]" />
                    <span className="sound-bar-3 h-full w-[2.5px] origin-bottom rounded-full bg-[var(--accent)]" />
                    <span className="sound-bar-4 h-full w-[2.5px] origin-bottom rounded-full bg-[var(--accent)]" />
                  </span>
                ) : (
                  <VolumeX className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {isSoundLive ? t.nav.soundLive : t.nav.soundOff}
                </span>
              </button>

              {/* Primary Magnetic Download Pill */}
              <div className="hidden sm:inline-flex">
                <MagneticButton
                  href="#download"
                  className="h-9 gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-4 text-[12px] font-semibold text-[var(--btn-primary-fg)] no-underline hover:bg-[var(--btn-primary-hover)]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.nav.download}</span>
                </MagneticButton>
              </div>

              {/* Mobile menu toggle (40x40 touch target) */}
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? t.nav.menuClose : t.nav.menuOpen}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] text-[var(--ink)] transition-colors active:scale-[0.96] lg:hidden"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </nav>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div
              role="dialog"
              aria-label="Navigation menu"
              className="glass-panel-strong mt-2 max-h-[calc(100svh-5.5rem)] overflow-y-auto rounded-3xl p-4 shadow-2xl lg:hidden"
            >
              <div className="flex flex-col gap-1">
                {navLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center rounded-2xl px-3.5 text-[15px] font-medium text-[var(--ink)] no-underline transition-colors hover:bg-[var(--btn-ghost-bg)] active:scale-[0.98]"
                  >
                    {item.label}
                  </a>
                ))}
              </div>

              <div className="mt-3 border-t border-[var(--border)] pt-3">
                <div className="grid grid-cols-3 gap-1.5">
                  {ATMOSPHERE_ORDER.map((id) => {
                    const active = atmosphere === id;
                    const info = t.atmospheres[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onAtmosphereChange(id)}
                        aria-pressed={active}
                        className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border text-[12px] font-medium transition-colors active:scale-[0.98] ${
                          active
                            ? 'border-[var(--border-accent)] bg-[var(--ember-soft)] text-[var(--ink)]'
                            : 'border-[var(--border)] bg-[var(--btn-ghost-bg)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        <span aria-hidden="true">{info.symbol}</span>
                        <span>{info.short}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={onToggleSound}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--btn-ghost-bg)] text-[13px] font-medium text-[var(--ink)] active:scale-[0.98]"
                  >
                    {isSoundLive ? (
                      <Volume2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{isSoundLive ? t.nav.soundLive : t.nav.soundOff}</span>
                  </button>
                  <a
                    href="#download"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--btn-primary-bg)] text-[13px] font-semibold text-[var(--btn-primary-fg)] no-underline active:scale-[0.98]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{t.nav.download}</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
