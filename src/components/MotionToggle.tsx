import { Pause, Play } from 'lucide-react';
import type { TranslationSchema } from '../i18n/translations';

export function MotionToggle({ paused, onToggle, t }: { paused: boolean; onToggle: () => void; t: TranslationSchema }) {
  const label = paused ? t.motion.resume : t.motion.pause;
  const Icon = paused ? Play : Pause;
  return (
    <button className="icon-button" aria-label={label} title={label} onClick={onToggle}>
      <Icon size={15} fill="currentColor" />
    </button>
  );
}
