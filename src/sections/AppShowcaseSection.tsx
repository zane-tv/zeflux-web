import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { AtmosphereId } from '../types/studio';
import type { TranslationSchema } from '../i18n/translations';
import { assetUrl, SHOWCASE_MEDIA } from '../data/zefluxData';
import { SpotlightCard } from '../components/SpotlightCard';

interface AppShowcaseSectionProps {
  atmosphere: AtmosphereId;
  onAtmosphereChange: (next: AtmosphereId) => void;
  t: TranslationSchema;
}

const ATMOSPHERE_TO_SHOT: Record<AtmosphereId, string> = {
  'dark-glass': 'watch-dark-glass',
  obsidian: 'watch-obsidian',
  light: 'watch-light',
};

export function AppShowcaseSection({
  atmosphere,
  onAtmosphereChange,
  t,
}: AppShowcaseSectionProps) {
  const [activeId, setActiveId] = useState<string>(ATMOSPHERE_TO_SHOT[atmosphere]);

  // If user switches global atmosphere from Navbar while viewing one of the 3 watch home frames,
  // smoothly keep the showcased atmosphere frame in sync.
  useEffect(() => {
    setActiveId((current) => {
      if (
        current === 'watch-dark-glass' ||
        current === 'watch-obsidian' ||
        current === 'watch-light'
      ) {
        return ATMOSPHERE_TO_SHOT[atmosphere];
      }
      return current;
    });
  }, [atmosphere]);

  const activeMedia = SHOWCASE_MEDIA.find((m) => m.id === activeId) ?? SHOWCASE_MEDIA[0];
  const activeCopy = t.showcase.items.find((i) => i.id === activeMedia.id) ?? t.showcase.items[0];

  const handleSelectTab = (id: string) => {
    setActiveId(id);
    const meta = SHOWCASE_MEDIA.find((m) => m.id === id);
    if (meta?.syncAtmosphere) {
      onAtmosphereChange(meta.syncAtmosphere);
    }
  };

  return (
    <section id="showcase" className="relative z-10 scroll-mt-24 py-14 sm:py-24 lg:py-32">
      <div className="wrap">
        {/* Section Heading */}
        <div className="flex flex-col gap-4 sm:gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono-tech m-0 text-[12px] font-semibold tracking-[0.16em] text-[var(--accent)] uppercase">
              {t.showcase.eyebrow}
            </p>
            <h2 className="mt-2.5 text-[clamp(1.85rem,4vw,3.35rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[var(--ink)] sm:mt-3 sm:leading-[1.06]">
              {t.showcase.heading}
            </h2>
          </div>
          <p className="m-0 max-w-md text-[14.5px] leading-[1.62] text-[var(--ink-secondary)] sm:text-[15px] sm:leading-[1.65]">
            {t.showcase.lead}
          </p>
        </div>

        {/* Interactive Pill Tabs (Horizontal snap strip on mobile, wrapped on sm+) */}
        <div className="mt-6 flex flex-col gap-3 sm:mt-9 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Zeflux interface views"
            className="no-scrollbar -mx-1 flex snap-x flex-nowrap gap-1.5 overflow-x-auto px-1 pr-8 pb-1 [mask-image:linear-gradient(to_right,#000_88%,transparent)] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0 sm:pb-0 sm:[mask-image:none]"
          >
            {t.showcase.items.map((item) => {
              const selected = item.id === activeMedia.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSelectTab(item.id)}
                  className={`relative min-h-[40px] shrink-0 snap-start whitespace-nowrap rounded-full border px-3.5 py-2 text-[12.5px] font-medium transition-colors active:scale-[0.97] sm:px-4 sm:text-[13px] ${
                    selected
                      ? 'border-[var(--border-accent)] text-[var(--ink)]'
                      : 'border-[var(--border)] bg-[var(--btn-ghost-bg)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="showcase-tab-pill"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[var(--ember-soft)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
            {t.showcase.atmosphereSyncHint}
          </span>
        </div>

        {/* Frameless macOS Glass Stage with Animated Ambient Artwork Aura Bleed */}
        <div className="relative mt-5 sm:mt-7">
          {/* Ambient Artwork Aura Bleed */}
          <div
            aria-hidden="true"
            className="animate-aura pointer-events-none absolute -inset-3 rounded-[32px] blur-2xl transition-colors duration-700 sm:-inset-6 sm:rounded-[40px] sm:blur-3xl"
            style={{
              background: `radial-gradient(60% 70% at 24% 35%, ${activeMedia.auraFrom}, transparent 72%), radial-gradient(58% 68% at 78% 65%, ${activeMedia.auraTo}, transparent 72%)`,
            }}
          />

          <SpotlightCard className="relative overflow-hidden rounded-[20px] p-1.5 sm:rounded-[28px] sm:p-3">
            {/* Subtle top glass HUD bar integrated into the frameless glass bezel */}
            <div className="mb-2 flex items-center justify-between gap-2 px-2.5 py-1">
              <div className="flex min-w-0 items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#ff5f57]" aria-hidden="true" />
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#febc2e]" aria-hidden="true" />
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#28c840]" aria-hidden="true" />
                <span className="font-mono-tech ml-1.5 truncate text-[11px] font-medium text-[var(--ink-muted)]">
                  Zeflux · 1440×870 Native Metal
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="font-mono-tech hidden whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-2.5 py-0.5 text-[11px] text-[var(--ink-secondary)] sm:inline-flex">
                  {activeCopy.hudTag}
                </span>
                <span className="font-mono-tech shrink-0 whitespace-nowrap rounded-full border border-[var(--border-accent)] bg-[var(--ember-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)]">
                  {activeCopy.badge}
                </span>
              </div>
            </div>

            {/* Exact 1440×870 Aspect Stage — Zero Crop, Zero Caption Below Image */}
            <div className="relative aspect-[1440/870] w-full overflow-hidden rounded-[15px] border border-[var(--border)] bg-[var(--bg-elevated)] sm:rounded-[18px]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeMedia.id}
                  src={assetUrl(activeMedia.file)}
                  alt={`Zeflux ${activeCopy.label} — ${activeCopy.hudTag}`}
                  initial={{ opacity: 0, scale: 1.012 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.992 }}
                  transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full w-full object-cover"
                  loading="eager"
                  decoding="async"
                />
              </AnimatePresence>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
