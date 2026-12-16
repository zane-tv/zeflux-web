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

const views = ['watch', 'listen-home', 'stage-studio', 'stage-pulse', 'inspector-info', 'settings-modal'] as const;
const themes = ['obsidian', 'dark-glass', 'light'] as const;

export function AppShowcaseSection({ atmosphere, onAtmosphereChange, t }: AppShowcaseSectionProps) {
  const [view, setView] = useState<typeof views[number]>('watch');
  const filename = view === 'watch' ? `watch-${atmosphere}` : view;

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
      <PreviewImage src={`screens/${filename}.png`} alt={`Zeflux — ${t.showcase.views[view]}`} t={t} />
      <div className="options gallery-views" role="group" aria-label={t.nav.showcase}>
        {views.map(id => (
          <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>{t.showcase.views[id]}</button>
        ))}
      </div>
    </section>
  );
}
