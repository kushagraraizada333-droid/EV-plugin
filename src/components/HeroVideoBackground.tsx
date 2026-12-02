import { MapPin, Search, X } from 'lucide-react';
import type { FidelityMode, FilterMode, Language } from '../types';
import { T, txt } from '../data/translations';

export interface HeroBannerProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filterMode: FilterMode;
  onFilterChange: (f: FilterMode) => void;
  lang: Language;
  fidelity?: FidelityMode;
}

export function HeroBanner({
  searchQuery,
  onSearchChange,
  filterMode,
  onFilterChange,
  lang,
  fidelity = 'hifi',
}: HeroBannerProps) {
  const isLofi = fidelity === 'lofi';

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-fadeIn">
      {/* Left Side (7/12): Clean Light-Pink Content Card */}
      <div
        className={`lg:col-span-7 rounded-3xl p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-5 ${
          isLofi
            ? 'bg-zinc-50 border-2 border-dashed border-zinc-900'
            : 'bg-gradient-to-br from-[#FFF6F9] via-white to-[#FCE7F3]/60 border border-pink-100/90 lux-pink-shadow'
        }`}
      >
        <div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#26131D] tracking-tight leading-[1.12]">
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

      {/* Right Side (5/12): Razor-Sharp Unblurred Hawa Mahal Showcase Card */}
      {isLofi ? (
        <div className="lg:col-span-5 min-h-[280px] lg:min-h-[320px] rounded-3xl bg-zinc-100 border-2 border-dashed border-zinc-900 flex flex-col items-center justify-center p-6 text-center gap-3">
          <div className="px-4 py-2.5 rounded-2xl border-2 border-dashed border-zinc-900 bg-white text-xs sm:text-sm font-extrabold tracking-wider text-zinc-900">
            {txt(T.s1.heroWireframeLabel, lang)}
          </div>
          <span className="text-xs font-bold text-zinc-700 whitespace-nowrap">
            {txt(T.s1.heroLocationTag, lang)}
          </span>
        </div>
      ) : (
        <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-[320px] rounded-3xl overflow-hidden border border-pink-100 shadow-md bg-[#1A0D14]">
          <img
            src="/hawa.jpg"
            alt="Hawa Mahal, Jaipur"
            className="w-full h-full object-cover object-center"
          />

          {/* Single clean bottom-left badge leaving the monument completely unobstructed */}
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#26131D]/80 border border-white/25 text-xs font-bold text-white whitespace-nowrap">
            <MapPin className="w-3.5 h-3.5 text-[#F9A8D4]" />
            <span>{txt(T.s1.heroLocationTag, lang)}</span>
          </span>
        </div>
      )}
    </section>
  );
}

export { HeroBanner as HeroVideoBackground };
