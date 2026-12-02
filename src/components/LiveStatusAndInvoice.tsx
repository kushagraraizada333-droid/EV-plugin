import { useEffect, useState } from 'react';
import {
  Award,
  BatteryCharging,
  CheckCircle2,
  FastForward,
  Fuel,
  Leaf,
  MapPin,
  Printer,
  Route,
  Share2,
  Star,
  StopCircle,
  SunMedium,
  X,
} from 'lucide-react';
import type {
  ActiveCharge,
  BillReceipt,
  ConditionMode,
  Language,
  Station,
  VehicleProfile,
} from '../types';
import { T, txt } from '../data/translations';
import { computeSessionFinancials, formatRupees } from '../utils/chargingMath';

interface LiveStatusAndInvoiceProps {
  activeCharge: ActiveCharge | null;
  lastBill: BillReceipt | null;
  station: Station;
  vehicle: VehicleProfile;
  condition: ConditionMode;
  lang: Language;
  onFastForward: () => void;
  onStopAndPay: () => void;
  onShareWhatsApp: (summaryText: string) => void;
  onSaveFacilityReview: (
    stationId: string,
    stars: number,
    tags: string[],
    comment: string
  ) => void;
  onBackStations: () => void;
  onGoStations: () => void;
}

export function LiveStatusAndInvoice({
  activeCharge,
  lastBill,
  station,
  vehicle,
  condition,
  lang,
  onFastForward,
  onStopAndPay,
  onShareWhatsApp,
  onSaveFacilityReview,
  onBackStations,
  onGoStations,
}: LiveStatusAndInvoiceProps) {
  const [confirmStopOpen, setConfirmStopOpen] = useState(false);

  // Quick rating state
  const [stars, setStars] = useState(5);
  const [slotOk, setSlotOk] = useState(true);
  const [washroomOk, setWashroomOk] = useState(true);
  const [cafeOk, setCafeOk] = useState(true);
  const [comment, setComment] = useState('');
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  // Reset feedback form when switching bills
  useEffect(() => {
    setRatingSubmitted(false);
    setComment('');
    setStars(5);
    setSlotOk(true);
    setWashroomOk(true);
    setCafeOk(true);
  }, [lastBill?.id]);

  // Modal Escape + body scroll lock for Stop & Pay confirmation
  useEffect(() => {
    if (!confirmStopOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmStopOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [confirmStopOpen]);

  if (!activeCharge && !lastBill) {
    return (
      <div className="max-w-[1360px] mx-auto px-6 lg:px-8 py-8">
        <div className="max-w-xl mx-auto bg-white/92 backdrop-blur-xl rounded-3xl border border-pink-100/90 p-9 text-center lux-pink-shadow space-y-5 animate-fadeIn">
          <div className="w-16 h-16 rounded-2xl bg-[#FCE7F3] text-[var(--accent-pink)] flex items-center justify-center mx-auto">
            <BatteryCharging className="w-9 h-9" />
          </div>
          <h2 className="font-display text-3xl font-bold text-[#26131D]">
            {txt(T.s4.emptyTitle, lang)}
          </h2>
          <p className="text-base text-[#6B525E]">{txt(T.s4.emptyDesc, lang)}</p>
          <button
            type="button"
            onClick={onGoStations}
            className="px-7 h-14 rounded-full bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] text-white text-lg font-bold transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            {txt(T.s4.goStations, lang)}
          </button>
        </div>
      </div>
    );
  }

  // STATE B — Detailed Post-Payment Confirmation & Print-Ready Tax Invoice
  if (!activeCharge && lastBill) {
    const pctDelta = Math.max(0, lastBill.endPercent - lastBill.startPercent);

    const handleShareClick = () => {
      const msg = [
        `EVPluginJaipur Tax Receipt (${lastBill.id})`,
        `Station: ${txt(lastBill.stationName, lang)} (Slot #${lastBill.slotNumber})`,
        `Vehicle: ${lastBill.carName} (${lastBill.plateNumber})`,
        `Charged: ${lastBill.startPercent}% -> ${lastBill.endPercent}% (${lastBill.unitsAdded.toFixed(
          2
        )} units | +${lastBill.rangeAddedKm} km)`,
        `Total Paid: ₹${formatRupees(lastBill.totalInr)}`,
      ].join(' | ');
      onShareWhatsApp(msg);
    };

    const handleRatingSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const chosenTags: string[] = [];
      if (slotOk) chosenTags.push('Fast UPI');
      if (washroomOk) chosenTags.push('Clean Washrooms');
      if (cafeOk) chosenTags.push('Nice Jaipur Café');
      const finalComment =
        comment.trim() ||
        `Smooth charging on Slot #${lastBill.slotNumber}. Instant payment & clear invoice!`;
      onSaveFacilityReview(
        lastBill.stationId,
        Math.min(5, Math.max(1, stars)),
        chosenTags,
        finalComment
      );
      setRatingSubmitted(true);
    };

    return (
      <div className="max-w-[1360px] mx-auto px-6 lg:px-8 py-8 space-y-7 animate-fadeIn">
        {/* Top Emerald Success Banner */}
        <section className="print:hidden rounded-3xl bg-gradient-to-r from-[#10B981] to-emerald-600 text-white p-6 sm:p-7 shadow-lg flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {txt(T.s4.paidHeadline, lang)}
              </h1>
              <p className="text-sm sm:text-base text-emerald-50 mt-0.5 font-medium">
                {lastBill.driverType === 'fleet'
                  ? txt(T.s4.paidSubFleet, lang)
                  : `${txt(T.s4.paidSubUpi, lang)} ${txt(lastBill.paymentLabel, lang)}`}
              </p>
            </div>
          </div>

          <span className="px-4 py-2 rounded-full bg-white text-[#047857] text-sm font-extrabold tabular-nums whitespace-nowrap">
            {lastBill.id}
          </span>
        </section>

        {/* 2-Column 58 / 42 Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left 58%: Printable Tax Invoice Card */}
          <div
            id="printable-invoice"
            className="lg:col-span-7 bg-white/92 backdrop-blur-xl rounded-3xl border border-pink-100/90 p-6 sm:p-8 lux-pink-shadow space-y-6"
          >
            {/* Print-Only Header */}
            <div className="hidden print:flex items-center justify-between border-b border-gray-300 pb-4 mb-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-gray-900">
                  EVPluginJaipur — Tax Invoice
                </h1>
                <p className="text-xs text-gray-600">
                  Jaipur Public EV Fast-Charging Receipt • Original Copy
                </p>
              </div>
              <div className="text-right text-xs text-gray-700 tabular-nums">
                <p className="font-bold">{lastBill.id}</p>
                <p>{lastBill.upiRef}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
              <div className="p-3.5 rounded-2xl bg-[#FFF6F9] border border-pink-100/90">
                <span className="text-xs font-bold text-[#6B525E]">{txt(T.s4.receiptNo, lang)}</span>
                <p className="font-bold text-base text-[#26131D] mt-0.5 tabular-nums">{lastBill.id}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FFF6F9] border border-pink-100/90">
                <span className="text-xs font-bold text-[#6B525E]">{txt(T.s4.upiRef, lang)}</span>
                <p className="font-bold text-base text-[#26131D] mt-0.5 tabular-nums">{lastBill.upiRef}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FFF6F9] border border-pink-100/90">
                <span className="text-xs font-bold text-[#6B525E]">
                  {txt(T.s4.paymentMode, lang)}
                </span>
                <p className="font-bold text-base text-[#26131D] mt-0.5">
                  {txt(lastBill.paymentLabel, lang)}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FFF6F9] border border-pink-100/90">
                <span className="text-xs font-bold text-[#6B525E]">{txt(T.s4.dateTime, lang)}</span>
                <p className="font-bold text-base text-[#26131D] mt-0.5 tabular-nums">
                  {lastBill.timeWindow} ({lastBill.durationMins} {txt(T.s1.minsText, lang)})
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FFF6F9] border border-pink-100/90">
                <span className="text-xs font-bold text-[#6B525E]">
                  {txt(T.s4.stationSlot, lang)}
                </span>
                <p className="font-bold text-base text-[#26131D] mt-0.5 tabular-nums">
                  {txt(lastBill.stationName, lang)} • {txt(T.s2.slotWord, lang)} #
                  {lastBill.slotNumber}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FFF6F9] border border-pink-100/90">
                <span className="text-xs font-bold text-[#6B525E]">{txt(T.s4.vehicle, lang)}</span>
                <p className="font-bold text-base text-[#26131D] mt-0.5">
                  {lastBill.carName} • {lastBill.plateNumber}
                </p>
              </div>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-[#FCE7F3]/50 border border-pink-100/90 flex items-center justify-between text-sm font-bold text-[#BE185D]">
              <span>{txt(T.s4.batteryCharged, lang)}</span>
              <span className="text-right tabular-nums whitespace-nowrap">
                {lastBill.startPercent}% → {lastBill.endPercent}% (+{pctDelta}%)
              </span>
            </div>

            {/* Itemized Bill & GST Table */}
            <div className="rounded-2xl border border-pink-100/90 overflow-hidden divide-y divide-pink-100/90 text-base">
              <div className="px-5 py-3.5 flex items-center justify-between gap-4">
                <span className="text-[#26131D] tabular-nums">
                  {txt(T.s4.energyDelivered, lang)} ({lastBill.unitsAdded.toFixed(2)}{' '}
                  {txt(T.s1.unitText, lang)} × ₹{lastBill.ratePerUnit.toFixed(2)})
                </span>
                <span className="font-bold text-[#26131D] text-right tabular-nums whitespace-nowrap">
                  ₹{formatRupees(lastBill.energyBaseInr)}
                </span>
              </div>

              {lastBill.passDiscountInr > 0 && (
                <div className="px-5 py-3.5 flex items-center justify-between gap-4 bg-emerald-50/70">
                  <span className="text-[#047857] font-medium">
                    {txt(T.s4.passDiscountRow, lang)}
                  </span>
                  <span className="font-bold text-[#047857] text-right tabular-nums whitespace-nowrap">
                    -₹{formatRupees(lastBill.passDiscountInr)}
                  </span>
                </div>
              )}

              <div className="px-5 py-3.5 flex items-center justify-between gap-4 bg-[#FFF6F9]/70">
                <span className="text-[#6B525E]">{txt(T.s4.platformFee, lang)}</span>
                <span className="font-bold text-[#10B981] text-right tabular-nums whitespace-nowrap">{txt(T.s4.freeZero, lang)}</span>
              </div>

              <div className="px-5 py-3.5 flex items-center justify-between gap-4">
                <span className="text-[#6B525E]">{txt(T.s4.gstRow, lang)}</span>
                <span className="font-bold text-[#26131D] text-right tabular-nums whitespace-nowrap">
                  ₹{formatRupees(lastBill.gstInr)}
                </span>
              </div>

              <div className="px-5 py-4 flex items-center justify-between gap-4 bg-[#FCE7F3] text-[#BE185D]">
                <span className="font-display text-lg font-bold">{txt(T.s4.totalPaid, lang)}</span>
                <span className="font-display text-2xl font-bold text-right tabular-nums whitespace-nowrap">
                  ₹{formatRupees(lastBill.totalInr)}
                </span>
              </div>
            </div>

            <div className="print:hidden flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 min-w-[200px] h-13 rounded-full border-2 border-pink-100/90 bg-white hover:bg-[#FFF6F9] text-[#26131D] font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <Printer className="w-4 h-4 text-[var(--accent-pink)]" />
                {txt(T.s4.printBtn, lang)}
              </button>

              <button
                type="button"
                onClick={handleShareClick}
                className="flex-1 min-w-[200px] h-13 rounded-full border-2 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-[#047857] font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <Share2 className="w-4 h-4" />
                {txt(T.s4.whatsappBtn, lang)}
              </button>
            </div>
          </div>

          {/* Right 42%: Savings & Live Station Feedback (Hidden on Print) */}
          <div className="print:hidden lg:col-span-5 space-y-6">
            <section className="bg-white/92 backdrop-blur-xl rounded-3xl border border-pink-100/90 p-6 lux-pink-shadow space-y-4">
              <h2 className="font-display text-xl font-bold text-[#26131D]">
                {txt(T.s4.savingsTitle, lang)}
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-[#FFF6F9] border border-pink-100/90">
                  <p className="text-xs font-bold text-[#6B525E] flex items-center gap-1.5">
                    <Route className="w-4 h-4 text-[var(--accent-pink)]" />
                    {txt(T.s4.rangeAdded, lang)}
                  </p>
                  <p className="font-display text-2xl font-bold text-[#26131D] mt-1 tabular-nums">
                    +{lastBill.rangeAddedKm} km
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <p className="text-xs font-bold text-[#047857] flex items-center gap-1.5">
                    <Fuel className="w-4 h-4" />
                    {txt(T.s4.petrolSaved, lang)}
                  </p>
                  <p className="font-display text-2xl font-bold text-[#047857] mt-1 tabular-nums">
                    ₹{lastBill.petrolSavedInr.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FFF6F9] border border-pink-100/90">
                  <p className="text-xs font-bold text-[#6B525E] flex items-center gap-1.5">
                    <Leaf className="w-4 h-4 text-[#10B981]" />
                    {txt(T.s4.co2Saved, lang)}
                  </p>
                  <p className="font-display text-2xl font-bold text-[#26131D] mt-1 tabular-nums">
                    {lastBill.co2SavedKg} kg
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FCE7F3] border border-pink-100/90">
                  <p className="text-xs font-bold text-[#BE185D] flex items-center gap-1.5">
                    <Award className="w-4 h-4" />
                    {txt(T.s4.rewards, lang)}
                  </p>
                  <p className="font-display text-2xl font-bold text-[#BE185D] mt-1 tabular-nums">
                    +{lastBill.rewardPoints} pts
                  </p>
                </div>
              </div>
            </section>

            {/* Quick Station Rating Synced to Screen 2 */}
            <section className="bg-white/92 backdrop-blur-xl rounded-3xl border border-pink-100/90 p-6 lux-pink-shadow space-y-4">
              <h2 className="font-display text-xl font-bold text-[#26131D]">
                {txt(T.s4.ratingTitle, lang)}
              </h2>

              {ratingSubmitted ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#047857] font-bold text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{txt(T.s4.ratingSaved, lang)}</span>
                </div>
              ) : (
                <form onSubmit={handleRatingSubmit} className="space-y-4">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setStars(n)}
                        aria-label={`${n} stars`}
                        className="p-1 cursor-pointer rounded-lg focus-visible:ring-2 focus-visible:ring-pink-400"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            n <= stars
                              ? 'fill-[var(--accent-pink)] text-[var(--accent-pink)]'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2 text-sm">
                    {[
                      { label: txt(T.s4.qSlot, lang), val: slotOk, setVal: setSlotOk },
                      {
                        label: txt(T.s4.qWashrooms, lang),
                        val: washroomOk,
                        setVal: setWashroomOk,
                      },
                      { label: txt(T.s4.qCafe, lang), val: cafeOk, setVal: setCafeOk },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#FFF6F9] border border-[#F9D0E2]"
                      >
                        <span className="font-semibold text-[#26131D]">{row.label}</span>
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => row.setVal(true)}
                            className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                              row.val
                                ? 'bg-[#10B981] text-white'
                                : 'bg-white text-[#6B525E] border border-[#F9D0E2]'
                            }`}
                          >
                            {txt(T.s4.yes, lang)}
                          </button>
                          <button
                            type="button"
                            onClick={() => row.setVal(false)}
                            className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                              !row.val
                                ? 'bg-[#EF4444] text-white'
                                : 'bg-white text-[#6B525E] border border-[#F9D0E2]'
                            }`}
                          >
                            {txt(T.s4.no, lang)}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={txt(T.s4.commentHint, lang)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#F9D0E2] bg-[#FFF6F9] text-sm text-[#26131D] focus:outline-none focus:border-[var(--accent-pink)] focus:bg-white"
                  />

                  <button
                    type="submit"
                    className="w-full h-11 rounded-2xl bg-[#FCE7F3] hover:bg-[#FBCFE8] text-[#BE185D] font-bold text-sm cursor-pointer transition focus-visible:ring-2 focus-visible:ring-pink-400"
                  >
                    {txt(T.s4.submitRating, lang)}
                  </button>
                </form>
              )}
            </section>

            {/* ONE Big Light Pink CTA */}
            <button
              type="button"
              onClick={onBackStations}
              className="w-full h-14 rounded-full bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] text-white text-lg font-bold shadow-lg shadow-[#EC4899]/25 cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              {txt(T.s4.backStationsBtn, lang)}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // STATE A — Live Charging Using Exact Same Single-Source Math
  const charge = activeCharge!;
  const pct = charge.currentPercent;
  const elapsedFinancials = computeSessionFinancials(
    vehicle,
    station.ratePerUnit,
    charge.startPercent,
    pct,
    condition,
    charge.passOptedIn
  );
  const remainingFinancials = computeSessionFinancials(
    vehicle,
    station.ratePerUnit,
    pct,
    charge.targetPercent,
    condition,
    charge.passOptedIn
  );

  const isTargetReached = pct >= charge.targetPercent;
  const radius = 82;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="max-w-[1360px] mx-auto px-6 lg:px-8 py-8">
      <div className="max-w-3xl mx-auto bg-white/92 backdrop-blur-xl rounded-3xl border border-pink-100/90 p-7 sm:p-10 lux-pink-shadow space-y-8 animate-fadeIn">
        <div className="text-center space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-100 text-[#047857] text-xs font-extrabold tabular-nums whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            {txt(T.s2.slotWord, lang)} #{charge.slotNumber} • {charge.carName}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#26131D]">
            {isTargetReached ? txt(T.s4.completedWord, lang) : txt(T.s4.chargingLive, lang)}
          </h1>
          <p className="text-base text-[#6B525E] inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[var(--accent-pink)]" />
            {txt(station.name, lang)}
          </p>
        </div>

        {/* Battery Ring + Fast Forward */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-52 h-52 flex items-center justify-center">
            <svg
              className={`w-full h-full -rotate-90 ${
                pct >= 75
                  ? 'drop-shadow-[0_0_12px_rgba(16,185,129,0.28)]'
                  : 'drop-shadow-[0_0_12px_rgba(236,72,153,0.25)]'
              }`}
              viewBox="0 0 190 190"
            >
              <defs>
                <linearGradient id="pinkToEmeraldRing" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#EC4899" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>
              <circle cx="95" cy="95" r={radius} stroke="#FCE7F3" strokeWidth="16" fill="none" />
              <circle
                cx="95"
                cy="95"
                r={radius}
                stroke={pct >= 75 ? '#10B981' : 'url(#pinkToEmeraldRing)'}
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                fill="none"
                className="transition-[stroke-dashoffset,stroke] duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-4xl sm:text-[44px] font-bold text-[#26131D] tabular-nums">
                {pct}%
              </span>
              <span className="text-xs font-bold text-[#6B525E] tabular-nums">
                {txt(T.s4.targetWord, lang)} {charge.targetPercent}%
              </span>
            </div>
          </div>

          {!isTargetReached && (
            <button
              type="button"
              onClick={onFastForward}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-[#BE185D] hover:bg-[#FCE7F3] whitespace-nowrap cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              <FastForward className="w-3.5 h-3.5" />
              {txt(T.s4.fastForward, lang)}
            </button>
          )}
        </div>

        {/* 3 Huge Stat Tiles from chargingMath.ts */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-[#FFF6F9] border border-pink-100/90 text-center">
            <p className="text-xs font-bold text-[#6B525E] uppercase">{txt(T.s4.costSoFar, lang)}</p>
            <p className="font-display text-3xl sm:text-4xl font-bold text-[#BE185D] mt-1 tabular-nums">
              ₹{formatRupees(elapsedFinancials.totalInr)}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#FFF6F9] border border-pink-100/90 text-center">
            <p className="text-xs font-bold text-[#6B525E] uppercase">{txt(T.s4.timeLeft, lang)}</p>
            <p className="font-display text-3xl sm:text-4xl font-bold text-[#26131D] mt-1 tabular-nums">
              {remainingFinancials.minsNeeded}m
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#FFF6F9] border border-pink-100/90 text-center">
            <p className="text-xs font-bold text-[#6B525E] uppercase">
              {txt(T.s4.powerAdded, lang)}
            </p>
            <p className="font-display text-3xl sm:text-4xl font-bold text-[#26131D] mt-1 tabular-nums">
              {elapsedFinancials.unitsAdded.toFixed(2)}
            </p>
          </div>
        </div>

        {condition === 'hot' && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-[#F59E0B]/40 flex items-center gap-2.5 text-sm font-semibold text-amber-950">
            <SunMedium className="w-5 h-5 text-[#F59E0B] shrink-0" />
            <span>{txt(T.s4.hotCalmNote, lang)}</span>
          </div>
        )}

        {/* ONE Big Button */}
        <button
          type="button"
          onClick={() => setConfirmStopOpen(true)}
          className="w-full h-14 rounded-full bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] text-white text-lg font-bold shadow-lg shadow-[#EC4899]/25 flex items-center justify-center gap-2.5 cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          <StopCircle className="w-5 h-5" />
          <span>{txt(T.s4.stopPayBtn, lang)}</span>
        </button>
      </div>

      {/* Confirm Stop Modal */}
      {confirmStopOpen && (
        <div
          className="print:hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26131D]/55 backdrop-blur-xs"
          onClick={() => setConfirmStopOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Stop charging confirmation"
        >
          <div
            className="animate-modalPop w-full max-w-md bg-white rounded-3xl p-7 shadow-2xl border border-pink-100/90 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-2xl font-bold text-[#26131D] tabular-nums">
                {txt(T.s4.confirmTitlePrefix, lang)} {pct}% {txt(T.s4.confirmTitleMid, lang)} ₹
                {formatRupees(elapsedFinancials.totalInr)}
                {txt(T.s4.confirmTitleSuffix, lang)}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmStopOpen(false)}
                aria-label={txt(T.s2.close, lang)}
                className="w-9 h-9 rounded-full bg-[#FFF6F9] flex items-center justify-center cursor-pointer transition-all duration-200 active:scale-[0.98] shrink-0 focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmStopOpen(false);
                  onStopAndPay();
                }}
                className="w-full h-13 rounded-full bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] text-white font-bold text-base transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                {txt(T.s4.confirmYes, lang)}
              </button>

              <button
                type="button"
                onClick={() => setConfirmStopOpen(false)}
                className="w-full h-12 rounded-full border border-pink-100/90 bg-[#FFF6F9] text-[#26131D] font-bold text-base transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                {txt(T.s4.confirmNo, lang)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
