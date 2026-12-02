import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Smartphone, X, Zap } from 'lucide-react';
import type { Language, UserSession } from '../types';
import { T, txt } from '../data/translations';

export type ChargingRoleId = 'personal' | 'fleet' | 'highway' | 'senior';

interface RoleSelectModalProps {
  open: boolean;
  canDismiss: boolean;
  selectedRole: ChargingRoleId | null;
  lang: Language;
  onSetLang: (l: Language) => void;
  onSelectRole: (role: ChargingRoleId) => void;
  onOtpSuccess: (session: UserSession) => void;
  onClose: () => void;
}

const ROLE_CARDS: {
  id: ChargingRoleId;
  emoji: string;
}[] = [
  { id: 'personal', emoji: '🚗' },
  { id: 'fleet', emoji: '🚕' },
  { id: 'highway', emoji: '🛣️' },
  { id: 'senior', emoji: '✨' },
];

export function RoleSelectModal({
  open,
  canDismiss,
  selectedRole,
  lang,
  onSetLang,
  onSelectRole,
  onOtpSuccess,
  onClose,
}: RoleSelectModalProps) {
  const [showOtpForm, setShowOtpForm] = useState(false);
  const [phoneDigits, setPhoneDigits] = useState('9829014021');
  const [phoneError, setPhoneError] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpDigits, setOtpDigits] = useState('1234');
  const [otpError, setOtpError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setShowOtpForm(false);
      setOtpStep(false);
      setPhoneError('');
      setOtpError('');
      setIsSubmitting(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && canDismiss) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, canDismiss, onClose]);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  if (!open) return null;

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!otpStep) {
      if (phoneDigits.length !== 10) {
        setPhoneError(txt(T.login.mobileInvalid, lang));
        return;
      }
      setPhoneError('');
      setOtpStep(true);
      return;
    }

    if (otpDigits.length !== 4) {
      setOtpError(txt(T.login.otpInvalid, lang));
      return;
    }

    setOtpError('');
    setIsSubmitting(true);
    submitTimerRef.current = window.setTimeout(() => {
      setIsSubmitting(false);
      onOtpSuccess({
        name: 'Aarav Sharma',
        phone: `+91 ${phoneDigits.slice(0, 5)} ${phoneDigits.slice(5)}`,
        plateNumber: 'RJ-14 EV 4021',
        driverType: 'personal',
        vehicleId: 'curvv',
      });
    }, 350);
  };

  return (
    <div
      className="print:hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26131D]/45 backdrop-blur-sm"
      onClick={() => {
        if (canDismiss) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={txt(T.roleModal.heading, lang)}
    >
      <div
        className="animate-modalPop pink-scrollbar max-w-2xl w-full bg-white rounded-3xl p-6 sm:p-8 border border-pink-100/90 shadow-2xl max-h-[92vh] overflow-y-auto space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar: Small EVPluginJaipur Logo + Language Toggle (and optional Close X) */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FCE7F3] border border-pink-100/90 flex items-center justify-center relative shrink-0">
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
            <span className="font-display font-bold text-lg text-[#26131D]">
              EVPlugin<span className="text-[var(--accent-pink)]">Jaipur</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full border border-pink-100/90 bg-[#FFF6F9] p-0.5">
              <button
                type="button"
                onClick={() => onSetLang('en')}
                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                  lang === 'en' ? 'bg-[var(--accent-pink)] text-white' : 'text-[#6B525E]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onSetLang('hi')}
                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                  lang === 'hi' ? 'bg-[var(--accent-pink)] text-white' : 'text-[#6B525E]'
                }`}
              >
                हिंदी
              </button>
            </div>

            {canDismiss && (
              <button
                type="button"
                onClick={onClose}
                aria-label={txt(T.s2.close, lang)}
                className="w-8 h-8 rounded-full bg-[#FFF6F9] hover:bg-[#FCE7F3] flex items-center justify-center text-[#26131D] transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {!showOtpForm ? (
          <>
            {/* Heading & Helper */}
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#26131D]">
                {txt(T.roleModal.heading, lang)}
              </h2>
              <p className="text-sm sm:text-base font-medium text-[#6B525E] mt-1.5">
                {txt(T.roleModal.helper, lang)}
              </p>
            </div>

            {/* 2x2 Grid of 4 Friendly Clickable Option Cards (1-Click Entry) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {ROLE_CARDS.map((card) => {
                const active = selectedRole === card.id;
                const copy = T.roleModal.cards[card.id];
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => onSelectRole(card.id)}
                    className={`p-5 rounded-2xl border-2 text-left transition-all duration-200 active:scale-[0.98] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(236,72,153,0.1)] cursor-pointer flex flex-col justify-between gap-2 focus-visible:ring-2 focus-visible:ring-pink-400 ${
                      active
                        ? 'border-[var(--accent-pink)] bg-[#FCE7F3]/75 shadow-sm'
                        : 'border-pink-100/90 bg-[#FFF6F9]/80 hover:bg-[#FCE7F3]/60 hover:border-[var(--accent-pink)]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="text-2xl leading-none shrink-0" aria-hidden="true">
                        {card.emoji}
                      </span>
                      <span className="font-display text-lg font-bold text-[#26131D] leading-snug">
                        {txt(copy.title, lang)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-[#6B525E] leading-relaxed">
                      {txt(copy.sub, lang)}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Subtle Bottom Link for Mobile OTP Sign-In */}
            <div className="pt-2 border-t border-[#F9D0E2] text-center">
              <button
                type="button"
                onClick={() => setShowOtpForm(true)}
                className="text-sm font-bold text-[#BE185D] hover:underline cursor-pointer rounded-lg px-2 py-1 focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                {txt(T.roleModal.otpLink, lang)}
              </button>
            </div>
          </>
        ) : (
          /* Inline +91 OTP Sign-In (No Separate Blocking Login Screen) */
          <div className="space-y-5">
            <div>
              <button
                type="button"
                onClick={() => {
                  setShowOtpForm(false);
                  setOtpStep(false);
                  setPhoneError('');
                  setOtpError('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#BE185D] hover:underline cursor-pointer mb-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{txt(T.roleModal.backToRoles, lang)}</span>
              </button>
              <h2 className="font-display text-2xl font-bold text-[#26131D]">
                {txt(T.login.title, lang)}
              </h2>
            </div>

            <form onSubmit={handleOtpSubmit} noValidate className="space-y-4">
              <div>
                <div className="flex items-center rounded-2xl border-2 border-[#F9D0E2] bg-[#FFF6F9] focus-within:border-[var(--accent-pink)] focus-within:bg-white transition px-4 h-13">
                  <Smartphone className="w-5 h-5 text-[var(--accent-pink)] mr-2.5 shrink-0" />
                  <span className="font-bold text-[#26131D] pr-3 border-r border-[#F9D0E2] mr-3">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={phoneDigits}
                    onChange={(e) => {
                      setPhoneDigits(e.target.value.replace(/\D/g, '').slice(0, 10));
                      if (phoneError) setPhoneError('');
                    }}
                    disabled={otpStep || isSubmitting}
                    aria-label={txt(T.login.mobilePlaceholder, lang)}
                    placeholder={txt(T.login.mobilePlaceholder, lang)}
                    className="w-full bg-transparent text-base font-bold text-[#26131D] focus:outline-none"
                  />
                </div>
                {phoneError && (
                  <p className="mt-1.5 text-xs font-bold text-[#EF4444]">{phoneError}</p>
                )}
              </div>

              {otpStep && (
                <div className="p-3.5 rounded-2xl bg-[#FFF6F9] border border-[#F9D0E2]">
                  <div className="flex items-center justify-between text-xs font-bold text-[#6B525E] mb-1.5">
                    <span>{txt(T.login.otpLabel, lang)}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpStep(false);
                        setOtpError('');
                      }}
                      className="text-[var(--accent-pink)] hover:underline cursor-pointer"
                    >
                      {txt(T.login.changePhone, lang)}
                    </button>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={otpDigits}
                    onChange={(e) => {
                      setOtpDigits(e.target.value.replace(/\D/g, '').slice(0, 4));
                      if (otpError) setOtpError('');
                    }}
                    disabled={isSubmitting}
                    aria-label={txt(T.login.otpLabel, lang)}
                    className="w-full h-11 rounded-xl border border-[#F9D0E2] bg-white text-center text-xl font-bold tracking-[0.45em] text-[#26131D] focus:outline-none focus:border-[var(--accent-pink)]"
                  />
                  {otpError && (
                    <p className="mt-1.5 text-xs font-bold text-[#EF4444]">{otpError}</p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-13 rounded-full bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] disabled:opacity-75 text-white text-base font-bold shadow-lg shadow-[#EC4899]/25 flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <span>
                  {isSubmitting
                    ? txt(T.login.verifying, lang)
                    : otpStep
                    ? txt(T.login.verifyEnter, lang)
                    : txt(T.login.continueBtn, lang)}
                </span>
                {otpStep && !isSubmitting && <ArrowRight className="w-5 h-5" />}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
