import { useRef } from 'react';
import { Maximize2, X } from 'lucide-react';
import type { TranslationSchema } from '../i18n/translations';
import { assetUrl } from '../data/zefluxData';

interface PreviewProps {
  src: string;
  alt: string;
  t: TranslationSchema;
}

export function PreviewImage({ src, alt, t }: PreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const url = assetUrl(`assets/${src}`);
  return (
    <>
      <button className="preview" aria-label={`${t.expand}: ${alt}`} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <img key={src} src={url} loading="lazy" decoding="async" alt={alt} />
        <span><Maximize2 size={17} /></span>
      </button>
      <dialog className="enlarged" ref={dialog} aria-label={alt} onClick={() => dialog.current?.close()}>
        <button className="icon-button" aria-label={t.close}><X /></button>
        <img src={url} loading="lazy" alt={alt} />
      </dialog>
    </>
  );
}
