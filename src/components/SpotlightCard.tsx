import { useRef } from 'react';
import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

export function SpotlightCard({
  children,
  className = '',
  onMouseMove,
  ...rest
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const canHoverRef = useRef<boolean | null>(null);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (canHoverRef.current === null && typeof window !== 'undefined') {
      canHoverRef.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    }
    if (canHoverRef.current) {
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        el.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }
    }
    onMouseMove?.(e);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      className={`studio-card spotlight-card ${className}`}
      {...rest}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
