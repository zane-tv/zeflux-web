import { useMemo } from 'react';
import type { PlatformId } from './zefluxData';

export interface DetectedPlatform {
  os: PlatformId;
  arch: 'arm64' | 'x64';
  label: string;
  shortLabel: string;
}

export function usePlatform(): DetectedPlatform {
  return useMemo(() => {
    if (typeof navigator === 'undefined') {
      return {
        os: 'macos',
        arch: 'arm64',
        label: 'macOS (Apple Silicon)',
        shortLabel: 'macOS',
      };
    }

    const ua = navigator.userAgent.toLowerCase();
    const platform = (navigator.platform || '').toLowerCase();

    if (ua.includes('win') || platform.includes('win')) {
      return {
        os: 'windows',
        arch: 'x64',
        label: 'Windows (x64)',
        shortLabel: 'Windows',
      };
    }

    if (ua.includes('linux') && !ua.includes('android')) {
      return {
        os: 'linux',
        arch: 'x64',
        label: 'Linux (x64)',
        shortLabel: 'Linux',
      };
    }

    // macOS — default to Apple Silicon while exposing Intel option right beside it
    const looksIntel = ua.includes('intel') && !ua.includes('arm');
    return {
      os: 'macos',
      arch: looksIntel ? 'arm64' : 'arm64',
      label: 'macOS',
      shortLabel: 'macOS',
    };
  }, []);
}
