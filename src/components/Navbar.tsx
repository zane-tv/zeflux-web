import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ChevronDown, Contrast, Menu, Moon, Sun, Volume2, VolumeX, X } from 'lucide-react';
import type { AtmosphereId, Locale } from '../types/studio';
import type { TranslationSchema } from '../i18n/translations';
import { ZefluxLogo } from './ZefluxLogo';

interface NavbarProps {
  atmosphere: AtmosphereId;
  onAtmosphereChange: (next: AtmosphereId) => void;
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  isSoundLive: boolean;
  onToggleSound: () => void;
  t: TranslationSchema;
}

const sections = ['stage', 'showcase', 'studio', 'features', 'benchmarks'] as const;
const themes = { obsidian: Moon, 'dark-glass': Contrast, light: Sun };

export function Navbar({ atmosphere, onAtmosphereChange, locale, onLocaleChange, isSoundLive, onToggleSound, t }: NavbarProps) {
  const menu = useRef<HTMLDialogElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const ThemeIcon = themes[atmosphere];

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 48);
    const wide = window.matchMedia('(min-width: 960px)');
    const close = () => menu.current?.close();
    update();
    window.addEventListener('scroll', update, { passive: true });
    wide.addEventListener('change', close);
    return () => {
      window.removeEventListener('scroll', update);
      wide.removeEventListener('change', close);
    };
  }, []);

  const links = sections.map(id => (
    <a key={id} className="nav-link" href={`#${id}`} onClick={() => menu.current?.close()}>{t.nav[id]}</a>
  ));

  return (
    <header className={`masthead ${scrolled ? 'is-scrolled' : ''}`}>
      <nav className="wrap flex items-center justify-between">
        <a className="brand" href="#top"><ZefluxLogo size={34} />Zeflux</a>
        <div className="nav-links">{links}</div>
        <div className="flex items-center">
          {(scrolled || isSoundLive) && (
            <button className="icon-button" aria-pressed={isSoundLive} aria-label={isSoundLive ? t.stop : t.play} onClick={onToggleSound}>
              {isSoundLive ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
          )}
          <button className="language icon-button" onClick={() => onLocaleChange(locale === 'en' ? 'vi' : 'en')}
            aria-label={locale === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English'}>
            {locale.toUpperCase()} <ChevronDown size={13} />
          </button>
          <label className="icon-button select-icon" title={t.nav.atmosphereLabel}>
            <ThemeIcon size={19} />
            <select value={atmosphere} aria-label={t.nav.atmosphereLabel} onChange={e => onAtmosphereChange(e.target.value as AtmosphereId)}>
              {Object.entries(t.atmospheres).map(([id, name]) => <option value={id} key={id}>{name}</option>)}
            </select>
          </label>
          <a className="download-link" href="#download">{t.nav.download}<ArrowDown size={17} /></a>
          <button className="menu-toggle icon-button" aria-label={t.nav.menuOpen} aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
            <Menu size={24} />
          </button>
        </div>
      </nav>
      <dialog className="site-menu" ref={menu} aria-label={t.nav.menuOpen}>
        <div className="wrap">
          <div className="flex items-center justify-between">
            <a className="brand" href="#top" onClick={() => menu.current?.close()}><ZefluxLogo size={32} />Zeflux</a>
            <button className="icon-button" aria-label={t.nav.menuClose} onClick={() => menu.current?.close()}><X /></button>
          </div>
          <div className="mt-12 flex flex-col">{links}
            <a className="nav-link flex items-center justify-between" href="#download" onClick={() => menu.current?.close()}>{t.nav.download}<ArrowDown /></a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
