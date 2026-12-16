import { useState } from 'react';
import { ArrowDownToLine, ArrowUp, ArrowUpRight } from 'lucide-react';
import type { DetectedPlatform } from '../data/usePlatform';
import type { ReleaseInfo } from '../data/useReleaseInfo';
import type { PlatformId } from '../data/zefluxData';
import { REPO_URL } from '../data/zefluxData';
import type { TranslationSchema } from '../i18n/translations';
import { SectionTitle } from '../components/SectionTitle';
import { ZefluxLogo } from '../components/ZefluxLogo';

interface DownloadSectionProps {
  platform: DetectedPlatform;
  release: ReleaseInfo;
  t: TranslationSchema;
}

function PlatformIcon({ id }: { id: PlatformId }) {
  if (id === 'macos') {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-[19px] w-[19px]"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83ZM15.97 6.33c.68-.83 1.14-1.98 1.01-3.13-.98.04-2.17.65-2.87 1.48-.63.73-1.18 1.9-1.03 3.02 1.1.08 2.21-.55 2.89-1.37Z" />
      </svg>
    );
  }

  if (id === 'windows') {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-[17px] w-[17px]"
        fill="currentColor"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="8.2" height="8.2" rx="1.1" />
        <rect x="12.8" y="3" width="8.2" height="8.2" rx="1.1" />
        <rect x="3" y="12.8" width="8.2" height="8.2" rx="1.1" />
        <rect x="12.8" y="12.8" width="8.2" height="8.2" rx="1.1" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[19px] w-[19px]"
      fill="currentColor"
      aria-hidden="true"
    >
      {/* Clean geometric Tux silhouette with evenodd belly, eyes & beak */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.4c-2.45 0-4.1 1.85-4.1 4.45 0 1.05.28 1.95.62 2.65-1.52 1.55-2.87 3.85-3.12 6.05-.14 1.25.7 2.15 1.8 2.35.62 1.1 2.3 1.7 4.8 1.7s4.18-.6 4.8-1.7c1.1-.2 1.94-1.1 1.8-2.35-.25-2.2-1.6-4.5-3.12-6.05.34-.7.62-1.6.62-2.65 0-2.6-1.65-4.45-4.1-4.45Zm0 7.7c-2.05 0-3.55 1.95-3.55 4.35 0 2.35 1.5 3.75 3.55 3.75s3.55-1.4 3.55-3.75c0-2.4-1.5-4.35-3.55-4.35Zm-1.45-3.65a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm2.9 0a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM10.45 7.45h3.1L12 9.1l-1.55-1.65Z"
      />
      <rect x="6.8" y="19.7" width="4.4" height="1.9" rx="0.95" />
      <rect x="12.8" y="19.7" width="4.4" height="1.9" rx="0.95" />
    </svg>
  );
}

export function DownloadSection({ platform, release, t }: DownloadSectionProps) {
  const [os, setOs] = useState(platform.os);
  const text = t.download;
  const copy = text.platforms[os];
  const assets = release.assets;
  const urls = {
    macos: [assets.macArm64, assets.macIntel],
    windows: [assets.winExe, assets.winZip],
    linux: [assets.linuxDeb, assets.linuxTar],
  };
  const choices: PlatformId[] = ['macos', 'windows', 'linux'];

  return (
    <section id="download" className="closing" data-parallax>
      <div className="wrap">
        <div className="install">
          <SectionTitle copy={text} />
          <p>{platform.isMobile ? text.desktop : text.lead}</p>
          <div className="options">
            {choices.map(id => (
              <button key={id} onClick={() => setOs(id)} aria-pressed={os === id}>
                <PlatformIcon id={id} />{text.platforms[id].name}
              </button>
            ))}
          </div>
          <a className="primary-download" href={urls[os][0]}>
            <ArrowDownToLine size={20} /> {t.nav.download} · {copy.primary}
          </a>
          <div className="alternate">
            {copy.subtitle} · <a href={urls[os][1]}>{copy.secondary} <ArrowDownToLine size={14} /></a>
          </div>
          {os === 'macos' && <p className="install-note">{text.gatekeeperNote}</p>}
        </div>
        <footer>
          <a className="brand" href="#top"><ZefluxLogo size={28} />Zeflux</a>
          <a href={REPO_URL}>GitHub <ArrowUpRight size={15} /></a>
          <a href={release.htmlUrl}>{release.version} · {text.releases}</a>
          <a href={`${REPO_URL}/blob/main/CHANGELOG.md`}>{text.changelog}</a>
          <span>MIT © 2026 zane-tv</span>
          <a className="icon-button" href="#top" aria-label={text.back}><ArrowUp size={20} /></a>
        </footer>
      </div>
    </section>
  );
}
