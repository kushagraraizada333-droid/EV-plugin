import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Briefcase, Car, Smartphone, Zap } from 'lucide-react';
import type { Language, UserSession } from '../types';
import { T, txt } from '../data/translations';

interface LoginScreenProps {
  lang: Language;
  onSetLang: (l: Language) => void;
  onLoginSuccess: (session: UserSession) => void;
}

export function LoginScreen({ lang, onSetLang, onLoginSuccess }: LoginScreenProps) {
  const [phoneDigits, setPhoneDigits] = useState('9829014021');
  const [phoneError, setPhoneError] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpDigits, setOtpDigits] = useState('1234');
  const [otpError, setOtpError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhoneDigits(cleaned);
    if (phoneError) setPhoneError('');
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 4);
    setOtpDigits(cleaned);
    if (otpError) setOtpError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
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
      onLoginSuccess({
        name: 'Aarav Sharma',
        phone: `+91 ${phoneDigits.slice(0, 5)} ${phoneDigits.slice(5)}`,
        plateNumber: 'RJ-14 EV 4021',
        driverType: 'personal',
        vehicleId: 'curvv',
      });
    }, 350);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#FFF5F8] via-[#FCE8F0] to-[#FFF9FB] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Subtle Translucent Hawa Mahal Arch Watermark */}
      <svg
        viewBox="0 0 900 700"
        className="pointer-events-none absolute inset-0 m-auto w-[760px] max-w-[92vw] h-auto text-[#EC4899]/[0.07]"
        fill="none"
        aria-hidden="true"
      >
        <path d="M110 660 L110 290 Q450 20 790 290 L790 660 Z" fill="currentColor" />
        <path
          d="M210 660 L210 340 Q450 130 690 340 L690 660 Z"
          stroke="currentColor"
          strokeWidth="6"
        />
        <rect x="290" y="390" width="90" height="160" rx="45" stroke="currentColor" strokeWidth="5" />
        <rect x="405" y="340" width="90" height="210" rx="45" stroke="currentColor" strokeWidth="5" />
        <rect x="520" y="390" width="90" height="160" rx="45" stroke="currentColor" strokeWidth="5" />
      </svg>

      {/* Top-Right Language Switch Pill */}
      <div className="fixed top-6 right-6 z-20 inline-flex rounded-full bg-white/90 backdrop-blur-md border border-[#F9D0E2] p-1 shadow-xs">
        <button
          type="button"
          onClick={() => onSetLang('en')}
          className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
            lang === 'en' ? 'bg-[var(--accent-pink)] text-white' : 'text-[#6B525E]'
          }`}
        >
          English
        </button>
        <button
          type="button"
          onClick={() => onSetLang('hi')}
          className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
            lang === 'hi' ? 'bg-[var(--accent-pink)] text-white' : 'text-[#6B525E]'
          }`}
        >
          हिंदी
        </button>
      </div>

      {/* Centered Airy White Sign-In Card */}
      <div className="relative z-10 max-w-md w-full p-9 rounded-3xl bg-white/92 backdrop-blur-xl border border-[#F9D0E2] lux-pink-shadow">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[#FCE7F3] border border-[#F9D0E2] flex items-center justify-center mb-3 relative">
            <svg viewBox="0 0 40 40" className="w-9 h-9 text-[var(--accent-pink)]" fill="none" aria-hidden="true">
              <path
                d="M7 35 L7 18 Q20 4 33 18 L33 35"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="#FFF5F8"
              />
            </svg>
            <Zap className="w-4 h-4 text-[#BE185D] fill-[var(--accent-pink)] absolute bottom-2.5" />
          </div>
          <p className="font-display font-bold text-xl text-[#26131D]">
            EVPlugin<span className="text-[var(--accent-pink)]">Jaipur</span>
          </p>
          <h1 className="font-display text-3xl font-bold text-[#26131D] mt-4">
            {txt(T.login.title, lang)}
          </h1>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <div className="flex items-center rounded-2xl border-2 border-[#F9D0E2] bg-[#FFF6F9] focus-within:border-[var(--accent-pink)] focus-within:bg-white transition px-4 h-14">
              <Smartphone className="w-5 h-5 text-[var(--accent-pink)] mr-2.5 shrink-0" />
              <span className="font-bold text-[#26131D] pr-3 border-r border-[#F9D0E2] mr-3">
                +91
              </span>
              <input
                type="tel"
                inputMode="numeric"
                value={phoneDigits}
                onChange={handlePhoneChange}
                disabled={otpStep || isSubmitting}
                aria-label={txt(T.login.mobilePlaceholder, lang)}
                placeholder={txt(T.login.mobilePlaceholder, lang)}
                className="w-full bg-transparent text-lg font-bold text-[#26131D] focus:outline-none"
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
                onChange={handleOtpChange}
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
            className="w-full h-14 rounded-2xl bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] disabled:opacity-75 text-white text-lg font-bold shadow-lg shadow-[#EC4899]/25 flex items-center justify-center gap-2 transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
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

        {/* Two Clean 1-Click Quick-Entry Pills */}
        <div className="grid grid-cols-2 gap-3 mt-7 pt-6 border-t border-[#F9D0E2]">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() =>
              onLoginSuccess({
                name: 'Aarav Sharma',
                phone: '+91 98290 14021',
                plateNumber: 'RJ-14 EV 4021',
                driverType: 'personal',
                vehicleId: 'curvv',
              })
            }
            className="p-3 rounded-2xl bg-[#FFF6F9] hover:bg-[#FCE7F3] border border-[#F9D0E2] text-left transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <div className="flex items-center gap-1.5 font-bold text-sm text-[#BE185D]">
              <Car className="w-4 h-4 shrink-0" />
              <span>{txt(T.login.carOwner, lang)}</span>
            </div>
            <p className="text-[11px] font-semibold text-[#6B525E] mt-1 truncate">
              {txt(T.login.carOwnerSub, lang)}
            </p>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() =>
              onLoginSuccess({
                name: 'Rajesh Kumar',
                phone: '+91 98290 77402',
                plateNumber: 'RJ-14 TA 0402',
                driverType: 'fleet',
                vehicleId: 'cab',
              })
            }
            className="p-3 rounded-2xl bg-[#FFF6F9] hover:bg-[#FCE7F3] border border-[#F9D0E2] text-left transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <div className="flex items-center gap-1.5 font-bold text-sm text-[#26131D]">
              <Briefcase className="w-4 h-4 shrink-0 text-[var(--accent-pink)]" />
              <span>{txt(T.login.fleetDriver, lang)}</span>
            </div>
            <p className="text-[11px] font-semibold text-[#6B525E] mt-1 truncate">
              {txt(T.login.fleetDriverSub, lang)}
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}
