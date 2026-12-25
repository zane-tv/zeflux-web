import { useEffect, useRef, useState, type RefObject } from 'react';
import type { SceneProps, ShaderId } from '../../types/studio';
import { assetUrl } from '../../data/zefluxData';
import { canvasScale, phone, useFrameLoop } from '../useFrameLoop';
import { LOOKS, settle } from './instrument';
import { type Pointer, ShaderRig } from './shaderRig';

/** A longer frame than this means the GPU cannot keep up. */
const SLOW_SEC = phone.matches ? 1 / 22 : 1 / 45;

interface ShaderSceneProps extends SceneProps {
  id: ShaderId;
  hidden: boolean;
  /** The part of the stage that is free of text. */
  room: RefObject<HTMLElement | null>;
}

/** `Orb` and `Aurora`. Without WebGL they appear as stills. */
export default function ShaderScene({ id, hidden, room, atmosphere, running, listen }: ShaderSceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const rig = useRef<ShaderRig>(null);
  const look = useRef({ ...LOOKS[atmosphere] });
  const pointer = useRef<Pointer>({ x: 0, y: 0, over: 0 });
  const sharpness = useRef(Math.min(canvasScale(), 1.5));
  const slowFrames = useRef(0);
  const [failed, setFailed] = useState(false);

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas.current!;
    const free = room.current;
    if (!w || !free) return;
    const lift = (h / 2 - free.offsetTop - free.offsetHeight / 2) / Math.min(w, h);
    rig.current?.resize(w, h, sharpness.current, lift);
  }
  function draw(dt: number) {
    slowFrames.current = Math.max(slowFrames.current + (dt > SLOW_SEC ? 1 : -1), 0);
    if (slowFrames.current > 12 && sharpness.current > 0.7) {
      slowFrames.current = 0;
      sharpness.current *= 0.8;
      resize();
    }
    settle(look.current, atmosphere, dt);
    rig.current?.render(id, listen(), look.current, pointer.current, dt);
  }
  const redraw = useRef(draw);
  redraw.current = draw;
  useFrameLoop(canvas, running && !failed, draw);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    try {
      rig.current = new ShaderRig(element, phone.matches);
    } catch {
      setFailed(true);
      return;
    }
    const observer = new ResizeObserver(() => {
      resize();
      redraw.current(0);
    });
    observer.observe(element);
    if (room.current) observer.observe(room.current);
    function lose() {
      setFailed(true);
    }
    function follow({ clientX, clientY, pointerType }: PointerEvent) {
      if (pointerType !== 'mouse') return;
      const { left, top, width, height } = element!.getBoundingClientRect();
      const [x, y] = [(clientX - left) / width * 2 - 1, 1 - (clientY - top) / height * 2];
      pointer.current = Math.max(Math.abs(x), Math.abs(y)) <= 1 ? { x, y, over: 1 } : { x: 0, y: 0, over: 0 };
    }
    element.addEventListener('webglcontextlost', lose);
    window.addEventListener('pointermove', follow, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener('webglcontextlost', lose);
      window.removeEventListener('pointermove', follow);
      rig.current?.dispose();
      rig.current = null;
    };
  }, [room]);

  useEffect(() => {
    if (!running && !hidden) redraw.current(0);
  }, [running, hidden, id, atmosphere]);

  return failed
    ? <img className="scene" hidden={hidden} src={assetUrl(`assets/screens/shader-${id}-${atmosphere === 'light' ? 'light' : 'obsidian'}.png`)} alt="" />
    : <canvas className="scene" hidden={hidden} ref={canvas} />;
}
