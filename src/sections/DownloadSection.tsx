import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Monitor, Terminal } from 'lucide-react';
import type { DetectedPlatform } from '../data/usePlatform';
import type { ReleaseInfo } from '../data/useReleaseInfo';
import type { PlatformId } from '../data/zefluxData';
import { PLATFORM_COMMANDS, REPO_URL } from '../data/zefluxData';
import type { TranslationSchema } from '../i18n/translations';
import { SpotlightCard } from '../components/SpotlightCard';
import { MagneticButton } from '../components/MagneticButton';
import { ZefluxLogo } from '../components/ZefluxLogo';

interface DownloadSectionProps {
  platform: DetectedPlatform;
  release: ReleaseInfo;
  t: TranslationSchema;
}

export function DownloadSection({ platform, release, t }: DownloadSectionProps) {
  const [copiedId, setCopiedId] = useState<PlatformId | null>(null);

  const handleCopy = async (id: PlatformId, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const cards: {
    id: PlatformId;
    primaryUrl: string;
    secondaryUrl: string;
    copy: TranslationSchema['download']['platforms']['macos'];
    cmd: string;
  }[] = [
    {
      id: 'macos',
      primaryUrl: release.assets.macArm64,
      secondaryUrl: release.assets.macIntel,
      copy: t.download.platforms.macos,
      cmd: PLATFORM_COMMANDS.macos.runtimeCommand,
    },
    {
      id: 'windows',
      primaryUrl: release.assets.winExe,
      secondaryUrl: release.assets.winZip,
      copy: t.download.platforms.windows,
      cmd: PLATFORM_COMMANDS.windows.runtimeCommand,
    },
    {
      id: 'linux',
      primaryUrl: release.assets.linuxDeb,
      secondaryUrl: release.assets.linuxTar,
      copy: t.download.platforms.linux,
      cmd: PLATFORM_COMMANDS.linux.runtimeCommand,
    },
  ];

  return (
    <section id="download" className="relative z-10 pt-24 pb-12 sm:pt-32 sm:pb-16">
      <div className="wrap">
        {/* Heading */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono-tech m-0 text-[12px] font-semibold tracking-[0.16em] text-[var(--accent)] uppercase">
                {t.download.eyebrow}
              </p>
              <span className="font-mono-tech rounded-full border border-[var(--border-accent)] bg-[var(--ember-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)]">
                {t.download.releaseLabel} {release.version}
              </span>
            </div>
            <h2 className="mt-3 text-[clamp(2rem,4vw,3.35rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[var(--ink)]">
              {t.download.heading}
            </h2>
          </div>
          <p className="m-0 max-w-md text-[15px] leading-[1.65] text-[var(--ink-secondary)]">
            {t.download.lead}
          </p>
        </div>

        {/* 3 Spotlight Platform Cards (Auto-OS Highlighted) */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {cards.map((card) => {
            const isDetected = platform.os === card.id;
            const isCopied = copiedId === card.id;

            return (
              <SpotlightCard
                key={card.id}
                className={`p-6 ${
                  isDetected ? 'border-[var(--border-accent)] ring-1 ring-[var(--accent)]/25' : ''
                }`}
              >
                <div className="flex h-full flex-col justify-between gap-6">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--btn-ghost-bg)] text-[var(--ink)]">
                          <Monitor className="h-4.5 w-4.5" aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className="m-0 text-[19px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                            {card.copy.name}
                          </h3>
                          <p className="font-mono-tech m-0 mt-0.5 text-[11px] text-[var(--ink-muted)]">
                            {card.copy.subtitle}
                          </p>
                        </div>
                      </div>

                      {isDetected && (
                        <span className="font-mono-tech shrink-0 rounded-full border border-[var(--border-accent)] bg-[var(--ember-soft)] px-2.5 py-1 text-[10px] font-semibold text-[var(--ink)]">
                          {t.download.detectedBadge}
                        </span>
                      )}
                    </div>

                    {/* Primary & Secondary Binary Buttons */}
                    <div className="mt-6 flex flex-col gap-2.5">
                      <MagneticButton
                        href={card.primaryUrl}
                        className={`min-h-[46px] w-full gap-2 rounded-2xl px-4 text-[14px] font-semibold no-underline ${
                          isDetected
                            ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]'
                            : 'border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink)] hover:border-[var(--border-accent)]'
                        }`}
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>{card.copy.primaryLabel}</span>
                      </MagneticButton>

                      <a
                        href={card.secondaryUrl}
                        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-4 text-[13px] font-medium text-[var(--ink-secondary)] no-underline transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                      >
                        <Download className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                        <span>{card.copy.secondaryLabel}</span>
                      </a>
                    </div>
                  </div>

                  {/* One-click copy runtime ffmpeg / yt-dlp command */}
                  <div className="border-t border-[var(--border)] pt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono-tech flex items-center gap-1.5 text-[10.5px] tracking-[0.08em] text-[var(--ink-muted)] uppercase">
                        <Terminal className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                        {t.download.runtimeLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(card.id, card.cmd)}
                        aria-label={`${t.download.copyCmd} ${card.copy.name} command`}
                        className="font-mono-tech inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-2.5 text-[10.5px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-[var(--status-ok)]" aria-hidden="true" />
                            <span className="text-[var(--status-ok)]">{t.download.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>{t.download.copyCmd}</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="font-mono-tech m-0 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]/80 px-3 py-2.5 text-[11.5px] text-[var(--ink)]">
                      <code>{card.cmd}</code>
                    </pre>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>

        {/* Gatekeeper Note + Release Links Row */}
        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--btn-ghost-bg)] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <p className="font-mono-tech m-0 text-[11.5px] leading-[1.6] text-[var(--ink-secondary)]">
            {t.download.gatekeeperNote}
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <a
              href={release.htmlUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 text-[12px] font-semibold text-[var(--ink)] no-underline transition-colors hover:border-[var(--border-accent)]"
            >
              <span>{t.download.allReleases}</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border)] px-4 text-[12px] font-medium text-[var(--ink-secondary)] no-underline transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
            >
              <span>{t.download.sourceCode}</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Minimal Editorial Footer */}
        <footer className="mt-20 border-t border-[var(--border)] pt-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <ZefluxLogo size={24} className="shrink-0 text-[var(--ink)]" />
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">Zeflux</div>
                <div className="text-[12px] text-[var(--ink-muted)]">
                  {t.download.footer.tagline}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--ink-secondary)] no-underline transition-colors hover:text-[var(--ink)]"
              >
                {t.download.footer.github}
              </a>
              <a
                href={release.htmlUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--ink-secondary)] no-underline transition-colors hover:text-[var(--ink)]"
              >
                {t.download.footer.releases}
              </a>
              <a
                href={`${REPO_URL}/blob/main/CHANGELOG.md`}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--ink-secondary)] no-underline transition-colors hover:text-[var(--ink)]"
              >
                {t.download.footer.changelog}
              </a>
            </div>
          </div>

          <div className="font-mono-tech mt-6 flex flex-col gap-2 text-[11px] text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
            <span>{t.download.footer.license}</span>
            <span>{t.download.footer.privacy}</span>
          </div>
        </footer>
      </div>
    </section>
  );
}
