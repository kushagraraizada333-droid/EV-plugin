import { ChevronDown, LogOut, SlidersHorizontal, Sparkles, Zap } from 'lucide-react';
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
    <header className="print:hidden sticky top-0 z-40 w-full bg-white/85 backdrop-blur-xl border-b border-[#F9D0E2]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-3">
        {/* Brand Logo -> Screen 1 */}
        <button
          type="button"
          onClick={() => onSelectScreen(1)}
          aria-label="EVPluginJaipur Home"
          className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer group rounded-2xl focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#FCE7F3] border border-[#F9D0E2] flex items-center justify-center relative group-hover:scale-105 transition">
            <svg viewBox="0 0 36 36" className="w-7 h-7 text-[var(--accent-pink)]" fill="none" aria-hidden="true">
              <path
                d="M6 31 L6 16 Q18 4 30 16 L30 31"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="#FFF6F9"
              />
            </svg>
            <Zap className="w-3.5 h-3.5 text-[#BE185D] fill-[var(--accent-pink)] absolute bottom-2" />
          </div>
          <span className="font-display font-bold text-xl text-[#26131D] hidden sm:inline">
            EVPlugin<span className="text-[var(--accent-pink)]">Jaipur</span>
          </span>
        </button>

        {/* Center: 4 Step Navigation Tabs */}
        <nav
          className="flex items-center gap-1.5 py-1 overflow-x-auto min-w-0"
          aria-label="Primary steps"
        >
          {navItems.map((item) => {
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectScreen(item.id)}
                className={`px-3.5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                  active
                    ? 'bg-[var(--accent-pink)] text-white shadow-sm shadow-[#EC4899]/25'
                    : 'text-[#6B525E] hover:bg-[#FCE7F3] hover:text-[#BE185D]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Role Pill | Language | Customize | Demo | Logout */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenRoleSelect}
            aria-label={txt(T.roleModal.switchRoleAria, lang)}
            title={txt(T.roleModal.switchRoleAria, lang)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF6F9] hover:bg-[#FCE7F3] border border-[#F9D0E2] text-xs font-bold text-[#26131D] hover:text-[#BE185D] transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <span aria-hidden="true">{ROLE_EMOJI[activeRole]}</span>
            <span className="hidden md:inline">{roleLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#BE185D]" />
          </button>

          <div className="inline-flex rounded-full border border-[#F9D0E2] bg-[#FFF6F9] p-0.5">
            <button
              type="button"
              onClick={() => onSetLang('en')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                lang === 'en' ? 'bg-[var(--accent-pink)] text-white' : 'text-[#6B525E]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onSetLang('hi')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                lang === 'hi' ? 'bg-[var(--accent-pink)] text-white' : 'text-[#6B525E]'
              }`}
            >
              हिंदी
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenCustomize}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FCE7F3] hover:bg-[#FBCFE8] border border-[#F9D0E2] text-xs font-bold text-[#BE185D] transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{txt(T.nav.customizeBtn, lang)}</span>
          </button>

          <button
            type="button"
            onClick={onOpenDemo}
            aria-label={txt(T.nav.demoBtn, lang)}
            title={txt(T.nav.demoBtn, lang)}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white hover:bg-[#FFF6F9] border border-[#F9D0E2] text-[#6B525E] hover:text-[#26131D] transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            aria-label={txt(T.nav.logout, lang)}
            title={txt(T.nav.logout, lang)}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white hover:bg-[#FCE7F3] border border-[#F9D0E2] text-[#6B525E] hover:text-[#BE185D] transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
