import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useFrameLoop } from '../useFrameLoop';
import { clamp01 } from './instrument';

const FIRST_SEC = 1;
const LINE_SEC = 2.9;
/** The column starts to glide this long before the first syllable, so it lands on the beat. */
const LEAD_SEC = 0.12;
/** The singer breathes in before the next line. */
const SUNG_SHARE = 0.88;

interface LyricsSceneProps {
  lines: string[];
  title: string;
  artist: string;
  cover: string;
  label: string;
  running: boolean;
}

/** The app's lyrics: words fill as they are sung and later lines fall out of focus. */
export function LyricsScene({ lines, title, artist, cover, label, running }: LyricsSceneProps) {
  const column = useRef<HTMLOListElement>(null);
  const clock = useRef(FIRST_SEC + 2.45 * LINE_SEC);
  const [active, setActive] = useState(2);

  function sing(dt: number) {
    clock.current = (clock.current + dt) % (FIRST_SEC + (lines.length + 0.5) * LINE_SEC);
    const now = clock.current - FIRST_SEC;
    const row = Math.min(Math.max(Math.floor((now + LEAD_SEC) / LINE_SEC), 0), lines.length - 1);
    if (row !== active) setActive(row);
    // Words take time by their length, so a short word does not race past.
    let left = clamp01((now / LINE_SEC - row) / SUNG_SHARE) * (lines[row].length + 1);
    column.current?.children[row].querySelectorAll('span').forEach(word => {
      const weight = word.textContent!.length;
      word.style.setProperty('--sung', clamp01(left / weight).toFixed(3));
      left -= weight;
    });
  }
  useFrameLoop(column, running, sing);
  useEffect(() => {
    if (!running) sing(0);
  });

  useLayoutEffect(() => {
    const list = column.current!;
    function place() {
      const line = list.children[active] as HTMLElement;
      list.style.translate = `0 ${-line.offsetTop - line.offsetHeight / 2}px`;
    }
    const observer = new ResizeObserver(place);
    observer.observe(list);
    return () => observer.disconnect();
  }, [active, lines]);

  return (
    <div className="wrap lyrics">
      <div className="song">
        <img src={cover} width="900" height="900" alt="" />
        <p><strong>{title}</strong> <span>{artist}</span></p>
      </div>
      <div className="lyric-window">
        <ol ref={column} aria-label={label}>
          {lines.map((line, i) => (
            <li key={i} aria-current={i === active} data-sung={i < active || undefined} style={{ '--ahead': Math.max(i - active, 0) } as CSSProperties}>
              <button onClick={() => { clock.current = FIRST_SEC + i * LINE_SEC; setActive(i); }}>
                {line.split(' ').map((word, k) => <span key={k}>{word} </span>)}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
