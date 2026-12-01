import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Loader2,
  PlugZap,
  Sun,
  Wallet,
  Zap,
} from 'lucide-react';
import type {
  ConditionMode,
  DriverType,
  FidelityMode,
  Language,
  Station,
  UpiApp,
  VehicleProfile,
} from '../types';
import { T, txt } from '../data/translations';
import { computeSessionFinancials, formatRupees } from '../utils/chargingMath';

interface PayAndStartProps {
  station: Station;
  slotNumber: number;
  vehicle: VehicleProfile;
  targetPercent: number;
  driverType: DriverType;
  condition: ConditionMode;
  lang: Language;
  fidelity?: FidelityMode;
  onBackDetails: () => void;
  onStartCharging: (params: {
    slotCodeInput: string;
    upiApp: UpiApp;
    passOptedIn: boolean;
  }) => void;
}

export function PayAndStart({
  station,
  slotNumber,
  vehicle,
  targetPercent,
  driverType,
  condition,
  lang,
  fidelity = 'hifi',
  onBackDetails,
  onStartCharging,
}: PayAndStartProps) {
  const [slotCodeInput, setSlotCodeInput] = useState('');
  const [upiApp, setUpiApp] = useState<UpiApp>('gpay');
  const [passOptedIn, setPassOptedIn] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const startTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (startTimerRef.current !== null) {
        window.clearTimeout(startTimerRef.current);
      }
    };
  }, []);

  const estimate = computeSessionFinancials(
    vehicle,
    station.ratePerUnit,
    18,
    targetPercent,
    condition,
    passOptedIn
  );

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSlotCodeInput(e.target.value.replace(/\D/g, '').slice(0, 4));
  };

  const handleStartClick = () => {
    if (isStarting) return;
    setIsStarting(true);
    startTimerRef.current = window.setTimeout(() => {
      onStartCharging({
        slotCodeInput,
        upiApp,
        passOptedIn,
      });
    }, 950);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-8 pb-16 space-y-5">
      <button
        type="button"
        onClick={onBackDetails}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#BE185D] hover:underline cursor-pointer rounded-lg focus-visible:ring-2 focus-visible:ring-pink-400"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{txt(T.s3.backDetails, lang)}</span>
      </button>

      <div className="bg-white/92 backdrop-blur-xl rounded-3xl border border-[#F9D0E2] p-7 sm:p-9 lux-pink-shadow space-y-7">
        {/* 1. Selected Charger Ready */}
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-[#FFF6F9] border border-[#F9D0E2] flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#10B981] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#6B525E]">{txt(station.name, lang)}</p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#26131D] mt-0.5 flex flex-wrap items-center gap-2">
                <PlugZap className="w-5 h-5 text-[var(--accent-pink)] shrink-0" />
                <span>
                  {txt(T.s2.slotWord, lang)} #{slotNumber} • {txt(T.s3.readyTitle, lang)} •{' '}
                  {txt(T.s3.fitsYour, lang)} {vehicle.name}
                </span>
              </h1>
            </div>
          </div>

          <div>
            <label
              htmlFor="optional-slot-code"
              className="block text-sm font-semibold text-[#6B525E] mb-2"
            >
              {txt(T.s3.slotCodePrompt, lang)}
            </label>
            <input
              id="optional-slot-code"
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={slotCodeInput}
              onChange={handleCodeChange}
              placeholder="1101"
              className="w-full sm:w-56 h-12 px-4 rounded-2xl border border-[#F9D0E2] bg-[#FFF6F9] text-lg font-bold tracking-[0.3em] text-[#26131D] focus:outline-none focus:border-[var(--accent-pink)] focus:bg-white"
            />
          </div>
        </div>

        {/* 2. Honest Transparent Price */}
        <div className="space-y-4">
          {!station.hasShed && (
            <div
              className={`p-3.5 rounded-2xl flex items-center gap-2.5 text-xs sm:text-sm font-bold ${
                fidelity === 'lofi'
                  ? 'bg-zinc-100 border-2 border-dashed border-zinc-900 text-zinc-900'
                  : 'bg-amber-50 border border-amber-300 text-amber-800'
              }`}
            >
              <span className="inline-flex items-center gap-1 shrink-0">
                <AlertTriangle
                  className={`w-4 h-4 ${
                    fidelity === 'lofi' ? 'text-zinc-900' : 'text-amber-600 animate-pulse'
                  }`}
                />
                <Sun
                  className={`w-4 h-4 ${
                    fidelity === 'lofi' ? 'text-zinc-900' : 'text-amber-600 animate-pulse'
                  }`}
                />
              </span>
              <span>
                {fidelity === 'lofi'
                  ? `${txt(T.noShed.lofiLabel, lang)} — ${txt(T.noShed.statement, lang)}`
                  : `⚠️ ${txt(T.noShed.statement, lang)}`}
              </span>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-[#FCE7F3]/75 border border-[#F9D0E2] flex flex-wrap items-center justify-between gap-3 text-sm sm:text-base font-bold text-[#26131D]">
            <span>
              ₹{station.ratePerUnit} / {txt(T.s1.unitText, lang)}
            </span>
            <span className="text-[#BE185D]">
              Est. ₹{formatRupees(estimate.totalInr)} ({txt(T.s3.toTarget, lang)} {targetPercent}%)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#047857]">
              <Wallet className="w-4 h-4" />
              {txt(T.s3.noWallet, lang)}
            </span>
          </div>

          {driverType === 'fleet' ? (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3.5 text-[#065F46]">
              <Briefcase className="w-6 h-6 shrink-0 text-[#10B981]" />
              <p className="font-bold text-base">{txt(T.s3.fleetBox, lang)}</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'gpay' as UpiApp, label: 'Google Pay' },
                  { id: 'phonepe' as UpiApp, label: 'PhonePe' },
                  { id: 'paytm' as UpiApp, label: 'Paytm' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setUpiApp(opt.id)}
                    className={`h-13 px-3 rounded-2xl border-2 font-bold text-sm sm:text-base transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                      upiApp === opt.id
                        ? 'border-[var(--accent-pink)] bg-[#FCE7F3] text-[#BE185D]'
                        : 'border-[#F9D0E2] bg-white text-[#6B525E] hover:bg-[#FFF6F9]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="text-sm font-medium text-[#6B525E]">{txt(T.s3.upiHelp, lang)}</p>
            </div>
          )}
        </div>

        {/* 3. Optional Unchecked Monthly Pass */}
        <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFF6F9] border border-[#F9D0E2] cursor-pointer">
          <input
            type="checkbox"
            checked={passOptedIn}
            onChange={(e) => setPassOptedIn(e.target.checked)}
            className="w-5 h-5 mt-0.5 accent-[var(--accent-pink)] cursor-pointer shrink-0"
          />
          <div>
            <span className="text-sm font-semibold text-[#26131D] block">
              {txt(T.s3.monthlyPass, lang)}
            </span>
            {passOptedIn && (
              <span className="text-xs font-bold text-[#10B981] mt-1 block">
                {txt(T.s3.monthlyPassNote, lang)}
              </span>
            )}
          </div>
        </label>

        {/* ONE Big Light Pink CTA (56px) */}
        <button
          type="button"
          disabled={isStarting}
          onClick={handleStartClick}
          className="w-full h-14 rounded-2xl bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] disabled:opacity-80 text-white text-lg font-bold shadow-lg shadow-[#EC4899]/25 flex items-center justify-center gap-2 transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          {isStarting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{txt(T.s3.starting, lang)}</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>{txt(T.s3.cta, lang)}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
