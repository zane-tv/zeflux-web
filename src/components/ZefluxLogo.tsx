import { useId } from 'react';

interface ZefluxLogoProps {
  size?: number;
  className?: string;
}

/**
 * Exact Resonant Aperture geometric brand mark from Zeflux/assets/brand/zeflux-mark.svg
 */
export function ZefluxLogo({ size = 28, className = '' }: ZefluxLogoProps) {
  const gradId = useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      className={className}
      role="img"
      aria-label="Zeflux mark"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="56"
          y1="8"
          x2="8"
          y2="56"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0447ff" />
          <stop offset="50%" stopColor="#ff3d8b" />
          <stop offset="100%" stopColor="#ff4704" />
        </linearGradient>
      </defs>
      <path d="M8 8H50L20 38H8L26 20H8V8Z" fill="currentColor" />
      <path d="M56 56H14L44 26H56L38 44H56V56Z" fill="currentColor" />
      <path d="M53 8H56V11L11 56H8V53L53 8Z" fill={`url(#${gradId})`} />
    </svg>
  );
}
