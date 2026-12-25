import { useEffect } from 'react';

/** Milliseconds without the wheel that end a push. */
const PAUSE = 160;
/** Milliseconds over which the speed of the wheel is averaged. */
const MEMORY = 120;
/** Pixels that count as intended. One slow notch of a mouse on macOS is 4. */
const NUDGE = 4;

/**
 * One push of the wheel or trackpad turns one section, however long its momentum lasts. Touch and
 * keys get the same from CSS scroll snapping, which sends a single notch of a wheel back instead.
 */
export function useSectionSteps() {
  useEffect(() => {
    const page = document.documentElement;
    const sections = [...document.querySelectorAll<HTMLElement>('main > section')];
    let way = 0; // Direction of the push, 0 between two of them.
    let spent = false; // Whether this push has turned a section.
    let travelled = 0;
    let speed = 0; // Pixels per millisecond.
    let peak = 0;
    let dip = 0;
    let last = 0;
    let quiet = 0;
    let goal: { section: HTMLElement; edge: 'top' | 'bottom'; until: number } | null = null;

    /** Momentum only fades, so a wheel that gains speed after losing it is pushed again. */
    function follow(delta: number, now: number) {
      // A page that hung delivers its timers and the wheel late. The second timer lets the wheel go first.
      clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        quiet = window.setTimeout(() => { way = 0; }, PAUSE / 4);
      }, PAUSE * 3 / 4);
      const distance = Math.abs(delta);
      const elapsed = Math.max(1, now - last);
      last = now;
      speed += (distance / elapsed - speed) * (1 - Math.exp(-elapsed / MEMORY));
      const started = Math.sign(delta) !== way;
      if (started || (dip < peak * 0.7 && speed > dip * 1.8 + 0.15)) {
        if (started) speed = distance / 16;
        way = Math.sign(delta);
        peak = dip = speed;
        travelled = 0;
        spent = false;
      } else if (speed > peak) {
        peak = dip = speed;
      } else {
        dip = Math.min(dip, speed);
      }
      travelled += distance;
    }

    /** Pixels from the edge of a section to the same edge of the screen. */
    function away(section: HTMLElement, edge: 'top' | 'bottom') {
      const box = section.getBoundingClientRect();
      return edge === 'top' ? box.top : box.bottom - innerHeight;
    }

    function onWheel(event: WheelEvent) {
      const zoomed = event.ctrlKey || visualViewport!.scale > 1.01;
      if (zoomed || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (document.querySelector('dialog[open]') || getComputedStyle(page).scrollSnapType === 'none') return;
      event.preventDefault();
      follow(event.deltaY, event.timeStamp);
      if (goal && performance.now() < goal.until && Math.abs(away(goal.section, goal.edge)) > 2) return;

      const index = sections.filter(section => away(section, 'top') <= innerHeight / 2).length - 1;
      // What does not fit on a low screen comes first.
      const hidden = way > 0 ? away(sections[index], 'bottom') : -away(sections[index], 'top');
      if (hidden > 2) {
        spent = true;
        window.scrollBy({ top: way * Math.min(hidden, Math.abs(event.deltaY)), behavior: 'instant' });
        return;
      }
      const section = sections[index + way];
      if (spent || travelled < NUDGE || !section) return;
      spent = true;
      const edge = way < 0 && section.offsetHeight > innerHeight + 2 ? 'bottom' : 'top';
      goal = { section, edge, until: performance.now() + 1200 };
      section.scrollIntoView({ block: edge === 'top' ? 'start' : 'end' });
    }

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      clearTimeout(quiet);
      window.removeEventListener('wheel', onWheel);
    };
  }, []);
}
