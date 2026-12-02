import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Coffee,
  Droplets,
  HelpCircle,
  MapPin,
  MessageSquarePlus,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  SunMedium,
  Umbrella,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import type {
  ConditionMode,
  FidelityMode,
  Language,
  SlotReportReason,
  Station,
  StationPhotoItem,
  VehicleProfile,
} from '../types';
import { T, txt } from '../data/translations';
import {
  computeSessionFinancials,
  formatRupees,
  getFreeSlotsCount,
} from '../utils/chargingMath';
import { StationPhoto } from './StationPhoto';
import { PhotoLightbox } from './PhotoLightbox';

interface StationDetailProps {
  station: Station;
  alternativeStation: Station;
  vehicle: VehicleProfile;
  targetPercent: number;
  onChangeTargetPercent: (val: number) => void;
  selectedSlotId: string;
  onSelectSlot: (slotId: string) => void;
  condition: ConditionMode;
  lang: Language;
  fidelity?: FidelityMode;
  customPhotos: Record<string, string>;
  onUploadPhotoFile: (photoId: string, file: File) => void;
  onReportSlot: (slotId: string, reason: SlotReportReason) => void;
  onSwitchStation: (stationId: string) => void;
  onAddReview: (stars: number, comment: string, tags: string[]) => void;
  onBackAll: () => void;
  onHoldAndPay: () => void;
}

export function StationDetail({
  station,
  alternativeStation,
  vehicle,
  targetPercent,
  onChangeTargetPercent,
  selectedSlotId,
  onSelectSlot,
  condition,
  lang,
  fidelity = 'hifi',
  customPhotos,
  onUploadPhotoFile,
  onReportSlot,
  onSwitchStation,
  onAddReview,
  onBackAll,
  onHoldAndPay,
}: StationDetailProps) {
  const [lightboxPhoto, setLightboxPhoto] = useState<StationPhotoItem | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [howWeKnowOpen, setHowWeKnowOpen] = useState(false);
  const [rerouteShown, setRerouteShown] = useState(
    station.isCheckOnArrival || getFreeSlotsCount(station) === 0
  );
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [newStars, setNewStars] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'Clean Washrooms',
    'Nice Jaipur Café',
  ]);

  useEffect(() => {
    setRerouteShown(station.isCheckOnArrival || getFreeSlotsCount(station) === 0);
  }, [station.id, station.isCheckOnArrival, station.slots]);

  // Modal Escape + scroll lock
  useEffect(() => {
    if (!reportModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReportModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [reportModalOpen]);

  const startPct = 18;
  const normalEstimate = computeSessionFinancials(
    vehicle,
    station.ratePerUnit,
    startPct,
    targetPercent,
    'normal',
    false
  );
  const activeEstimate = computeSessionFinancials(
    vehicle,
    station.ratePerUnit,
    startPct,
    targetPercent,
    condition,
    false
  );

  const freeSlotsCount = getFreeSlotsCount(station);
  const altFreeCount = getFreeSlotsCount(alternativeStation);
  const activeSlot =
    station.slots.find((s) => s.id === selectedSlotId && s.status === 'free') ??
    station.slots.find((s) => s.status === 'free') ??
    station.slots[0];

  const hasFreeSlot = freeSlotsCount > 0;

  const handleReportChoice = (reason: SlotReportReason) => {
    onReportSlot(activeSlot.id, reason);
    setReportModalOpen(false);
    setRerouteShown(true);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned =
      newComment.trim() || 'Clean washrooms, cool shade, and fast UPI payment!';
    const validStars = Math.min(5, Math.max(1, newStars));
    onAddReview(validStars, cleaned, selectedTags);
    setNewComment('');
    setReviewFormOpen(false);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="max-w-[1360px] mx-auto px-6 lg:px-8 py-8 space-y-7 animate-fadeIn">
      {/* Top Link & Hub Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackAll}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#BE185D] hover:text-[var(--accent-pink)] mb-2 cursor-pointer rounded-full transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{txt(T.s2.backAll, lang)}</span>
          </button>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#26131D]">
            {txt(station.name, lang)}
          </h1>
          <p className="text-base font-medium text-[#6B525E] mt-1 inline-flex items-center gap-2 tabular-nums">
            <MapPin className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
            {txt(station.area, lang)} • {station.distanceKm} km ({station.etaMins}{' '}
            {txt(T.s1.minsText, lang)}) • ₹{station.ratePerUnit} / {txt(T.s1.unitText, lang)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!station.hasShed && (
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-extrabold whitespace-nowrap ${
                fidelity === 'lofi'
                  ? 'bg-zinc-100 border-2 border-dashed border-zinc-900 text-zinc-900'
                  : condition === 'hot'
                  ? 'bg-amber-100 border-2 border-[#F59E0B] text-amber-900 shadow-[0_0_16px_rgba(245,158,11,0.35)]'
                  : 'bg-amber-50 border border-amber-300 text-amber-800'
              }`}
            >
              <AlertTriangle
                className={`w-4 h-4 shrink-0 ${
                  fidelity === 'lofi' ? 'text-zinc-900' : 'text-amber-600 animate-pulse'
                }`}
              />
              <Sun
                className={`w-4 h-4 shrink-0 ${
                  fidelity === 'lofi' ? 'text-zinc-900' : 'text-amber-600 animate-pulse'
                }`}
              />
              <span>
                {fidelity === 'lofi'
                  ? txt(T.noShed.lofiLabel, lang)
                  : txt(T.noShed.pill, lang)}
              </span>
            </span>
          )}

          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FCE7F3] border border-pink-100/90 text-[#BE185D] text-sm font-extrabold tabular-nums whitespace-nowrap">
            <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
            {station.rating} ({station.reviewCount})
          </span>
        </div>
      </div>

      {/* 3-Photo Station Gallery (Exclusive to Screen 2) */}
      <section className="bg-white/92 backdrop-blur-xl rounded-3xl border border-pink-100/90 p-6 lux-pink-shadow">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-xl font-bold text-[#26131D]">
            {txt(T.s2.galleryHeading, lang)}
          </h2>
          <span className="text-xs font-bold text-[#6B525E] whitespace-nowrap">{txt(T.s2.clickZoom, lang)}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {station.photos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxPhoto(photo)}
              className="group text-left rounded-3xl border border-pink-100/90 overflow-hidden bg-[#FFF6F9] hover:border-[var(--accent-pink)] hover:shadow-[0_18px_40px_rgba(236,72,153,0.12)] hover:-translate-y-0.5 transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              <StationPhoto
                photo={photo}
                customUrl={customPhotos[photo.id]}
                lang={lang}
                showBadge
                showLabelChip
              />
              <div className="p-4">
                <p className="font-bold text-base text-[#26131D]">{txt(photo.label, lang)}</p>
                <p className="text-sm text-[#6B525E] mt-1 line-clamp-1">
                  {txt(photo.caption, lang)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Prominent 1-Line No-Shed / Heat Warning Strip Directly Beneath Title & Photo Gallery */}
      {!station.hasShed && (
        <div
          className={`rounded-2xl px-4 py-3.5 flex flex-wrap sm:flex-nowrap items-center gap-3 transition-all ${
            fidelity === 'lofi'
              ? 'bg-zinc-100 border-2 border-dashed border-zinc-900 text-zinc-900 shadow-none'
              : condition === 'hot'
              ? 'bg-amber-100/85 border-2 border-[#F59E0B] text-amber-950 ring-2 ring-[#F59E0B]/30 shadow-[0_0_24px_rgba(245,158,11,0.32)]'
              : 'bg-amber-50 border border-amber-300 text-amber-800 shadow-xs'
          }`}
        >
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl shrink-0 ${
              fidelity === 'lofi'
                ? 'bg-white border border-dashed border-zinc-800'
                : condition === 'hot'
                ? 'bg-amber-200/85 shadow-[0_0_14px_rgba(245,158,11,0.55)]'
                : 'bg-amber-100'
            }`}
          >
            <AlertTriangle
              className={`w-4 h-4 ${
                fidelity === 'lofi' ? 'text-zinc-900' : 'text-amber-700 animate-pulse'
              }`}
            />
            <Sun
              className={`w-4 h-4 ${
                fidelity === 'lofi' ? 'text-zinc-900' : 'text-amber-700 animate-pulse'
              }`}
            />
          </span>

          <p className="text-sm sm:text-base font-bold leading-snug">
            {fidelity === 'lofi' ? (
              <span>
                {txt(T.noShed.lofiLabel, lang)} — {txt(T.noShed.statement, lang)}
              </span>
            ) : (
              <span>⚠️ {txt(T.noShed.statement, lang)}</span>
            )}
          </p>
        </div>
      )}

      {/* Main 58 / 42 Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Column (58%): Slot Picker + Verified Reviews */}
        <div className="lg:col-span-7 space-y-6">
          {/* Dynamic Reroute Alert Box */}
          {rerouteShown && (
            <div className="p-6 rounded-3xl bg-emerald-50 border-2 border-[#10B981] flex flex-wrap items-center justify-between gap-4 shadow-sm">
              <p className="font-bold text-base sm:text-lg text-[#065F46] tabular-nums">
                {txt(T.s2.skipWaitPrefix, lang)} {txt(alternativeStation.name, lang)} is{' '}
                {alternativeStation.etaMins} {txt(T.s1.minsText, lang)}{' '}
                {txt(T.s2.isAwaySuffix, lang)} {altFreeCount} {txt(T.s2.freeSlotsWord, lang)}
              </p>
              <button
                type="button"
                onClick={() => onSwitchStation(alternativeStation.id)}
                className="px-5 py-3 rounded-full bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-bold cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                {txt(T.s2.switchToPrefix, lang)} {txt(alternativeStation.name, lang)}
              </button>
            </div>
          )}

          {station.arrivalWarning && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-[#F59E0B]/50 flex items-start gap-3 text-amber-950">
              <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
              <p className="text-sm font-semibold">{txt(station.arrivalWarning, lang)}</p>
            </div>
          )}

          {/* Slot Picker */}
          <section className="bg-white/92 backdrop-blur-xl rounded-3xl border border-pink-100/90 p-6 sm:p-8 lux-pink-shadow">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#26131D]">
                  {txt(T.s2.slotPickerTitle, lang)}
                </h2>
                <p className="text-sm text-[#6B525E] mt-0.5 tabular-nums">
                  {freeSlotsCount} / {station.slots.length} {txt(T.s2.freeBaysSub, lang)}
                </p>
              </div>

              {hasFreeSlot && (
                <button
                  type="button"
                  onClick={() => setReportModalOpen(true)}
                  className="px-4 py-2 rounded-full border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-[#EF4444] whitespace-nowrap cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
                >
                  {txt(T.s2.blockedHelpBtn, lang)}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {station.slots.map((slot) => {
                const isSelected = hasFreeSlot && slot.id === activeSlot.id;
                const isFree = slot.status === 'free';
                const isInUse = slot.status === 'inUse';
                const isBlocked = slot.status === 'blocked';

                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={!isFree}
                    onClick={() => onSelectSlot(slot.id)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-pink-400 ${
                      isSelected && isFree
                        ? 'border-[var(--accent-pink)] bg-[#FCE7F3]/75 ring-4 ring-[#EC4899]/15 active:scale-[0.98] cursor-pointer'
                        : isFree
                        ? 'border-emerald-300 bg-emerald-50/75 hover:border-[#10B981] hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer'
                        : isInUse
                        ? 'border-gray-200 bg-gray-100/80 opacity-85 cursor-not-allowed'
                        : 'border-red-200 bg-red-50/80 opacity-90 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-display font-bold text-lg text-[#26131D] tabular-nums">
                        {txt(T.s2.slotWord, lang)} {slot.slotNumber}
                      </span>
                      {isFree ? (
                        <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                      ) : isInUse ? (
                        <Clock className="w-5 h-5 text-gray-500" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-[#EF4444]" />
                      )}
                    </div>

                    <p
                      className={`text-xs font-extrabold tabular-nums ${
                        isFree
                          ? 'text-[#047857]'
                          : isInUse
                          ? 'text-gray-600'
                          : 'text-[#EF4444]'
                      }`}
                    >
                      {isFree
                        ? txt(T.s2.freeClick, lang)
                        : isInUse
                        ? `${txt(T.s2.inUse, lang)} ~${slot.minsLeft ?? 10}m ${txt(
                            T.s2.leftText,
                            lang
                          )}`
                        : isBlocked
                        ? txt(T.s2.blockedCar, lang)
                        : txt(T.s2.broken, lang)}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Verified Jaipur Driver Reviews */}
          <section className="bg-white/92 backdrop-blur-xl rounded-3xl border border-pink-100/90 p-6 sm:p-8 lux-pink-shadow space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-2xl font-bold text-[#26131D]">
                  {txt(T.s2.reviewsTitle, lang)}
                </h2>
                <span className="px-3 py-1 rounded-full bg-[#FCE7F3] text-[#BE185D] text-xs font-extrabold tabular-nums whitespace-nowrap">
                  {station.rating} ★
                </span>
              </div>

              <button
                type="button"
                onClick={() => setReviewFormOpen(!reviewFormOpen)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FCE7F3] hover:bg-[#FBCFE8] text-xs font-bold text-[#BE185D] whitespace-nowrap cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <MessageSquarePlus className="w-4 h-4" />
                {txt(T.s2.writeReview, lang)}
              </button>
            </div>

            {reviewFormOpen && (
              <form
                onSubmit={handleSubmitReview}
                className="p-5 rounded-2xl bg-[#FFF6F9] border border-[#F9D0E2] space-y-3"
              >
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setNewStars(st)}
                      aria-label={`${st} stars`}
                      className="p-1 cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 rounded-lg"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          st <= newStars ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  {['Clean Washrooms', 'Nice Jaipur Café', 'Cool Shade', 'Fast UPI'].map((tg) => (
                    <button
                      key={tg}
                      type="button"
                      onClick={() => toggleTag(tg)}
                      className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                        selectedTags.includes(tg)
                          ? 'bg-[var(--accent-pink)] text-white'
                          : 'bg-white border border-[#F9D0E2] text-[#6B525E]'
                      }`}
                    >
                      {tg}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={2}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder={txt(T.s2.reviewPlaceholder, lang)}
                  className="w-full p-3 rounded-xl border border-[#F9D0E2] bg-white text-sm text-[#26131D] focus:outline-none focus:border-[var(--accent-pink)]"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewFormOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-bold text-[#6B525E] cursor-pointer"
                  >
                    {txt(T.s2.cancel, lang)}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[var(--accent-pink)] text-white text-sm font-bold cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
                  >
                    {txt(T.s2.submitReviewBtn, lang)}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3.5">
              {station.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-[#FFF6F9] border border-pink-100/90 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-base text-[#26131D]">{rev.author}</p>
                      <p className="text-xs font-semibold text-[#6B525E]">
                        {rev.carModel} • {txt(rev.dateLabel, lang)}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-pink-100/90 text-xs font-bold text-[#26131D] tabular-nums whitespace-nowrap">
                      <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      {rev.stars}.0
                    </span>
                  </div>

                  <p className="text-sm text-[#26131D] leading-relaxed">
                    “{txt(rev.comment, lang)}”
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {rev.tags.map((tg) => (
                      <span
                        key={tg}
                        className="px-2.5 py-0.5 rounded-full bg-[#FCE7F3] text-[#BE185D] text-[11px] font-bold whitespace-nowrap"
                      >
                        {tg}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column (42%): Sticky Summary & Amenities */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white/92 backdrop-blur-xl rounded-3xl border border-pink-100/90 p-6 sm:p-8 lux-pink-shadow space-y-5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold tabular-nums whitespace-nowrap ${
                !hasFreeSlot
                  ? 'bg-red-100 text-[#EF4444]'
                  : station.isCheckOnArrival || freeSlotsCount === 1
                  ? 'bg-amber-100 text-[#B45309]'
                  : 'bg-emerald-100 text-[#047857]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              {!hasFreeSlot
                ? txt(T.s2.noFreeSlotsCheck, lang)
                : station.isCheckOnArrival || freeSlotsCount === 1
                ? txt(T.s2.onlyFreeCheck, lang)
                : `${txt(T.s2.verifiedFree, lang)} • ${station.surePercent}% ${txt(
                    T.s2.sureWord,
                    lang
                  )}`}
            </span>

            <button
              type="button"
              onClick={() => setHowWeKnowOpen(!howWeKnowOpen)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#BE185D] hover:underline whitespace-nowrap cursor-pointer transition-all duration-200 active:scale-[0.98]"
            >
              <HelpCircle className="w-4 h-4" />
              {txt(T.s2.howWeKnow, lang)}
            </button>
          </div>

          {howWeKnowOpen && (
            <div className="p-3.5 rounded-2xl bg-[#FFF6F9] border border-pink-100/90 text-sm font-semibold text-[#26131D]">
              {txt(station.howWeKnow, lang)}
            </div>
          )}

          {/* Station Amenities — Exclusive to Screen 2 */}
          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B525E]">
              {txt(T.s2.amenitiesTitle, lang)}
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-xs font-bold">
              <div className="p-3 rounded-2xl bg-[#FFF6F9] border border-pink-100/90 flex items-center gap-2 text-[#26131D]">
                <Umbrella className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
                <span>
                  {station.shade === 'basement'
                    ? txt(T.s2.amenityShade, lang)
                    : station.shade === 'roof'
                    ? txt(T.s2.amenityRoof, lang)
                    : txt(T.s2.amenityOpen, lang)}
                </span>
              </div>

              {station.hasCafe && (
                <div className="p-3 rounded-2xl bg-[#FFF6F9] border border-pink-100/90 flex items-center gap-2 text-[#26131D]">
                  <Coffee className="w-4 h-4 text-[#F59E0B] shrink-0" />
                  <span>{txt(T.s2.amenityCafe, lang)}</span>
                </div>
              )}

              {station.hasWashrooms && (
                <div className="p-3 rounded-2xl bg-[#FFF6F9] border border-pink-100/90 flex items-center gap-2 text-[#26131D]">
                  <Droplets className="w-4 h-4 text-[#10B981] shrink-0" />
                  <span>{txt(T.s2.amenityWashroom, lang)}</span>
                </div>
              )}

              {station.hasAcLounge && (
                <div className="p-3 rounded-2xl bg-[#FFF6F9] border border-pink-100/90 flex items-center gap-2 text-[#26131D]">
                  <Wind className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
                  <span>{txt(T.s2.amenityAc, lang)}</span>
                </div>
              )}
            </div>
          </div>

          <hr className="border-pink-100/90" />

          {/* Personalized Estimate from chargingMath */}
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#FCE7F3]/55 border border-pink-100/90 tabular-nums">
              <p className="text-sm font-bold text-[#BE185D]">
                {vehicle.name} • {startPct}% → {targetPercent}% • ~{activeEstimate.minsNeeded}{' '}
                {txt(T.s1.minsText, lang)} • Est. ₹{formatRupees(activeEstimate.totalInr)}
              </p>
              <p className="text-xs font-semibold text-[#6B525E] mt-1">
                {txt(T.s2.selectedSlotLabel, lang)} #{activeSlot.slotNumber} •{' '}
                {activeEstimate.unitsAdded} {txt(T.s1.unitText, lang)} (+
                {activeEstimate.rangeAddedKm} km)
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[#6B525E] mb-1.5">
                <span>{txt(T.s2.targetBatteryLabel, lang)}</span>
                <span className="text-[#BE185D] tabular-nums">{targetPercent}%</span>
              </div>
              <input
                type="range"
                min={60}
                max={100}
                step={5}
                value={targetPercent}
                onChange={(e) => onChangeTargetPercent(Number(e.target.value))}
                className="w-full accent-[var(--accent-pink)] h-2 cursor-pointer"
                aria-label={txt(T.s2.targetBatteryLabel, lang)}
              />
            </div>

            {condition === 'hot' && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-[#F59E0B]/50 flex items-start gap-2.5 text-sm font-semibold text-amber-950 tabular-nums">
                <SunMedium className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>
                  {txt(T.s2.hotWarningPrefix, lang)}
                  {activeEstimate.minsNeeded} {txt(T.s2.hotWarningMid, lang)}{' '}
                  {normalEstimate.minsNeeded} {txt(T.s2.hotWarningSuffix, lang)}
                </span>
              </div>
            )}
          </div>

          {!hasFreeSlot && (
            <p className="text-xs font-bold text-[#EF4444]">
              {txt(T.s2.noSlotsHoldNudge, lang)}
            </p>
          )}

          {/* ONE Big Light Pink CTA (56px) */}
          <button
            type="button"
            disabled={!hasFreeSlot}
            onClick={onHoldAndPay}
            className="w-full h-14 rounded-full bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white text-lg font-bold shadow-lg shadow-[#EC4899]/25 transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
          >
            {txt(T.s2.cta, lang)}
          </button>
        </aside>
      </div>

      {/* Accessible Lightbox */}
      <PhotoLightbox
        photo={lightboxPhoto}
        customUrl={lightboxPhoto ? customPhotos[lightboxPhoto.id] : undefined}
        lang={lang}
        onClose={() => setLightboxPhoto(null)}
        onUploadFile={onUploadPhotoFile}
      />

      {/* Blocked Bay 2-Button Modal */}
      {reportModalOpen && (
        <div
          className="print:hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26131D]/55 backdrop-blur-xs"
          onClick={() => setReportModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={txt(T.s2.reportTitle, lang)}
        >
          <div
            className="animate-modalPop w-full max-w-md bg-white rounded-3xl p-7 shadow-2xl border border-pink-100/90 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-bold text-[#26131D]">
                {txt(T.s2.reportTitle, lang)}
              </h3>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                aria-label={txt(T.s2.close, lang)}
                className="w-9 h-9 rounded-full bg-[#FFF6F9] flex items-center justify-center cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => handleReportChoice('blocked')}
                className="w-full p-4 rounded-2xl border-2 border-pink-100/90 hover:border-[#EF4444] bg-[#FFF6F9] text-left font-bold text-base text-[#26131D] flex items-center gap-3 cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <Sparkles className="w-5 h-5 text-[#F59E0B]" />
                {txt(T.s2.petrolParked, lang)}
              </button>

              <button
                type="button"
                onClick={() => handleReportChoice('broken')}
                className="w-full p-4 rounded-2xl border-2 border-pink-100/90 hover:border-[#EF4444] bg-[#FFF6F9] text-left font-bold text-base text-[#26131D] flex items-center gap-3 cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
              >
                <Wrench className="w-5 h-5 text-[#EF4444]" />
                {txt(T.s2.chargerBroken, lang)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
