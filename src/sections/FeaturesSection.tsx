import { useState } from 'react';
import { AudioLines, ListMusic, LockKeyhole, MessageCircle, Minus, PanelTop, Plus } from 'lucide-react';
import { PreviewImage } from '../components/PreviewImage';
import { SectionTitle } from '../components/SectionTitle';
import type { TranslationSchema } from '../i18n/translations';

const features = [
  { id: 'pipeline', icon: AudioLines, src: 'screens/studio-pulse.webp' },
  { id: 'island', icon: PanelTop, src: 'screens/island.webp' },
  { id: 'queue', icon: ListMusic, src: 'screens/listen.webp' },
  { id: 'inspector', icon: MessageCircle, src: 'screens/inspector-info.png' },
  { id: 'vault', icon: LockKeyhole, src: 'screens/settings-modal.png' },
] as const;

export function FeaturesSection({ t }: { t: TranslationSchema }) {
  const [active, setActive] = useState<typeof features[number]>(features[0]);
  return (
    <section id="features" className="section wrap" data-parallax>
      <SectionTitle copy={t.features} />
      <div className="feature-layout">
        <div>
          {features.map(feature => {
            const { id, icon: Icon } = feature;
            const selected = active === feature;
            return (
              <div className="feature" key={id}>
                <h3>
                  <button aria-expanded={selected} aria-disabled={selected} aria-controls={`detail-${id}`} onClick={() => setActive(feature)}>
                    <Icon size={22} />{t.features[id].title}
                    {selected ? <Minus size={18} /> : <Plus size={18} />}
                  </button>
                </h3>
                <p id={`detail-${id}`} hidden={!selected}>{t.features[id].body}</p>
              </div>
            );
          })}
        </div>
        <PreviewImage src={active.src} alt={t.features[active.id].title} t={t} />
      </div>
    </section>
  );
}
