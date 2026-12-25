export const REPO_URL = 'https://github.com/zane-tv/zeflux';
export const RELEASES_PAGE_URL = 'https://github.com/zane-tv/zeflux/releases/latest';
export const RELEASES_API_URL = 'https://api.github.com/repos/zane-tv/zeflux/releases/latest';
export const FALLBACK_VERSION = 'v0.8.1';

export const EQ_FREQUENCIES = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000] as const;

export type EqPresetId = 'flat' | 'warm' | 'bass' | 'vocal' | 'night';

export const EQ_PRESETS: Record<EqPresetId, number[]> = {
  flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  warm: [2.8, 3.4, 2.2, 1.0, -0.4, -0.6, 0.8, 2.0, 2.6, 1.8],
  bass: [7.5, 6.4, 4.2, 1.8, -0.5, -0.8, 0.4, 1.6, 2.2, 1.5],
  vocal: [-1.8, -1.0, 0.4, 1.8, 3.2, 4.2, 4.8, 3.6, 2.2, 1.2],
  night: [3.2, 2.4, 1.2, 0.4, 0.0, -1.2, -2.4, -3.5, -4.4, -5.2],
};

export type PlatformId = 'macos' | 'windows' | 'linux';

export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  return `${normalizedBase}${cleanPath}`;
}
