import type { ReactNode } from 'react';
import { Play, Square } from 'lucide-react';
import type { TranslationSchema } from '../i18n/translations';

interface ListenButtonProps {
  live: boolean;
  onToggle: () => void;
  t: TranslationSchema;
  children?: ReactNode;
}

export function ListenButton({ live, onToggle, t, children }: ListenButtonProps) {
  return (
    <button className="listen" onClick={onToggle} aria-pressed={live}>
      <span className="play-disc">{live ? <Square size={15} fill="currentColor" /> : <Play size={19} fill="currentColor" />}</span>
      {live ? t.stop : t.play}
      {children}
    </button>
  );
}
