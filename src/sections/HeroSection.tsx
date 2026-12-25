import { useEffect, useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import type { LiveAudioFrame } from '../types/studio';
import type { TranslationSchema } from '../i18n/translations';
import { assetUrl } from '../data/zefluxData';
import { useFrameLoop } from '../engine/useFrameLoop';
import { ListenButton } from '../components/ListenButton';
import { MotionToggle } from '../components/MotionToggle';

const waveform = [3,5,8,4,9,16,12,22,15,9,5,10,6,4,7,15,23,31,22,37,29,19,11,6,9,13,7,5,8,11,19,15,23,12,7,9,5,4,6,3];

interface HeroSectionProps {
  motionPaused: boolean;
  onToggleMotion: () => void;
  listen: () => LiveAudioFrame;
  isSoundLive: boolean;
  onToggleSound: () => void;
  t: TranslationSchema;
}

export function HeroSection({ motionPaused, onToggleMotion, listen, isSoundLive, onToggleSound, t }: HeroSectionProps) {
  const wave = useRef<SVGSVGElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const reacting = isSoundLive && !motionPaused;

  useFrameLoop(wave, reacting, () => {
    const { bands, rms, beat } = listen();
    light.current!.style.opacity = String(Math.min(1, rms + beat * 0.6));
    wave.current!.querySelectorAll('line').forEach((bar, i) => {
      const level = bands[Math.floor(i * 64 / waveform.length)];
      bar.style.transform = `scaleY(${(3 + level * 36) / waveform[i]})`;
    });
  });
  useEffect(() => {
    if (reacting) return;
    light.current!.style.removeProperty('opacity');
    wave.current!.querySelectorAll('line').forEach(bar => bar.style.removeProperty('transform'));
  }, [reacting]);

  return (
    <section id="top" className="opening" data-parallax>
      <div className="film" aria-hidden="true">
        <div className="portrait">
          <img src={assetUrl('assets/cinema/listening.webp')} fetchPriority="high" alt="" />
          <div ref={light} className="film-light" />
          <div className="passing-lights"><i /><i /><i /></div>
          <div className="film-dust" />
        </div>
      </div>
      <div className="wrap opening-content">
        <div className="opening-copy">
          <h1>{t.hero.title} <em>{t.hero.emphasis}<span className="period">.</span></em></h1>
          <p>{t.hero.lead}</p>
          <ListenButton live={isSoundLive} onToggle={onToggleSound} t={t}>
            <svg ref={wave} className="wave" viewBox="0 -20 160 40" aria-hidden="true">
              {waveform.map((h, i) => (
                <line key={i} x1={2 + 4*i} x2={2 + 4*i} y1={-h/2} y2={h/2}
                  style={{ animationDelay: `${-i * .09}s` }} />
              ))}
            </svg>
          </ListenButton>
        </div>
        <div className="opening-foot">
          <a href="#stage" className="explore"><ArrowDown size={18} />{t.hero.explore}</a>
          <MotionToggle paused={motionPaused} onToggle={onToggleMotion} t={t} />
        </div>
      </div>
    </section>
  );
}
