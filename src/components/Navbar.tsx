import { Fragment } from 'react';
import { Check, ChevronDown, LogOut, SlidersHorizontal, Sparkles, Zap } from 'lucide-react';
import type { Language, ScreenId } from '../types';
import type { ChargingRoleId } from './RoleSelectModal';
import { T, txt } from '../data/translations';

interface NavbarProps {
  screen: ScreenId;
  onSelectScreen: (s: ScreenId) => void;
  selectedRole: ChargingRoleId | null;
  onOpenRoleSelect: () => void;
  lang: Language;
  onSetLang: (l: Language) => void;
  onOpenCustomize: () => void;
  onOpenDemo: () => void;
  onLogout: () => void;
}

const ROLE_EMOJI: Record<ChargingRoleId, string> = {
  personal: '🚗',
  fleet: '🚕',
  highway: '🛣️',
  senior: '✨',
};

export function Navbar({
  screen,
  onSelectScreen,
  selectedRole,
  onOpenRoleSelect,
  lang,
  onSetLang,
  onOpenCustomize,
  onOpenDemo,
  onLogout,
}: NavbarProps) {
  const activeRole: ChargingRoleId = selectedRole ?? 'personal';
  const roleLabel = txt(T.roleModal.cards[activeRole].pill, lang);

  const navItems: { id: ScreenId; label: string }[] = [
    { id: 1, label: txt(T.tabs.t1, lang) },
    { id: 2, label: txt(T.tabs.t2, lang) },
    { id: 3, label: txt(T.tabs.t3, lang) },
    { id: 4, label: txt(T.tabs.t4, lang) },
  ];

  return (
    <header className="print:hidden sticky top-0 z-40 w-full h-20 bg-white/90 backdrop-blur-xl border-b border-pink-100">
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 h-20 flex items-center justify-between gap-2 xl:gap-3">
        {/* Brand Logo -> Screen 1 */}
        <button
          type="button"
          onClick={() => onSelectScreen(1)}
          aria-label="EVPluginJaipur Home"
          className="flex items-center gap-2 text-left shrink-0 cursor-pointer group rounded-2xl transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          <div className="w-9 h-9 xl:w-10 xl:h-10 rounded-2xl bg-[#FCE7F3] border border-pink-100/90 flex items-center justify-center relative group-hover:scale-105 transition-transform duration-200">
            <svg viewBox="0 0 36 36" className="w-6 h-6 xl:w-7 xl:h-7 text-[var(--accent-pink)]" fill="none" aria-hidden="true">
              <path
                d="M6 31 L6 16 Q18 4 30 16 L30 31"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="#FFF6F9"
              />
            </svg>
            <Zap className="w-3 h-3 xl:w-3.5 xl:h-3.5 text-[#BE185D] fill-[var(--accent-pink)] absolute bottom-2" />
          </div>
          <span className="font-display font-bold text-lg xl:text-xl text-[#26131D] hidden sm:inline">
            EVPlugin<span className="text-[var(--accent-pink)]">Jaipur</span>
          </span>
        </button>

        {/* Center: 4 Step Navigation Tabs with Progress Connectors & Checkmarks */}
        <nav
          className="pink-scrollbar flex items-center gap-1 py-1 overflow-x-auto lg:overflow-visible min-w-0"
          aria-label="Primary steps"
        >
          {navItems.map((item, idx) => {
            const active = screen === item.id;
            const completed = item.id < screen;
            return (
              <Fragment key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelectScreen(item.id)}
                  className={`h-9 px-2.5 xl:px-3 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center gap-1 transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                    active
                      ? 'bg-[var(--accent-pink)] text-white shadow-sm shadow-[#EC4899]/25'
                      : completed
                      ? 'bg-emerald-50 text-[#047857] border border-emerald-200/90 hover:bg-emerald-100/80'
                      : 'text-[#6B525E] hover:bg-[#FCE7F3] hover:text-[#BE185D]'
                  }`}
                >
                  {completed && <Check className="w-3.5 h-3.5 text-[#10B981] shrink-0" />}
                  <span>{item.label}</span>
                </button>

                {idx < navItems.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`hidden xl:block w-2 h-0.5 rounded-full shrink-0 transition-colors ${
                      item.id < screen ? 'bg-emerald-300' : 'bg-pink-200/80'
                    }`}
                  />
                )}
              </Fragment>
            );
          })}
        </nav>

        {/* Right: Uniform h-10 Pills (Role ▾ | EN | हिं | Customize | Demo | Logout) */}
        <div className="flex items-center gap-2 xl:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenRoleSelect}
            aria-label={txt(T.roleModal.switchRoleAria, lang)}
            title={txt(T.roleModal.switchRoleAria, lang)}
            className="h-10 inline-flex items-center gap-1.5 px-2.5 xl:px-3.5 rounded-full bg-[#FFF6F9] hover:bg-[#FCE7F3] border border-pink-100/90 text-xs font-bold text-[#26131D] hover:text-[#BE185D] whitespace-nowrap transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <span aria-hidden="true">{ROLE_EMOJI[activeRole]}</span>
            <span className="hidden md:inline">{roleLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#BE185D]" />
          </button>

          <div className="h-10 inline-flex items-center rounded-full border border-pink-100/90 bg-[#FFF6F9] p-1">
            <button
              type="button"
              onClick={() => onSetLang('en')}
              aria-label="English"
              title="English"
              className={`h-8 px-2 xl:px-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                lang === 'en' ? 'bg-[var(--accent-pink)] text-white shadow-xs' : 'text-[#6B525E]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onSetLang('hi')}
              aria-label="हिंदी"
              title="हिंदी"
              className={`h-8 px-2 xl:px-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                lang === 'hi' ? 'bg-[var(--accent-pink)] text-white shadow-xs' : 'text-[#6B525E]'
              }`}
            >
              हिं
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenCustomize}
            className="h-10 inline-flex items-center gap-1.5 px-2.5 xl:px-3.5 rounded-full bg-[#FCE7F3] hover:bg-[#FBCFE8] border border-pink-100/90 text-xs font-bold text-[#BE185D] whitespace-nowrap transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline">{txt(T.nav.customizeBtn, lang)}</span>
          </button>

          <button
            type="button"
            onClick={onOpenDemo}
            aria-label={txt(T.nav.demoBtn, lang)}
            title={txt(T.nav.demoBtn, lang)}
            className="w-10 h-10 inline-flex items-center justify-center rounded-full bg-white hover:bg-[#FFF6F9] border border-pink-100/90 text-[#6B525E] hover:text-[#26131D] transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            aria-label={txt(T.nav.logout, lang)}
            title={txt(T.nav.logout, lang)}
            className="w-10 h-10 inline-flex items-center justify-center rounded-full bg-white hover:bg-[#FCE7F3] border border-pink-100/90 text-[#6B525E] hover:text-[#BE185D] transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
