import { useCallback, useEffect, useRef, useState } from 'react';
import type { AmbientLayerId, AtmosphereId, LiveAudioFrame, Locale, SceneId } from './types/studio';
import { createEmptyAudioFrame } from './types/studio';
import { TRANSLATIONS } from './i18n/translations';
import { EQ_PRESETS } from './data/zefluxData';
import { usePlatform } from './data/usePlatform';
import { useReleaseInfo } from './data/useReleaseInfo';
import { ZefluxAudioEngine } from './engine/audioSynth';
import { useCinemaMotion } from './engine/useCinemaMotion';
import { Navbar } from './components/Navbar';
import { HeroSection } from './sections/HeroSection';
import { AppShowcaseSection } from './sections/AppShowcaseSection';
import { StudioLabSection } from './sections/StudioLabSection';
import { FeaturesSection } from './sections/FeaturesSection';
import { BenchmarksSection } from './sections/BenchmarksSection';
import { DownloadSection } from './sections/DownloadSection';

const THEME_COLORS: Record<AtmosphereId, string> = {
  obsidian: '#090a0c',
  'dark-glass': '#0c0f16',
  light: '#f6f4ef',
};

const ATMOSPHERE_CYCLE: AtmosphereId[] = ['obsidian', 'dark-glass', 'light'];
const SCENE_HOTKEYS: Record<string, SceneId> = {
  '0': 'cinema',
  '1': 'orb',
  '2': 'silk',
  '3': 'aurora',
  '4': 'pulse',
};

export function App() {
  const [atmosphere, setAtmosphere] = useState<AtmosphereId>('obsidian');
  const [locale, setLocale] = useState<Locale>('en');
  const [scene, setScene] = useState<SceneId>('cinema');
  const [motionPaused, setMotionPaused] = useCinemaMotion();
  const [audioError, setAudioError] = useState(false);
  const [isSoundLive, setIsSoundLive] = useState(false);
  const [eqGains, setEqGains] = useState<number[]>(() => [...EQ_PRESETS.warm]);
  const [ambientLevels, setAmbientLevels] = useState<Record<AmbientLayerId, number>>({
    vinyl: 0.24,
    rain: 0.0,
    brown: 0.0,
  });

  const platform = usePlatform();
  const release = useReleaseInfo();
  const t = TRANSLATIONS[locale];

  const audioFrameRef = useRef<LiveAudioFrame>(createEmptyAudioFrame());
  const audioEngineRef = useRef<ZefluxAudioEngine | null>(null);

  // Initialize shared procedural synth + live FFT frame sampler
  // Pauses cleanly when hidden and paces at 30fps on mobile to match mobile WebGL budget
  useEffect(() => {
    const engine = new ZefluxAudioEngine();
    audioEngineRef.current = engine;
    engine.setEqGains(eqGains);
    engine.setAmbient('vinyl', ambientLevels.vinyl);
    engine.setAmbient('rain', ambientLevels.rain);
    engine.setAmbient('brown', ambientLevels.brown);

    return () => {
      engine.dispose();
      audioEngineRef.current = null;
    };
  }, []);

  const needsFrames = isSoundLive || (scene !== 'cinema' && !motionPaused);
  useEffect(() => {
    const engine = audioEngineRef.current;
    if (!needsFrames || !engine) return;
    let rafId = 0;
    let lastSample = 0;
    const t0 = performance.now();

    const isMobileViewport = () =>
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;

    const loop = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      if (!isMobileViewport() || now - lastSample >= 30) {
        lastSample = now;
        const elapsedSec = (now - t0) / 1000;
        engine.sampleFrame(elapsedSec, audioFrameRef.current);
      }
      rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(loop);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    startLoop();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [needsFrames]);

  // Sync HTML attributes, title, and mobile browser theme-color
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.atmosphere = atmosphere;
    root.lang = locale;
    document.title = t.meta.title;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_COLORS[atmosphere]);
    }
  }, [atmosphere, locale, t.meta.title]);

  // Authentic Zeflux desktop keyboard shortcuts: L (Atmosphere) & 1-4 (Visualizers)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'l' || e.key === 'L') {
        setAtmosphere((prev) => {
          const idx = ATMOSPHERE_CYCLE.indexOf(prev);
          return ATMOSPHERE_CYCLE[(idx + 1) % ATMOSPHERE_CYCLE.length];
        });
      } else if (SCENE_HOTKEYS[e.key]) {
        setScene(SCENE_HOTKEYS[e.key]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleSound = useCallback(async () => {
    const engine = audioEngineRef.current;
    if (!engine) return;
    setAudioError(false);
    if (engine.isRunning()) {
      engine.stop();
      setIsSoundLive(false);
    } else {
      try {
        await engine.start();
        setIsSoundLive(engine.isRunning());
        setAudioError(!engine.isRunning());
      } catch {
        setAudioError(true);
      }
    }
  }, []);

  const handleEqChange = useCallback((next: number[]) => {
    setEqGains(next);
    audioEngineRef.current?.setEqGains(next);
  }, []);

  const handleAmbientChange = useCallback((layer: AmbientLayerId, level: number) => {
    setAmbientLevels((prev) => ({ ...prev, [layer]: level }));
    audioEngineRef.current?.setAmbient(layer, level);
  }, []);

  return (
    <div className="relative min-h-screen" data-motion={motionPaused ? 'still' : 'moving'}>
      <a href="#main-content" className="skip-link">
        {t.meta.skipToContent}
      </a>

      {audioError && <p className="audio-error" role="alert">{t.audioError}</p>}

      <Navbar
        atmosphere={atmosphere}
        onAtmosphereChange={setAtmosphere}
        locale={locale}
        onLocaleChange={setLocale}
        isSoundLive={isSoundLive}
        onToggleSound={handleToggleSound}
        t={t}
      />

      <main id="main-content" className="relative z-10">
        <HeroSection
          scene={scene}
          onSceneChange={setScene}
          motionPaused={motionPaused}
          onToggleMotion={() => setMotionPaused(!motionPaused)}
          atmosphere={atmosphere}
          audioRef={audioFrameRef}
          isSoundLive={isSoundLive}
          onToggleSound={handleToggleSound}
          t={t}
        />

        <AppShowcaseSection
          atmosphere={atmosphere}
          onAtmosphereChange={setAtmosphere}
          t={t}
        />

        <StudioLabSection
          motionPaused={motionPaused}
          audioRef={audioFrameRef}
          atmosphere={atmosphere}
          isSoundLive={isSoundLive}
          onToggleSound={handleToggleSound}
          eqGains={eqGains}
          onEqChange={handleEqChange}
          ambientLevels={ambientLevels}
          onAmbientChange={handleAmbientChange}
          t={t}
        />

        <FeaturesSection t={t} />

        <BenchmarksSection t={t} />

        <DownloadSection platform={platform} release={release} t={t} />
      </main>
    </div>
  );
}

export default App;
