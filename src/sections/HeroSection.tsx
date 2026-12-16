import { lazy, Suspense, useEffect, useRef, type RefObject } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ChevronDown, Pause, Play, Square } from 'lucide-react';
import type { AtmosphereId, LiveAudioFrame, SceneId } from '../types/studio';
import type { TranslationSchema } from '../i18n/translations';
import { assetUrl } from '../data/zefluxData';

const ShaderStage = lazy(() => import('../engine/ZefluxShaderStage').then(module => ({ default: module.ZefluxShaderStage })));
const scenes: SceneId[] = ['cinema', 'orb', 'silk', 'aurora', 'pulse'];
const waveform = [3,5,8,4,9,16,12,22,15,9,5,10,6,4,7,15,23,31,22,37,29,19,11,6,9,13,7,5,8,11,19,15,23,12,7,9,5,4,6,3];

interface HeroSectionProps {
  scene: SceneId;
  onSceneChange: (mode: SceneId) => void;
  motionPaused: boolean;
  onToggleMotion: () => void;
  atmosphere: AtmosphereId;
  audioRef: RefObject<LiveAudioFrame>;
  isSoundLive: boolean;
  onToggleSound: () => void;
  t: TranslationSchema;
}

export function HeroSection({
  scene, onSceneChange, atmosphere, audioRef, isSoundLive, onToggleSound,
  motionPaused, onToggleMotion, t,
}: HeroSectionProps) {
  const wave = useRef<SVGSVGElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const index = scenes.indexOf(scene);
  const names = { cinema: t.hero.cinema, orb: 'Orb', silk: 'Silk', aurora: 'Aurora', pulse: 'Pulse' };

  useEffect(() => {
    const svg = wave.current;
    const glow = light.current;
    if (motionPaused || !isSoundLive || !svg || !glow) return;
    const bars = svg.querySelectorAll('line');
    let frameId = 0;
    let last = 0;
    const draw = (now: number) => {
      frameId = requestAnimationFrame(draw);
      if (now - last < 33) return;
      last = now;
      const frame = audioRef.current;
      glow.style.opacity = String(Math.min(1, frame.rms + frame.beat * 0.6));
      bars.forEach((bar, i) => {
        const sample = frame.bands[Math.floor(i * 64 / bars.length)];
        bar.style.transform = `scaleY(${(3 + sample * 36) / waveform[i]})`;
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frameId);
      if (entry.isIntersecting) frameId = requestAnimationFrame(draw);
    });
    observer.observe(svg);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
      bars.forEach(bar => bar.style.removeProperty('transform'));
      glow.style.removeProperty('opacity');
    };
  }, [isSoundLive, audioRef, motionPaused]);

  return (
    <section id="top" className="opening" data-scene={scene} data-parallax>
      <div className="film" aria-hidden="true">
        <div className="portrait">
          <img src={assetUrl('assets/cinema/listening.webp')} fetchPriority="high" alt="" />
          <div ref={light} className="film-light" />
          <div className="passing-lights"><i /><i /><i /></div>
          <div className="film-dust" />
        </div>
        {scene !== 'cinema' && (
          <Suspense fallback={null}>
            <ShaderStage mode={scene} atmosphere={atmosphere} audioRef={audioRef} paused={motionPaused} className="scene-stage h-full w-full" />
          </Suspense>
        )}
      </div>
      <div className="wrap opening-content">
        <div className="opening-copy">
          <h1>{t.hero.title} <em>{t.hero.emphasis}<span className="period">.</span></em></h1>
          <p>{t.hero.lead}</p>
          <button className="listen" onClick={onToggleSound} aria-pressed={isSoundLive}>
            <span className="play-disc">{isSoundLive ? <Square size={17} fill="currentColor" /> : <Play size={21} fill="currentColor" />}</span>
            {isSoundLive ? t.stop : t.play}
            <svg ref={wave} className="wave" viewBox="0 -20 160 40" aria-hidden="true">
              {waveform.map((h, i) => (
                <line key={i} x1={2 + 4*i} x2={2 + 4*i} y1={-h/2} y2={h/2}
                  style={{ animationDelay: `${-i * .09}s` }} />
              ))}
            </svg>
          </button>
        </div>
        <div className="scene-controls">
          <a href="#showcase" className="explore" aria-label={t.hero.explore}><ArrowDown size={18} /><span>{t.hero.explore}</span></a>
          <div className="scene-choices" role="group" aria-label={t.hero.scene}>
            <button className="icon-button motion-toggle" aria-label={motionPaused ? t.hero.resume : t.hero.pause}
              title={motionPaused ? t.hero.resume : t.hero.pause} onClick={onToggleMotion}>
              {motionPaused ? <Play size={15} fill="currentColor" /> : <Pause size={15} fill="currentColor" />}
            </button>
            <label className="select-icon scene-select">
              {names[scene]}<ChevronDown size={13} />
              <select aria-label={t.hero.scene} value={scene} onChange={e => onSceneChange(e.target.value as SceneId)}>
                {scenes.map(id => <option key={id} value={id}>{names[id]}</option>)}
              </select>
            </label>
            <button className="icon-button" onClick={() => onSceneChange(scenes[(index + scenes.length - 1) % scenes.length])} aria-label={`${t.hero.scene}: ${t.previous}`}><ArrowLeft size={21} /></button>
            <span className="scene-count" aria-hidden="true">0{index + 1} <span>/</span> 0{scenes.length}</span>
            <button className="icon-button" onClick={() => onSceneChange(scenes[(index + 1) % scenes.length])} aria-label={`${t.hero.scene}: ${t.next}`}><ArrowRight size={21} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
