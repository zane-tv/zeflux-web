import { useMemo } from 'react';
import type { PlatformId } from './zefluxData';

export interface DetectedPlatform {
  os: PlatformId;
  arch: 'arm64' | 'x64';
  label: string;
  shortLabel: string;
  isMobile: boolean;
}

export function usePlatform(): DetectedPlatform {
  return useMemo(() => {
    if (typeof navigator === 'undefined') {
      return {
        os: 'macos',
        arch: 'arm64',
        label: 'macOS (Apple Silicon)',
        shortLabel: 'macOS',
        isMobile: false,
      };
    }

    const ua = navigator.userAgent.toLowerCase();
    const platform = (navigator.platform || '').toLowerCase();
    const maxTouch = navigator.maxTouchPoints || 0;

    const isMobile =
      /iphone|ipad|ipod|android|mobile|blackberry|iemobile|opera mini/.test(ua) ||
      (ua.includes('macintosh') && maxTouch > 1);

    if (ua.includes('win') || platform.includes('win')) {
      return {
        os: 'windows',
        arch: 'x64',
        label: 'Windows (x64)',
        shortLabel: 'Windows',
        isMobile,
      };
    }

    if (ua.includes('linux') && !ua.includes('android')) {
      return {
        os: 'linux',
        arch: 'x64',
        label: 'Linux (x64)',
        shortLabel: 'Linux',
        isMobile,
      };
    }

    // macOS — default to Apple Silicon while exposing Intel option right beside it
    return {
      os: 'macos',
      arch: 'arm64',
      label: 'macOS',
      shortLabel: 'macOS',
      isMobile,
    };
  }, []);
}
