import { useEffect, useRef, useState, type RefObject } from 'react';
import { createEmptyAudioFrame, type SceneProps, type VectorId } from '../../types/studio';
import { performNocturne } from '../silentNocturne';
import { canvasScale, useFrameLoop } from '../useFrameLoop';
import { Grille } from './grille';
import { type Instrument, LOOKS, settle } from './instrument';
import { Pulse } from './pulse';
import { Ridge } from './ridge';

/** Long enough to fill the memory of every instrument, and it ends just after a beat. */
const REHEARSAL_SEC = 1.98;

function create(id: VectorId, record: HTMLImageElement): Instrument {
  const instrument = id === 'ridge' ? new Ridge() : id === 'grille' ? new Grille() : new Pulse(record);
  const frame = createEmptyAudioFrame();
  for (let t = 0; t < REHEARSAL_SEC; t += 1 / 60) {
    performNocturne(t, frame);
    instrument.step(frame, 1 / 60);
  }
  return instrument;
}

interface VectorSceneProps extends SceneProps {
  id: VectorId;
  /** The part of the stage that is free of text. */
  room: RefObject<HTMLElement | null>;
  cover: string;
}

/** `Ridge`, `Grille` or `Pulse`. Mount with a `key`: each scene keeps its own memory of the sound. */
export function VectorScene({ id, room, cover, atmosphere, running, listen }: VectorSceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [record] = useState(() => Object.assign(new Image(), { src: cover }));
  const [instrument] = useState(() => create(id, record));
  const look = useRef({ ...LOOKS[atmosphere] });
  const box = useRef({ x: 0, y: 0, w: 0, h: 0 });

  function draw(dt: number) {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx || !box.current.w) return;
    settle(look.current, atmosphere, dt);
    if (dt > 0) instrument.step(listen(), dt);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    instrument.paint(ctx, box.current, look.current);
  }
  const redraw = useRef(draw);
  redraw.current = draw;
  useFrameLoop(canvas, running, draw);

  useEffect(() => {
    const element = canvas.current;
    const free = room.current;
    if (!element || !free) return;
    function still() {
      redraw.current(0);
    }
    const observer = new ResizeObserver(() => {
      const scale = canvasScale();
      element.width = Math.round(element.clientWidth * scale);
      element.height = Math.round(element.clientHeight * scale);
      element.getContext('2d')?.setTransform(scale, 0, 0, scale, 0, 0);
      box.current = { x: free.offsetLeft, y: free.offsetTop, w: free.offsetWidth, h: free.offsetHeight };
      still();
    });
    observer.observe(element);
    observer.observe(free);
    record.addEventListener('load', still);
    return () => {
      observer.disconnect();
      record.removeEventListener('load', still);
    };
  }, [room, record]);

  useEffect(() => {
    if (!running) redraw.current(0);
  }, [running, atmosphere]);

  return <canvas className="scene" ref={canvas} />;
}
