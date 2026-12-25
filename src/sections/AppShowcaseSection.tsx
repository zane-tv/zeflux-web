import { useState } from 'react';
import type { AtmosphereId } from '../types/studio';
import type { TranslationSchema } from '../i18n/translations';
import { SectionTitle } from '../components/SectionTitle';
import { PreviewImage } from '../components/PreviewImage';

interface AppShowcaseSectionProps {
  atmosphere: AtmosphereId;
  onAtmosphereChange: (next: AtmosphereId) => void;
  t: TranslationSchema;
}

const views = {
  watch: null,
  listen: 'listen.webp',
  lyrics: 'lyrics.webp',
  studio: 'studio.webp',
  inspector: 'inspector-info.png',
  settings: 'settings-modal.png',
} as const;
type View = keyof typeof views;
const themes = ['obsidian', 'dark-glass', 'light'] as const;

export function AppShowcaseSection({ atmosphere, onAtmosphereChange, t }: AppShowcaseSectionProps) {
  const [view, setView] = useState<View>('watch');
  const file = views[view] ?? `watch-${atmosphere}.png`;

  return (
    <section id="showcase" className="section wrap" data-parallax>
      <div className="section-head">
        <SectionTitle copy={t.showcase} />
        <div className="options" role="group" aria-label={t.nav.atmosphereLabel}>
          {themes.map(id => (
            <button key={id} aria-pressed={atmosphere === id} onClick={() => { onAtmosphereChange(id); setView('watch'); }}>
              {t.atmospheres[id]}
            </button>
          ))}
        </div>
      </div>
      <div className="gallery">
        <PreviewImage src={`screens/${file}`} alt={`Zeflux — ${t.showcase.views[view]}`} t={t} />
        <div className="options" role="group" aria-label={t.nav.showcase}>
          {(Object.keys(views) as View[]).map(id => (
            <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>{t.showcase.views[id]}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
