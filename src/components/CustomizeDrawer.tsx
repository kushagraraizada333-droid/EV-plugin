import { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import type { Language, PinkShadeId, TextSizeScale, UserPreferences } from '../types';
import { VEHICLE_PROFILES } from '../data/vehicles';
import { T, txt } from '../data/translations';

interface CustomizeDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  prefs: UserPreferences;
  onUpdatePrefs: (next: UserPreferences) => void;
}

const PINK_SHADES: { id: PinkShadeId; hex: string }[] = [
  { id: 'blossom', hex: '#EC4899' },
  { id: 'rose', hex: '#F43F5E' },
  { id: 'lotus', hex: '#DB2777' },
];

export function CustomizeDrawer({
  open,
  onClose,
  lang,
  prefs,
  onUpdatePrefs,
}: CustomizeDrawerProps) {
  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="print:hidden fixed inset-0 z-50 flex justify-end bg-[#26131D]/30 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={txt(T.customize.title, lang)}
    >
      <div
        className="animate-drawerSlide pink-scrollbar w-full max-w-md bg-white h-full overflow-y-auto p-8 shadow-2xl border-l border-pink-100/90 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-pink-100/90">
            <h2 className="font-display text-2xl font-bold text-[#26131D]">
              {txt(T.customize.title, lang)}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={txt(T.s2.close, lang)}
              className="w-9 h-9 rounded-full bg-[#FFF6F9] flex items-center justify-center text-[#26131D] transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Your EV */}
          <div>
            <p className="text-sm font-bold text-[#26131D] mb-2.5">
              {txt(T.customize.carLabel, lang)}
            </p>
            <div className="space-y-2">
              {VEHICLE_PROFILES.map((v) => {
                const active = prefs.vehicleId === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onUpdatePrefs({ ...prefs, vehicleId: v.id })}
                    className={`w-full px-4 py-3 rounded-2xl border-2 text-left text-sm font-bold flex items-center justify-between cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400 ${
                      active
                        ? 'border-[var(--accent-pink)] bg-[#FCE7F3]/60 text-[#26131D]'
                        : 'border-pink-100/90 bg-white text-[#6B525E] hover:bg-[#FFF6F9]'
                    }`}
                  >
                    <span>{v.name}</span>
                    {active && <Check className="w-4 h-4 text-[var(--accent-pink)]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Battery Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="customize-target-slider" className="text-sm font-bold text-[#26131D]">
                {txt(T.customize.targetLabel, lang)}
              </label>
              <span className="px-3 py-1 rounded-full bg-[var(--accent-pink)] text-white text-sm font-bold tabular-nums">
                {prefs.targetPercent}%
              </span>
            </div>
            <input
              id="customize-target-slider"
              type="range"
              min={60}
              max={100}
              step={5}
              value={prefs.targetPercent}
              onChange={(e) =>
                onUpdatePrefs({ ...prefs, targetPercent: Number(e.target.value) })
              }
              className="w-full accent-[var(--accent-pink)] h-2 cursor-pointer"
            />
            <div className="flex justify-between text-xs font-semibold text-[#6B525E] mt-1 tabular-nums">
              <span>60%</span>
              <span>80%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Text Size */}
          <div>
            <p className="text-sm font-bold text-[#26131D] mb-2.5">
              {txt(T.customize.textSizeLabel, lang)}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['normal', 'large', 'xlarge'] as TextSizeScale[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onUpdatePrefs({ ...prefs, textSize: sz })}
                  className={`py-2.5 px-2 rounded-2xl border-2 text-xs font-bold transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                    prefs.textSize === sz
                      ? 'border-[var(--accent-pink)] bg-[#FCE7F3] text-[#BE185D]'
                      : 'border-pink-100/90 text-[#6B525E]'
                  }`}
                >
                  {txt(T.customize.textSizes[sz], lang)}
                </button>
              ))}
            </div>
          </div>

          {/* Light Pink Shade */}
          <div>
            <p className="text-sm font-bold text-[#26131D] mb-2.5">
              {txt(T.customize.shadeLabel, lang)}
            </p>
            <div className="space-y-2">
              {PINK_SHADES.map((sh) => (
                <button
                  key={sh.id}
                  type="button"
                  onClick={() => onUpdatePrefs({ ...prefs, pinkShade: sh.id })}
                  className={`w-full px-4 py-3 rounded-2xl border-2 flex items-center justify-between text-sm font-bold transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                    prefs.pinkShade === sh.id
                      ? 'border-[#26131D] bg-[#FFF6F9] text-[#26131D]'
                      : 'border-pink-100/90 text-[#6B525E]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className="w-5 h-5 rounded-full border border-black/15"
                      style={{ backgroundColor: sh.hex }}
                    />
                    {txt(T.customize.shades[sh.id], lang)}
                  </span>
                  {prefs.pinkShade === sh.id && <Check className="w-4 h-4 text-[#26131D]" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full h-14 rounded-full bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] text-white text-base font-bold transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          {txt(T.customize.done, lang)}
        </button>
      </div>
    </div>
  );
}
