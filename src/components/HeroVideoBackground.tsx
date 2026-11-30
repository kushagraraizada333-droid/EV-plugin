import { useEffect, useRef } from 'react';
import { Pause, Play, Upload } from 'lucide-react';
import type { Language } from '../types';
import { T, txt } from '../data/translations';

interface HeroVideoBackgroundProps {
  customVideoUrl: string | null;
  videoPlaying: boolean;
  onTogglePlay: () => void;
  onSelectVideoFile: (file: File) => void;
  lang: Language;
}

export function HeroVideoBackground({
  customVideoUrl,
  videoPlaying,
  onTogglePlay,
  onSelectVideoFile,
  lang,
}: HeroVideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (videoPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [videoPlaying, customVideoUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onSelectVideoFile(file);
    e.target.value = '';
  };

  return (
    <>
      <div
        className={`pointer-events-none absolute inset-0 z-0 ${
          videoPlaying ? '' : 'hero-paused'
        }`}
        aria-hidden="true"
      >
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          src={customVideoUrl || '/jaipur-hero.mp4'}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLVideoElement).style.display = 'none';
          }}
        />

        {/* Built-in Live Animated Light-Pink Golden-Hour Jaipur Skyline Fallback */}
        <svg
          viewBox="0 0 1600 960"
          className="absolute inset-0 w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="jaipurSkyWash" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF5F8" />
              <stop offset="48%" stopColor="#FCE7F3" />
              <stop offset="100%" stopColor="#FFF9FB" />
            </linearGradient>
            <radialGradient id="sunsetOrb" cx="76%" cy="22%" r="36%">
              <stop offset="0%" stopColor="#EC4899" stopOpacity="0.26" />
              <stop offset="55%" stopColor="#F9A8D4" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#FFF5F8" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="1600" height="960" fill="url(#jaipurSkyWash)" />
          <rect width="1600" height="960" fill="url(#sunsetOrb)" />

          <g className="animate-cloud-drift" opacity="0.58">
            <ellipse cx="320" cy="145" rx="190" ry="38" fill="#FFFFFF" />
            <ellipse cx="440" cy="135" rx="130" ry="30" fill="#FCE7F3" />
            <ellipse cx="1180" cy="180" rx="220" ry="42" fill="#FFFFFF" />
            <ellipse cx="1310" cy="168" rx="140" ry="28" fill="#FBCFE8" />
          </g>

          <path
            d="M0 960 L0 610 Q210 530 430 595 Q640 500 880 565 Q1180 480 1600 545 L1600 960 Z"
            fill="#EC4899"
            fillOpacity="0.06"
          />

          <path
            d="M1120 560 L1180 465 L1250 478 L1315 435 L1395 470 L1460 560 Z"
            fill="#EC4899"
            fillOpacity="0.12"
          />

          <g transform="translate(650, 295)" opacity="0.22">
            <rect x="40" y="135" width="240" height="145" rx="6" fill="#EC4899" />
            <rect x="75" y="88" width="170" height="47" rx="4" fill="#EC4899" />
            <rect x="112" y="45" width="96" height="43" rx="4" fill="#EC4899" />
            <path d="M138 45 Q160 12 182 45 Z" fill="#DB2777" />
          </g>

          <g transform="translate(210, 395)" opacity="0.16">
            <path d="M0 190 L0 52 Q52 0 104 52 L104 190 Z" fill="#EC4899" />
            <path d="M116 190 L116 52 Q168 0 220 52 L220 190 Z" fill="#EC4899" />
          </g>

          <path
            d="M-60 720 Q420 650 860 705 T1660 680"
            stroke="#EC4899"
            strokeOpacity="0.3"
            strokeWidth="3.5"
            fill="none"
            className="animate-trail-flow"
          />
          <path
            d="M-60 790 Q520 845 990 770 T1660 805"
            stroke="#DB2777"
            strokeOpacity="0.22"
            strokeWidth="2.5"
            fill="none"
            className="animate-trail-flow"
          />
        </svg>

        <div className="absolute inset-0 bg-gradient-to-b from-[#FFF5F8]/80 via-[#FCE7F3]/62 to-[#FFF6F9]/95" />
      </div>

      {/* Discreet Frosted Video Controls */}
      <div className="print:hidden fixed bottom-5 left-5 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={videoPlaying ? txt(T.s1.pause, lang) : txt(T.s1.play, lang)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 hover:bg-white backdrop-blur-md border border-[#F9D0E2] text-xs font-bold text-[#6B525E] shadow-sm cursor-pointer transition focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          {videoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{videoPlaying ? txt(T.s1.pause, lang) : txt(T.s1.play, lang)}</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 hover:bg-white backdrop-blur-md border border-[#F9D0E2] text-xs font-bold text-[#BE185D] shadow-sm cursor-pointer transition focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{txt(T.s1.uploadVideo, lang)}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/webm"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </>
  );
}
