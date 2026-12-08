import { useRef, useState } from 'react';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react';

interface BaseMagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

type MagneticButtonAsButton = BaseMagneticProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type MagneticButtonAsLink = BaseMagneticProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type MagneticButtonProps = MagneticButtonAsButton | MagneticButtonAsLink;

export function MagneticButton(props: MagneticButtonProps) {
  const { children, className = '', strength = 0.22 } = props;
  const ref = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    setOffset({
      x: Math.max(-9, Math.min(9, relX * strength)),
      y: Math.max(-6, Math.min(6, relY * strength)),
    });
  };

  const handleLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const motionStyle = {
    transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`,
    transition:
      offset.x === 0 && offset.y === 0
        ? 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms ease, border-color 220ms ease, box-shadow 220ms ease'
        : 'transform 110ms linear, background-color 220ms ease, border-color 220ms ease, box-shadow 220ms ease',
  };

  const displayClass = /\bhidden\b/.test(className) ? '' : 'inline-flex';

  if ('href' in props && typeof props.href === 'string') {
    const {
      children: _c,
      className: _cl,
      strength: _s,
      style,
      onMouseMove,
      onMouseLeave,
      ...rest
    } = props;
    return (
      <a
        ref={(node) => {
          ref.current = node;
        }}
        className={`${displayClass} items-center justify-center active:scale-[0.98] ${className}`.trim()}
        style={{ ...motionStyle, ...style }}
        onMouseMove={(e) => {
          handleMove(e);
          onMouseMove?.(e);
        }}
        onMouseLeave={(e) => {
          handleLeave();
          onMouseLeave?.(e);
        }}
        {...rest}
      >
        {children}
      </a>
    );
  }

  const {
    children: _c,
    className: _cl,
    strength: _s,
    style,
    onMouseMove,
    onMouseLeave,
    type = 'button',
    ...rest
  } = props as MagneticButtonAsButton;

  return (
    <button
      ref={(node) => {
        ref.current = node;
      }}
      type={type}
      className={`${displayClass} items-center justify-center active:scale-[0.98] ${className}`.trim()}
      style={{ ...motionStyle, ...style }}
      onMouseMove={(e) => {
        handleMove(e);
        onMouseMove?.(e);
      }}
      onMouseLeave={(e) => {
        handleLeave();
        onMouseLeave?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
