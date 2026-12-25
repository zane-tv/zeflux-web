import { startTransition, useCallback, useEffect, useRef, useState } from 'react';
import type { AmbientLayerId, AtmosphereId, LiveAudioFrame, Locale, SceneId } from './types/studio';
import { createEmptyAudioFrame } from './types/studio';
import { TRANSLATIONS } from './i18n/translations';
import { EQ_PRESETS } from './data/zefluxData';
import { usePlatform } from './data/usePlatform';
import { carriesNewScenes, useReleaseInfo } from './data/useReleaseInfo';
import { ZefluxAudioEngine } from './engine/audioSynth';
import { useCinemaMotion } from './engine/useCinemaMotion';
import { Navbar } from './components/Navbar';
import { HeroSection } from './sections/HeroSection';
import { SCENES, StageSection } from './sections/StageSection';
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

export function App() {
  const [atmosphere, setAtmosphere] = useState<AtmosphereId>('obsidian');
  const [locale, setLocale] = useState<Locale>('en');
  const [scene, setScene] = useState<SceneId>('ridge');
  const [touring, setTouring] = useState(true);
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
  const upcoming = !carriesNewScenes(release.version);
  const t = TRANSLATIONS[locale];

  const audioFrameRef = useRef<LiveAudioFrame>(createEmptyAudioFrame());
  const sampledAt = useRef(0);
  const audioEngineRef = useRef<ZefluxAudioEngine | null>(null);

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

  /** The sound at this moment. Sections on screen together share one sample per animation frame. */
  const listen = useCallback(() => {
    const now = performance.now();
    if (now - sampledAt.current > 4) {
      sampledAt.current = now;
      audioEngineRef.current?.sampleFrame(now / 1000, audioFrameRef.current);
    }
    return audioFrameRef.current;
  }, []);

  // A transition keeps the current scene on stage while the next one loads.
  const tourTo = useCallback((next: SceneId) => startTransition(() => setScene(next)), []);
  const chooseScene = useCallback((next: SceneId) => {
    setTouring(false);
    tourTo(next);
  }, [tourTo]);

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

  // Authentic Zeflux desktop keyboard shortcuts: L (Atmosphere) & 1-6 (Scenes)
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

      const picked = SCENES[Number(e.key) - 1];
      if (e.key === 'l' || e.key === 'L') {
        setAtmosphere((prev) => {
          const idx = ATMOSPHERE_CYCLE.indexOf(prev);
          return ATMOSPHERE_CYCLE[(idx + 1) % ATMOSPHERE_CYCLE.length];
        });
      } else if (picked) {
        chooseScene(picked);
        document.getElementById('stage')?.scrollIntoView();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [chooseScene]);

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

  const handleToggleMotion = useCallback(() => setMotionPaused(paused => !paused), [setMotionPaused]);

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
          motionPaused={motionPaused}
          onToggleMotion={handleToggleMotion}
          listen={listen}
          isSoundLive={isSoundLive}
          onToggleSound={handleToggleSound}
          t={t}
        />

        <StageSection
          scene={scene}
          onSceneChange={chooseScene}
          touring={touring}
          onTour={tourTo}
          atmosphere={atmosphere}
          running={!motionPaused}
          onToggleMotion={handleToggleMotion}
          listen={listen}
          isSoundLive={isSoundLive}
          onToggleSound={handleToggleSound}
          upcoming={upcoming}
          t={t}
        />

        <AppShowcaseSection
          atmosphere={atmosphere}
          onAtmosphereChange={setAtmosphere}
          upcoming={upcoming}
          t={t}
        />

        <StudioLabSection
          motionPaused={motionPaused}
          listen={listen}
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

        <BenchmarksSection upcoming={upcoming} t={t} />

        <DownloadSection platform={platform} release={release} t={t} />
      </main>
    </div>
  );
}

export default App;
