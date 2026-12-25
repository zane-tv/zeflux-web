import { lazy, Suspense, useRef } from 'react';
import type { SceneId, SceneProps, ShaderId } from '../types/studio';
import type { TranslationSchema } from '../i18n/translations';
import { assetUrl } from '../data/zefluxData';
import { LyricsScene } from '../engine/scenes/LyricsScene';
import { VectorScene } from '../engine/scenes/VectorScene';
import { ListenButton } from '../components/ListenButton';
import { MotionToggle } from '../components/MotionToggle';
import { SectionTitle } from '../components/SectionTitle';

const ShaderScene = lazy(() => import('../engine/scenes/ShaderScene'));
const cover = assetUrl('assets/cinema/nocturne.webp');

/** In the order of the app, where the keys 1 to 6 select them as well. */
export const SCENES: SceneId[] = ['orb', 'ridge', 'aurora', 'pulse', 'lyrics', 'grille'];

interface StageSectionProps extends SceneProps {
  scene: SceneId;
  onSceneChange: (scene: SceneId) => void;
  /** Moving from scene to scene until the visitor chooses one. */
  touring: boolean;
  onTour: (scene: SceneId) => void;
  onToggleMotion: () => void;
  isSoundLive: boolean;
  onToggleSound: () => void;
  /** The latest download does not have the new scenes yet. */
  upcoming: boolean;
  t: TranslationSchema;
}

export function StageSection({
  scene, onSceneChange, touring, onTour, atmosphere, running, onToggleMotion,
  listen, isSoundLive, onToggleSound, upcoming, t,
}: StageSectionProps) {
  const room = useRef<HTMLDivElement>(null);
  // Once open, the shaders keep their WebGL context while other scenes are on.
  const shader = useRef<ShaderId>(null);
  if (scene === 'orb' || scene === 'aurora') shader.current = scene;
  const sound = { atmosphere, running, listen };
  const text = t.stage;

  return (
    <section id="stage" className="stage" data-scene={scene} data-parallax>
      <div className="screen" aria-hidden="true">
        <Suspense>
          {shader.current && <ShaderScene {...sound} id={shader.current} hidden={scene !== shader.current} room={room} />}
          {(scene === 'ridge' || scene === 'pulse' || scene === 'grille') && (
            <VectorScene {...sound} key={scene} id={scene} room={room} cover={cover} />
          )}
          {scene === 'lyrics' && <div className="scene lyric-wash"><img src={assetUrl('assets/cinema/nocturne-wash.webp')} alt="" /></div>}
        </Suspense>
      </div>
      <div className="wrap stage-head">
        <SectionTitle copy={text} />
        <p>{text.notes[scene]}{upcoming && scene !== 'orb' && scene !== 'aurora' && <small>{t.upcoming}</small>}</p>
      </div>
      <div className="stage-room" ref={room}>
        {scene === 'lyrics' && (
          <LyricsScene lines={text.lines} title={text.song} artist="Zeflux" cover={cover} label={text.names.lyrics} running={running} />
        )}
      </div>
      <div className="wrap stage-foot">
        <div className={`options ${touring ? 'touring' : ''}`} role="group" aria-label={text.choose}>
          {SCENES.map((id, i) => (
            <button key={id} aria-pressed={scene === id} aria-keyshortcuts={`${i + 1}`} onClick={() => onSceneChange(id)}
              onAnimationEnd={() => onTour(SCENES[(i + 1) % SCENES.length])}>
              <kbd>{i + 1}</kbd>{text.names[id]}
            </button>
          ))}
        </div>
        <div className="stage-tools">
          <MotionToggle paused={!running} onToggle={onToggleMotion} t={t} />
          <ListenButton live={isSoundLive} onToggle={onToggleSound} t={t} />
        </div>
      </div>
    </section>
  );
}
