import { useEffect, useState } from 'react';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function useCinemaMotion() {
  const [paused, setPaused] = useState(reducedMotion.matches);

  useEffect(() => {
    const update = () => setPaused(reducedMotion.matches);
    reducedMotion.addEventListener('change', update);
    return () => reducedMotion.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (paused) return;
    const sections = document.querySelectorAll<HTMLElement>('[data-parallax]');
    const opening = document.querySelector<HTMLElement>('.opening')!;
    const visible = new Set<HTMLElement>();
    let frame = 0;

    // A section travels from -1 at the lower edge to +1 at the upper edge.
    // The opening starts at rest even when the viewport is shorter than the art.
    function paint() {
      frame = 0;
      for (const section of visible) {
        const { top, height } = section.getBoundingClientRect();
        const progress = section === opening ? -top / height : (innerHeight - height - 2 * top) / (height + innerHeight);
        section.style.setProperty('--travel', progress.toFixed(4));
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const section = entry.target as HTMLElement;
        if (entry.isIntersecting) visible.add(section);
        else visible.delete(section);
        section.toggleAttribute('data-visible', entry.isIntersecting);
      }
      schedule();
    });
    const resize = new ResizeObserver(schedule);
    for (const section of sections) {
      observer.observe(section);
      resize.observe(section);
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || opening.dataset.scene !== 'cinema') return;
      opening.style.setProperty('--pan-x', `${(event.clientX / innerWidth - .5) * 22}px`);
      opening.style.setProperty('--pan-y', `${(event.clientY / innerHeight - .5) * 14}px`);
    }
    function center() {
      opening.style.removeProperty('--pan-x');
      opening.style.removeProperty('--pan-y');
    }
    opening.addEventListener('pointermove', move, { passive: true });
    opening.addEventListener('pointerleave', center);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      opening.removeEventListener('pointermove', move);
      opening.removeEventListener('pointerleave', center);
      center();
      for (const section of sections) {
        section.style.removeProperty('--travel');
        section.removeAttribute('data-visible');
      }
    };
  }, [paused]);

  return [paused, setPaused] as const;
}
