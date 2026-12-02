import { useEffect, useRef, useState } from 'react';
import { Camera, MapPin, Pause, Play, Search, X } from 'lucide-react';
import type { FidelityMode, FilterMode, Language } from '../types';
import { T, txt } from '../data/translations';

export interface HeroBannerProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filterMode: FilterMode;
  onFilterChange: (f: FilterMode) => void;
  customMediaUrl: string | null;
  customMediaKind: 'image' | 'video' | null;
  onSelectMediaFile: (file: File) => void;
  lang: Language;
  fidelity?: FidelityMode;
}

export function HeroBanner({
  searchQuery,
  onSearchChange,
  filterMode,
  onFilterChange,
  customMediaUrl,
  customMediaKind,
  onSelectMediaFile,
  lang,
  fidelity = 'hifi',
}: HeroBannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [mediaFailed, setMediaFailed] = useState(false);

  const isLofi = fidelity === 'lofi';
  const showCustomVideo = Boolean(customMediaUrl && customMediaKind === 'video' && !mediaFailed);

  useEffect(() => {
    setMediaFailed(false);
    setVideoPlaying(true);
  }, [customMediaUrl]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !showCustomVideo || isLofi) return;
    if (videoPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [videoPlaying, showCustomVideo, isLofi]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onSelectMediaFile(file);
    e.target.value = '';
  };

  return (
    <>
      {/* Full-viewport Home Screen Background (Hi-Fi mode) */}
      {!isLofi && (
        <div
          className="print:hidden fixed inset-0 w-screen h-screen min-h-screen z-0 pointer-events-none overflow-hidden bg-[#1A0D14]"
          aria-hidden="true"
        >
          {showCustomVideo && customMediaUrl ? (
            <video
              ref={videoRef}
              autoPlay
              loop
              muted
              playsInline
              poster="/hawa.jpg"
              src={customMediaUrl}
              onError={() => setMediaFailed(true)}
              className="w-full h-full object-cover object-[center_45%]"
            />
          ) : (
            <img
              src={
                customMediaUrl && customMediaKind === 'image' && !mediaFailed
                  ? customMediaUrl
                  : '/hawa.jpg'
              }
              alt=""
              onError={() => setMediaFailed(true)}
              className="w-full h-full object-cover object-[center_45%]"
            />
          )}

          {/* Subtle Light-Pink readability veil so sky & Hawa Mahal stay sharp across the home screen */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#26131D]/10 via-[#FFF6F9]/15 to-[#FFF6F9]/55" />
        </div>
      )}

      <section className="relative z-10 animate-fadeIn grid grid-cols-1 lg:grid-cols-[44fr_56fr] gap-6 items-stretch">
        {/* Left Column (44%): Frosted Light-Pink Surface with Headline, Subtitle, Search & Filters */}
        <div
          className={`rounded-3xl p-6 sm:p-7 lg:p-8 flex flex-col justify-center space-y-5 ${
            isLofi
              ? 'bg-zinc-50 border-2 border-dashed border-zinc-900'
              : 'bg-white/88 backdrop-blur-xl border border-pink-100/90 lux-pink-shadow'
          }`}
        >
          <div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#26131D] tracking-tight leading-[1.12]">
              {txt(T.s1.heroTitle, lang)}
            </h1>
            <p className="text-base sm:text-[17px] text-[#6B525E] font-medium mt-2.5">
              {txt(T.s1.heroSub, lang)}
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-full flex items-center bg-white rounded-full border border-pink-100/90 px-4 sm:px-5 h-13 shadow-xs focus-within:border-[var(--accent-pink)] transition-colors duration-200">
              <Search className="w-5 h-5 text-[var(--accent-pink)] mr-3 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={txt(T.s1.searchPlaceholder, lang)}
                aria-label={txt(T.s1.searchPlaceholder, lang)}
                className="w-full bg-transparent text-sm sm:text-base font-medium text-[#26131D] placeholder:text-[#6B525E]/70 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label={txt(T.s1.clearSearch, lang)}
                  className="p-1.5 rounded-full hover:bg-[#FCE7F3] text-[#6B525E] cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'freeNow', 'highway'] as FilterMode[]).map((f) => {
                const active = filterMode === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => onFilterChange(f)}
                    className={`px-4 sm:px-5 h-10 rounded-full text-sm font-bold whitespace-nowrap transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                      active
                        ? 'bg-[var(--accent-pink)] text-white shadow-sm shadow-[#EC4899]/25'
                        : 'bg-white text-[#6B525E] border border-pink-100/90 hover:bg-[#FCE7F3] hover:text-[#BE185D]'
                    }`}
                  >
                    {txt(T.s1.filters[f], lang)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (56%): Open Window Revealing the Home Screen Hawa Mahal Background */}
        {isLofi ? (
          <div className="min-h-[260px] rounded-3xl bg-zinc-100 border-2 border-dashed border-zinc-900 flex flex-col items-center justify-center p-6 text-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl border-2 border-dashed border-zinc-900 bg-white text-xs sm:text-sm font-extrabold tracking-wider text-zinc-900">
              {txt(T.s1.heroWireframeLabel, lang)}
            </div>
            <span className="text-xs font-bold text-zinc-700 whitespace-nowrap">
              {txt(T.s1.heroLocationTag, lang)}
            </span>
          </div>
        ) : (
          <div className="relative min-h-[220px] sm:min-h-[260px] rounded-3xl overflow-hidden border border-white/35 bg-transparent">
            {/* Subtle bottom strip for badge legibility while keeping the background unobstructed */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 via-transparent to-transparent"
              aria-hidden="true"
            />

            {/* Subtle bottom-left badge */}
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm border border-white/25 text-xs font-bold text-white whitespace-nowrap">
              <MapPin className="w-3.5 h-3.5 text-[#F9A8D4]" />
              <span>{txt(T.s1.heroLocationTag, lang)}</span>
            </span>

            {/* Discreet top-right swap icon (plus Play/Pause only when .mp4 clip is loaded) */}
            <div className="print:hidden absolute top-3 right-3 flex items-center gap-1.5">
              {showCustomVideo && (
                <button
                  type="button"
                  onClick={() => setVideoPlaying((p) => !p)}
                  aria-label={videoPlaying ? txt(T.s1.pause, lang) : txt(T.s1.play, lang)}
                  className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 border border-white/25 text-white flex items-center justify-center transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
                >
                  {videoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label={txt(T.s1.swapMediaTooltip, lang)}
                title={txt(T.s1.swapMediaTooltip, lang)}
                className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 border border-white/25 text-white flex items-center justify-center transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/mp4,video/webm"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        )}
      </section>
    </>
  );
}

export { HeroBanner as HeroVideoBackground };
