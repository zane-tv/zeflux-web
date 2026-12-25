import { useEffect, useState } from 'react';
import { FALLBACK_VERSION, RELEASES_API_URL, RELEASES_PAGE_URL } from './zefluxData';

export interface ReleaseAssets {
  macArm64: string;
  macIntel: string;
  winExe: string;
  winZip: string;
  linuxDeb: string;
  linuxTar: string;
}

export interface ReleaseInfo {
  version: string;
  publishedAt: string | null;
  htmlUrl: string;
  assets: ReleaseAssets;
  isLiveApi: boolean;
}

/** Whether a release has Ridge, Grille and the redrawn Pulse and Lyrics, which came after v0.7.3. */
export function carriesNewScenes(version: string): boolean {
  const [major = 0, minor = 0, patch = 0] = (version.match(/\d+/g) ?? []).map(Number);
  return major > 0 || minor > 7 || (minor === 7 && patch > 3);
}

function buildFallbackAssets(version: string): ReleaseAssets {
  const cleanVer = version.startsWith('v') ? version : `v${version}`;
  const numVer = cleanVer.replace(/^v/, '');
  const dlBase = `https://github.com/zane-tv/zeflux/releases/download/${cleanVer}`;
  return {
    macArm64: `${dlBase}/Zeflux-${numVer}-macos-arm64.dmg`,
    macIntel: `${dlBase}/Zeflux-${numVer}-macos-x86_64.dmg`,
    winExe: `${dlBase}/Zeflux-${numVer}-windows-x86_64.exe`,
    winZip: `${dlBase}/Zeflux-${numVer}-windows-x86_64.zip`,
    linuxDeb: `${dlBase}/Zeflux-${numVer}-linux-x86_64.deb`,
    linuxTar: `${dlBase}/Zeflux-${numVer}-linux-x86_64.tar.gz`,
  };
}

interface GitHubAsset {
  name: string;
  browser_download_url: string;
}

interface GitHubReleasePayload {
  tag_name?: string;
  published_at?: string;
  html_url?: string;
  assets?: GitHubAsset[];
}

export function useReleaseInfo(): ReleaseInfo {
  const [info, setInfo] = useState<ReleaseInfo>(() => ({
    version: FALLBACK_VERSION,
    publishedAt: null,
    htmlUrl: RELEASES_PAGE_URL,
    assets: buildFallbackAssets(FALLBACK_VERSION),
    isLiveApi: false,
  }));

  useEffect(() => {
    const controller = new AbortController();

    async function loadLatest() {
      try {
        const res = await fetch(RELEASES_API_URL, {
          headers: { Accept: 'application/vnd.github+json' },
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as GitHubReleasePayload;
        const version = data.tag_name || FALLBACK_VERSION;
        const fallback = buildFallbackAssets(version);
        const rawAssets = Array.isArray(data.assets) ? data.assets : [];

        const findAsset = (pred: (name: string) => boolean, defaultUrl: string) => {
          const hit = rawAssets.find((a) => pred(a.name.toLowerCase()));
          return hit?.browser_download_url || defaultUrl;
        };

        setInfo({
          version,
          publishedAt: data.published_at || null,
          htmlUrl: data.html_url || RELEASES_PAGE_URL,
          isLiveApi: true,
          assets: {
            macArm64: findAsset(
              (n) => n.endsWith('.dmg') && (n.includes('arm64') || n.includes('aarch64')),
              fallback.macArm64
            ),
            macIntel: findAsset(
              (n) => n.endsWith('.dmg') && (n.includes('x86_64') || n.includes('intel') || n.includes('x64')),
              fallback.macIntel
            ),
            winExe: findAsset((n) => n.endsWith('.exe'), fallback.winExe),
            winZip: findAsset((n) => n.includes('win') && n.endsWith('.zip'), fallback.winZip),
            linuxDeb: findAsset((n) => n.endsWith('.deb'), fallback.linuxDeb),
            linuxTar: findAsset(
              (n) => n.includes('linux') && (n.endsWith('.tar.gz') || n.endsWith('.tgz')),
              fallback.linuxTar
            ),
          },
        });
      } catch {
        // The links of the fallback version stay when offline or rate-limited
      }
    }

    loadLatest();
    return () => controller.abort();
  }, []);

  return info;
}
