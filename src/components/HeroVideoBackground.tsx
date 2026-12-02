import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Upload } from 'lucide-react';
import type { FidelityMode, Language } from '../types';
import { T, txt } from '../data/translations';

interface HeroVideoBackgroundProps {
  customVideoUrl: string | null;
  videoPlaying: boolean;
  onTogglePlay: () => void;
  onSelectVideoFile: (file: File) => void;
  lang: Language;
  fidelity?: FidelityMode;
}

export function HeroVideoBackground({
  customVideoUrl,
  videoPlaying,
  onTogglePlay,
  onSelectVideoFile,
  lang,
  fidelity = 'hifi',
}: HeroVideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);

  const isLofi = fidelity === 'lofi';

  useEffect(() => {
    setVideoFailed(false);
  }, [customVideoUrl]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !customVideoUrl || videoFailed || isLofi) return;
    if (videoPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [videoPlaying, customVideoUrl, videoFailed, isLofi]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onSelectVideoFile(file);
    e.target.value = '';
  };

  return (
    <>
      {isLofi ? (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[440px] sm:h-[540px] lg:h-[620px] z-0 bg-zinc-100 border-b-2 border-dashed border-zinc-500 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute inset-4 rounded-3xl border-2 border-dashed border-zinc-400">
            <svg
              viewBox="0 0 1200 500"
              className="w-full h-full opacity-35"
              preserveAspectRatio="none"
            >
              <line
                x1="0"
                y1="0"
                x2="1200"
                y2="500"
                stroke="#71717A"
                strokeWidth="1.5"
                strokeDasharray="8 8"
              />
              <line
                x1="1200"
                y1="0"
                x2="0"
                y2="500"
                stroke="#71717A"
                strokeWidth="1.5"
                strokeDasharray="8 8"
              />
            </svg>
          </div>
        </div>
      ) : (
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-[500px] sm:h-[620px] lg:h-[780px] z-0 overflow-hidden ${
            videoPlaying ? '' : 'hero-paused'
          }`}
          aria-hidden="true"
        >
          {customVideoUrl && !videoFailed ? (
            <video
              ref={videoRef}
              autoPlay
              loop
              muted
              playsInline
              poster="/hawa.jpg"
              src={customVideoUrl}
              onError={() => setVideoFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <img
              src="/hawa.jpg"
              alt=""
              className="w-full h-full object-cover object-center animate-[kenburns_22s_ease-in-out_infinite_alternate]"
            />
          )}

          {/* Soft light-pink-to-dusk gradient scrim blending seamlessly into Station List & Map below */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#2A101E]/45 via-[#FCE7F3]/55 to-[#FFF6F9]" />
        </div>
      )}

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
