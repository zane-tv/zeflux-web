import type { AtmosphereId } from '../types/studio';

export const REPO_URL = 'https://github.com/zane-tv/zeflux';
export const RELEASES_PAGE_URL = 'https://github.com/zane-tv/zeflux/releases/latest';
export const RELEASES_API_URL = 'https://api.github.com/repos/zane-tv/zeflux/releases/latest';
export const FALLBACK_VERSION = 'v0.3.0';

export const EQ_FREQUENCIES = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000] as const;

export const EQ_LABELS = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'] as const;

export type EqPresetId = 'flat' | 'warm' | 'bass' | 'vocal' | 'night';

export const EQ_PRESETS: Record<EqPresetId, number[]> = {
  flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  warm: [2.8, 3.4, 2.2, 1.0, -0.4, -0.6, 0.8, 2.0, 2.6, 1.8],
  bass: [7.5, 6.4, 4.2, 1.8, -0.5, -0.8, 0.4, 1.6, 2.2, 1.5],
  vocal: [-1.8, -1.0, 0.4, 1.8, 3.2, 4.2, 4.8, 3.6, 2.2, 1.2],
  night: [3.2, 2.4, 1.2, 0.4, 0.0, -1.2, -2.4, -3.5, -4.4, -5.2],
};

export interface ShowcaseMediaMeta {
  id: string;
  file: string;
  syncAtmosphere?: AtmosphereId;
  auraFrom: string;
  auraTo: string;
}

export const SHOWCASE_MEDIA: ShowcaseMediaMeta[] = [
  {
    id: 'watch-dark-glass',
    file: 'assets/screens/watch-dark-glass.png',
    syncAtmosphere: 'dark-glass',
    auraFrom: 'rgba(255, 71, 4, 0.32)',
    auraTo: 'rgba(56, 189, 248, 0.28)',
  },
  {
    id: 'watch-obsidian',
    file: 'assets/screens/watch-obsidian.png',
    syncAtmosphere: 'obsidian',
    auraFrom: 'rgba(255, 71, 4, 0.28)',
    auraTo: 'rgba(255, 61, 139, 0.22)',
  },
  {
    id: 'watch-light',
    file: 'assets/screens/watch-light.png',
    syncAtmosphere: 'light',
    auraFrom: 'rgba(255, 71, 4, 0.2)',
    auraTo: 'rgba(4, 71, 255, 0.16)',
  },
  {
    id: 'inspector-info',
    file: 'assets/screens/inspector-info.png',
    auraFrom: 'rgba(255, 61, 139, 0.26)',
    auraTo: 'rgba(56, 189, 248, 0.24)',
  },
  {
    id: 'stage-studio',
    file: 'assets/screens/stage-studio.png',
    auraFrom: 'rgba(255, 71, 4, 0.34)',
    auraTo: 'rgba(4, 71, 255, 0.28)',
  },
  {
    id: 'stage-pulse',
    file: 'assets/screens/stage-pulse.png',
    auraFrom: 'rgba(255, 71, 4, 0.3)',
    auraTo: 'rgba(16, 185, 129, 0.24)',
  },
  {
    id: 'listen-home',
    file: 'assets/screens/listen-home.png',
    auraFrom: 'rgba(56, 189, 248, 0.26)',
    auraTo: 'rgba(255, 71, 4, 0.24)',
  },
  {
    id: 'settings-modal',
    file: 'assets/screens/settings-modal.png',
    auraFrom: 'rgba(4, 71, 255, 0.26)',
    auraTo: 'rgba(255, 61, 139, 0.22)',
  },
];

export type PlatformId = 'macos' | 'windows' | 'linux';

export interface PlatformSetupInfo {
  id: PlatformId;
  runtimeCommand: string;
}

export const PLATFORM_COMMANDS: Record<PlatformId, PlatformSetupInfo> = {
  macos: {
    id: 'macos',
    runtimeCommand: 'brew install ffmpeg yt-dlp',
  },
  windows: {
    id: 'windows',
    runtimeCommand: 'winget install Gyan.FFmpeg yt-dlp.yt-dlp',
  },
  linux: {
    id: 'linux',
    runtimeCommand: 'sudo apt install ffmpeg yt-dlp',
  },
};

export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  return `${normalizedBase}${cleanPath}`;
}
