import { useEffect, useRef } from 'react';
import { Upload, X } from 'lucide-react';
import type { Language, StationPhotoItem } from '../types';
import { T, txt } from '../data/translations';
import { StationPhoto } from './StationPhoto';

interface PhotoLightboxProps {
  photo: StationPhotoItem | null;
  customUrl?: string;
  lang: Language;
  onClose: () => void;
  onUploadFile: (photoId: string, file: File) => void;
}

export function PhotoLightbox({
  photo,
  customUrl,
  lang,
  onClose,
  onUploadFile,
}: PhotoLightboxProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!photo) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [photo, onClose]);

  if (!photo) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onUploadFile(photo.id, file);
    e.target.value = '';
  };

  return (
    <div
      className="print:hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26131D]/70 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={txt(photo.label, lang)}
    >
      <div
        className="animate-modalPop w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-pink-100/90"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <StationPhoto
            photo={photo}
            customUrl={customUrl}
            lang={lang}
            showBadge
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={txt(T.s2.close, lang)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 text-[#26131D] flex items-center justify-center shadow-lg transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-bold text-[#26131D]">
              {txt(photo.label, lang)}
            </h3>
            <p className="text-sm text-[#6B525E] mt-1">{txt(photo.caption, lang)}</p>
          </div>

          <div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] text-sm font-bold text-white cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              <Upload className="w-4 h-4" />
              <span>{txt(T.s2.uploadPhoto, lang)}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
