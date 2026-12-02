import { useEffect } from 'react';
import { Check, LogIn, RotateCcw, X } from 'lucide-react';
import type { ConditionMode, FidelityMode, Language } from '../types';
import { T, txt } from '../data/translations';

interface DemoDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  fidelity: FidelityMode;
  onSetFidelity: (f: FidelityMode) => void;
  condition: ConditionMode;
  onSetCondition: (c: ConditionMode) => void;
  onSwitchToLogin: () => void;
  onResetDemo: () => void;
}

export function DemoDrawer({
  open,
  onClose,
  lang,
  fidelity,
  onSetFidelity,
  condition,
  onSetCondition,
  onSwitchToLogin,
  onResetDemo,
}: DemoDrawerProps) {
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
      aria-label={txt(T.demo.title, lang)}
    >
      <div
        className="animate-drawerSlide pink-scrollbar w-full max-w-md bg-white h-full overflow-y-auto p-8 shadow-2xl border-l border-pink-100/90 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-pink-100/90">
            <h2 className="font-display text-2xl font-bold text-[#26131D]">
              {txt(T.demo.title, lang)}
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

          {/* Design View */}
          <div>
            <p className="text-sm font-bold text-[#26131D] mb-2.5">
              {txt(T.demo.designViewLabel, lang)}
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onSetFidelity('hifi')}
                className={`w-full p-4 rounded-2xl border-2 text-left text-base font-bold flex items-center justify-between transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                  fidelity === 'hifi'
                    ? 'border-[var(--accent-pink)] bg-[#FCE7F3]/60 text-[#26131D]'
                    : 'border-pink-100/90 text-[#6B525E]'
                }`}
              >
                <span>{txt(T.demo.hifi, lang)}</span>
                {fidelity === 'hifi' && <Check className="w-5 h-5 text-[var(--accent-pink)]" />}
              </button>
              <button
                type="button"
                onClick={() => onSetFidelity('lofi')}
                className={`w-full p-4 rounded-2xl border-2 text-left text-base font-bold flex items-center justify-between transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                  fidelity === 'lofi'
                    ? 'border-[#26131D] bg-gray-100 text-[#26131D]'
                    : 'border-pink-100/90 text-[#6B525E]'
                }`}
              >
                <span>{txt(T.demo.lofi, lang)}</span>
                {fidelity === 'lofi' && <Check className="w-5 h-5 text-[#26131D]" />}
              </button>
            </div>
          </div>

          {/* Jaipur Weather */}
          <div>
            <p className="text-sm font-bold text-[#26131D] mb-2.5">
              {txt(T.demo.weatherLabel, lang)}
            </p>
            <div className="space-y-2">
              {(['normal', 'hot'] as ConditionMode[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onSetCondition(c)}
                  className={`w-full p-4 rounded-2xl border-2 text-left text-base font-bold flex items-center justify-between transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                    condition === c
                      ? 'border-[var(--accent-pink)] bg-[#FCE7F3]/60 text-[#26131D]'
                      : 'border-pink-100/90 text-[#6B525E]'
                  }`}
                >
                  <span className="tabular-nums">{c === 'normal' ? txt(T.demo.normal, lang) : txt(T.demo.hot, lang)}</span>
                  {condition === c && <Check className="w-5 h-5 text-[var(--accent-pink)]" />}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-pink-100/90 space-y-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchToLogin();
              }}
              className="w-full h-12 rounded-full border border-pink-100/90 bg-[#FFF6F9] hover:bg-[#FCE7F3] text-[#BE185D] font-bold flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              <LogIn className="w-4 h-4" />
              {txt(T.demo.switchLogin, lang)}
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onResetDemo();
              }}
              className="w-full h-12 rounded-full border border-red-200 bg-red-50 text-[#EF4444] font-bold flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              <RotateCcw className="w-4 h-4" />
              {txt(T.demo.reset, lang)}
            </button>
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
