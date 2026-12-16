import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import { Play, RotateCcw, Square } from 'lucide-react';
import type { AmbientLayerId, AtmosphereId, LiveAudioFrame } from '../types/studio';
import type { TranslationSchema } from '../i18n/translations';
import { EQ_FREQUENCIES, EQ_PRESETS, type EqPresetId } from '../data/zefluxData';
import { SectionTitle } from '../components/SectionTitle';

interface StudioLabSectionProps {
  audioRef: RefObject<LiveAudioFrame>;
  atmosphere: AtmosphereId;
  isSoundLive: boolean;
  motionPaused: boolean;
  onToggleSound: () => void;
  eqGains: number[];
  onEqChange: (gains: number[]) => void;
  ambientLevels: Record<AmbientLayerId, number>;
  onAmbientChange: (layer: AmbientLayerId, level: number) => void;
  t: TranslationSchema;
}

const PRESET_ORDER: EqPresetId[] = ['flat', 'warm', 'bass', 'vocal', 'night'];
const AMBIENT_ORDER: AmbientLayerId[] = ['vinyl', 'rain', 'brown'];

function buildCatmullRomPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return '';
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  const tension = 0.22;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = Math.max(0, Math.min(240, p1.y + (p2.y - p0.y) * tension));
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = Math.max(0, Math.min(240, p2.y - (p3.y - p1.y) * tension));

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  return d;
}

export function StudioLabSection({
  audioRef,
  atmosphere,
  isSoundLive,
  motionPaused,
  onToggleSound,
  eqGains,
  onEqChange,
  ambientLevels,
  onAmbientChange,
  t,
}: StudioLabSectionProps) {
  const spectrum = useRef<HTMLCanvasElement>(null);
  const loudness = useRef<HTMLSpanElement>(null);
  const peak = useRef<HTMLSpanElement>(null);
  const fillId = useId();
  const [activePreset, setActivePreset] = useState<EqPresetId | 'custom'>('warm');
  const text = t.studio;

  // Each native vertical slider spans 24 dB, or 240 plot units.
  const curve = buildCatmullRomPath(eqGains.map((db, i) => ({ x: i * 100, y: 120 - db * 10 })));

  const applyPreset = (preset: EqPresetId) => {
    setActivePreset(preset);
    onEqChange([...EQ_PRESETS[preset]]);
  };

  useEffect(() => {
    const canvas = spectrum.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !loudness.current || !peak.current) return;
    const lufs = loudness.current;
    const db = peak.current;
    const color = getComputedStyle(canvas).color;
    const peaks = new Float32Array(64);
    if (!isSoundLive) {
      lufs.textContent = '— LUFS';
      db.textContent = '— dBFS';
    }
    let raf = 0;
    let last = 0;
    function draw(now: number) {
      if (!ctx) return;
      if (!motionPaused || isSoundLive) raf = requestAnimationFrame(draw);
      if (now && now - last < (motionPaused ? 250 : 33)) return;
      last = now;
      const frame = audioRef.current;
      ctx.clearRect(0, 0, 512, 120);
      ctx.fillStyle = color;
      for (let i = 0; i < 64; i++) {
        // A quiet idle wave, not a loudness reading. Meters stay blank until playback.
        const height = isSoundLive
          ? Math.max(2, frame.bands[i] * 114)
          : 4 + (1 + Math.sin(i * .32 - now * .0018)) * (13 + 10 * Math.cos(i * .21 + now * .001));
        peaks[i] = Math.max(height, peaks[i] - 2);
        ctx.fillRect(i * 8, 120 - height, 4, height);
        if (isSoundLive) ctx.fillRect(i * 8, 116 - peaks[i], 4, 1);
      }
      if (isSoundLive) {
        lufs.textContent = `${frame.lufs.toFixed(1)} LUFS`;
        db.textContent = `${frame.peakDb.toFixed(1)} dBFS`;
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) draw(0);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [audioRef, isSoundLive, atmosphere, motionPaused]);

  return (
    <section id="studio" className="section secondary">
      <div className="wrap">
        <div className="section-head">
          <div><SectionTitle copy={text} /><p>{text.lead}</p></div>
          <button className="listen" onClick={onToggleSound} aria-pressed={isSoundLive}>
            <span className="play-disc">{isSoundLive ? <Square size={15} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</span>
            {isSoundLive ? t.stop : t.play}
          </button>
        </div>
        <div className="equalizer" role="group" aria-label={text.eqTitle}>
          {[12, 6, 0, -6, -12].map(db => (
            <div key={db} className="eq-rule" style={{ top: `${(12 - db) / 24 * 100}%` }}><span>{db > 0 ? '+' : ''}{db}</span></div>
          ))}
          <svg viewBox="0 0 900 240" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={fillId} x2="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".12" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${curve} V 240 H 0 Z`} fill={`url(#${fillId})`} />
            <path d={curve} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
          {EQ_FREQUENCIES.map((freq, i) => (
            <label className="eq-band" key={freq} style={{ left: `${i / 9 * 100}%` }}>
              <input type="range" min="-12" max="12" step="0.1" value={eqGains[i]} aria-label={`${freq} Hz`}
                aria-valuetext={`${eqGains[i]} dB`} onChange={e => {
                  const next = [...eqGains];
                  next[i] = e.target.valueAsNumber;
                  setActivePreset('custom');
                  onEqChange(next);
                }} />
              <span>{freq >= 1000 ? `${freq / 1000}k` : freq}</span>
              <output style={{ top: `${(12 - eqGains[i]) / 24 * 100}%` }}>{eqGains[i].toFixed(1)}</output>
            </label>
          ))}
        </div>
        <div className="preset-row">
          <div className="options">
            {PRESET_ORDER.map(id => <button key={id} aria-pressed={activePreset === id} onClick={() => applyPreset(id)}>{text.presets[id]}</button>)}
          </div>
          <button className="reset" onClick={() => applyPreset('flat')} aria-label={text.reset}><RotateCcw size={16} /><span>{text.reset}</span></button>
        </div>
        <div className="mixer">
          {AMBIENT_ORDER.map(layer => {
            const pct = Math.round(ambientLevels[layer] * 100);
            return (
              <label key={layer}>
                <span className="flex justify-between">{text.ambientLayers[layer]}<span>{pct}%</span></span>
                <input type="range" value={pct} aria-label={text.ambientLayers[layer]} aria-valuetext={`${pct}%`}
                  onChange={e => onAmbientChange(layer, e.target.valueAsNumber / 100)} />
              </label>
            );
          })}
          <div className="meter">
            <canvas ref={spectrum} width="512" height="120" aria-label={text.spectrum} />
            <div className="flex justify-between">
              <span title={text.loudness} ref={loudness} /><span title={text.peak} ref={peak} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
