import { useEffect, useRef, type RefObject } from 'react';

export const phone = window.matchMedia('(pointer: coarse)');

/**
 * Calls `draw` with the seconds since the last frame while `target` is on screen, the page is
 * visible and `running` holds. Phones get 30 frames per second.
 */
export function useFrameLoop(target: RefObject<Element | null>, running: boolean, draw: (dt: number) => void) {
  const latest = useRef(draw);
  latest.current = draw;

  useEffect(() => {
    const element = target.current;
    if (!element || !running) return;
    let frame = 0;
    let last = 0;
    let onScreen = false;

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      if (phone.matches && now - last < 30) return;
      latest.current(Math.min(Math.max(now - last, 0) / 1000, 0.1));
      last = now;
    }
    function update() {
      cancelAnimationFrame(frame);
      if (!onScreen || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    // The margin leaves out a target that only touches the edge of the screen.
    const observer = new IntersectionObserver(entries => {
      onScreen = entries[entries.length - 1].isIntersecting;
      update();
    }, { rootMargin: '-1px' });
    observer.observe(element);
    document.addEventListener('visibilitychange', update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [target, running]);
}

/** Sharpness of a canvas: phones trade some of it for speed. */
export function canvasScale(): number {
  return Math.min(window.devicePixelRatio, phone.matches ? 1.5 : 2);
}
