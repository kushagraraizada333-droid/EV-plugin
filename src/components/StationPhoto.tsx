import { useEffect, useState } from 'react';
import type { Language, StationPhotoItem } from '../types';
import { txt } from '../data/translations';

interface StationPhotoProps {
  photo: StationPhotoItem;
  customUrl?: string;
  lang: Language;
  className?: string;
  showBadge?: boolean;
  showLabelChip?: boolean;
}

export function StationPhoto({
  photo,
  customUrl,
  lang,
  className = '',
  showBadge = false,
  showLabelChip = false,
}: StationPhotoProps) {
  const effectiveSrc = customUrl || photo.url;
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgLoaded(false);
    setImgFailed(false);
  }, [effectiveSrc]);

  return (
    <div className={`relative aspect-[16/10] w-full overflow-hidden bg-[#FFF5F8] ${className}`}>
      {!imgLoaded && !imgFailed && (
        <div className="absolute inset-0 animate-pink-shimmer" aria-hidden="true" />
      )}

      {!imgFailed ? (
        <img
          src={effectiveSrc}
          alt={txt(photo.caption, lang)}
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setImgFailed(true);
            setImgLoaded(true);
          }}
          className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="w-full h-full transition-transform duration-500 group-hover:scale-105">
          <JaipurFallbackSvg sceneKind={photo.sceneKind} />
        </div>
      )}

      {(showBadge || showLabelChip) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#26131D]/70 via-[#26131D]/20 to-transparent" />
      )}

      {showLabelChip && (
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#26131D] text-xs font-bold whitespace-nowrap shadow-xs border border-pink-100/90">
          {txt(photo.label, lang)}
        </span>
      )}

      {showBadge && photo.badgeText && (
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-[#26131D] text-xs font-bold whitespace-nowrap shadow-xs border border-pink-100/90">
          <span
            className={`w-2 h-2 rounded-full ${
              photo.sceneKind === 'washrooms'
                ? 'bg-[#10B981]'
                : photo.sceneKind === 'cafe'
                ? 'bg-[#F59E0B]'
                : 'bg-[#EC4899]'
            }`}
          />
          {txt(photo.badgeText, lang)}
        </span>
      )}
    </div>
  );
}

function JaipurFallbackSvg({ sceneKind }: { sceneKind: 'bays' | 'cafe' | 'washrooms' }) {
  if (sceneKind === 'cafe') {
    return (
      <svg viewBox="0 0 400 250" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="jpCafeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF6F9" />
            <stop offset="100%" stopColor="#FCE7F3" />
          </linearGradient>
        </defs>
        <rect width="400" height="250" fill="url(#jpCafeGrad)" />
        <path
          d="M90 215 L90 76 Q200 18 310 76 L310 215 Z"
          fill="#EC4899"
          fillOpacity="0.12"
          stroke="#EC4899"
          strokeOpacity="0.35"
          strokeWidth="3"
        />
        <line x1="150" y1="0" x2="150" y2="62" stroke="#6B525E" strokeWidth="2" />
        <path d="M138 62 Q150 48 162 62 Z" fill="#F59E0B" />
        <line x1="250" y1="0" x2="250" y2="68" stroke="#6B525E" strokeWidth="2" />
        <path d="M238 68 Q250 54 262 68 Z" fill="#F59E0B" />
        <rect x="132" y="174" width="136" height="12" rx="4" fill="#26131D" />
        <rect x="192" y="186" width="16" height="50" fill="#26131D" />
        <path d="M162 154 L180 154 L177 174 L165 174 Z" fill="#F59E0B" />
        <path d="M218 154 L236 154 L233 174 L221 174 Z" fill="#F59E0B" />
        <rect x="0" y="228" width="400" height="22" fill="#F9D0E2" />
      </svg>
    );
  }

  if (sceneKind === 'washrooms') {
    return (
      <svg viewBox="0 0 400 250" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <rect width="400" height="250" fill="#FFF9FB" />
        {[48, 96, 144, 192].map((y) => (
          <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#FCE7F3" strokeWidth="1" />
        ))}
        <path
          d="M95 144 L95 70 Q135 40 175 70 L175 144 Z"
          fill="#ECFEFF"
          stroke="#EC4899"
          strokeOpacity="0.45"
          strokeWidth="3"
        />
        <path
          d="M225 144 L225 70 Q265 40 305 70 L305 144 Z"
          fill="#ECFEFF"
          stroke="#EC4899"
          strokeOpacity="0.45"
          strokeWidth="3"
        />
        <rect x="64" y="160" width="272" height="20" rx="6" fill="#F3E8EE" />
        <rect x="64" y="180" width="272" height="58" fill="#FCE7F3" />
        <ellipse cx="135" cy="158" rx="34" ry="8" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="2" />
        <ellipse cx="265" cy="158" rx="34" ry="8" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="2" />
        <circle cx="342" cy="50" r="14" fill="#10B981" />
        <path d="M336 50 L340 54 L348 46" stroke="#FFFFFF" strokeWidth="2.5" fill="none" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 250" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="jpBayGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF5F8" />
          <stop offset="100%" stopColor="#FCE7F3" />
        </linearGradient>
      </defs>
      <rect width="400" height="250" fill="url(#jpBayGrad)" />
      <rect x="0" y="0" width="400" height="34" fill="#EC4899" fillOpacity="0.22" />
      <rect x="34" y="34" width="22" height="180" fill="#F9D0E2" />
      <rect x="344" y="34" width="22" height="180" fill="#F9D0E2" />
      <rect x="0" y="204" width="400" height="46" fill="#26131D" fillOpacity="0.08" />
      <rect x="86" y="84" width="40" height="120" rx="8" fill="#FFFFFF" stroke="#EC4899" strokeWidth="2.5" />
      <rect x="94" y="98" width="24" height="16" rx="3" fill="#10B981" />
      <path d="M126 138 Q150 138 154 164" stroke="#10B981" strokeWidth="4" fill="none" />
      <g transform="translate(150, 122)">
        <path
          d="M16 64 L30 32 Q42 20 74 20 L126 20 Q150 22 164 42 L176 64 Z"
          fill="#FFFFFF"
          stroke="#26131D"
          strokeWidth="2.5"
        />
        <rect x="68" y="54" width="48" height="11" rx="2" fill="#FFF6F9" stroke="#26131D" strokeWidth="1" />
        <text x="92" y="62" textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#26131D">
          RJ-14 EV
        </text>
        <circle cx="46" cy="70" r="14" fill="#26131D" />
        <circle cx="144" cy="70" r="14" fill="#26131D" />
      </g>
    </svg>
  );
}
