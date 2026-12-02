import { AlertTriangle, MapPin, Star, Sun, Zap } from 'lucide-react';
import type { ConditionMode, FidelityMode, Language, Station } from '../types';
import { T, txt } from '../data/translations';
import { getFreeSlotsCount } from '../utils/chargingMath';
import { getStationProximity, type UserLocationId } from './JaipurMapSVG';

interface StationListProps {
  stations: Station[];
  searchQuery: string;
  onResetFilters: () => void;
  userLocationId: UserLocationId;
  nearestFreeStationId: string | null;
  selectedStationId: string;
  hoveredStationId: string | null;
  onHoverStation: (id: string | null) => void;
  onSelectStationAndOpen: (id: string) => void;
  condition: ConditionMode;
  lang: Language;
  fidelity?: FidelityMode;
}

export function StationList({
  stations,
  searchQuery,
  onResetFilters,
  userLocationId,
  nearestFreeStationId,
  selectedStationId,
  hoveredStationId,
  onHoverStation,
  onSelectStationAndOpen,
  condition,
  lang,
  fidelity = 'hifi',
}: StationListProps) {
  const isLofi = fidelity === 'lofi';
  if (stations.length === 0) {
    return (
      <div className="p-10 rounded-3xl bg-white/92 backdrop-blur-xl border border-pink-100/90 text-center lux-pink-shadow space-y-4">
        <p className="text-lg font-bold text-[#26131D]">
          {txt(T.s1.noMatches, lang)}
          {searchQuery ? ` “${searchQuery}”` : ''}
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="px-6 py-2.5 rounded-full bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] text-white text-sm font-bold cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          {txt(T.s1.showAllBtn, lang)}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {stations.map((st) => {
        const freeCount = getFreeSlotsCount(st);
        const totalCount = st.slots.length;
        const isZeroFree = freeCount === 0;
        const isLowOrWarning = st.isCheckOnArrival || freeCount <= 1;
        const isNearest = st.id === nearestFreeStationId;
        const isActive = st.id === hoveredStationId || st.id === selectedStationId;
        const prox = getStationProximity(st, userLocationId, condition);

        return (
          <div
            key={st.id}
            onMouseEnter={() => onHoverStation(st.id)}
            onMouseLeave={() => onHoverStation(null)}
            className={`relative overflow-hidden rounded-3xl backdrop-blur-xl border p-6 lux-pink-shadow hover:shadow-[0_18px_40px_rgba(236,72,153,0.12)] hover:-translate-y-0.5 transition-all duration-200 flex flex-wrap sm:flex-nowrap items-center justify-between gap-5 ${
              isNearest
                ? 'bg-gradient-to-r from-white via-[#FFF5F8]/85 to-white border-[var(--accent-pink)] ring-2 ring-[#EC4899]/20'
                : isActive
                ? 'bg-white/95 border-[var(--accent-pink)]/75 ring-2 ring-[#EC4899]/20'
                : 'bg-white/92 border-pink-100/90 hover:border-[var(--accent-pink)]'
            }`}
          >
            {/* Active / Synced Left Accent Ring Bar */}
            {!isLofi && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-4 left-0 w-1.5 rounded-r-full bg-[var(--accent-pink)] transition-opacity duration-200 ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}

            <div className="space-y-2 min-w-0">
              {isNearest && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#10B981] to-[#EC4899] text-white text-xs font-extrabold shadow-sm mb-1 tabular-nums whitespace-nowrap">
                  <Zap className="w-3.5 h-3.5 fill-white" />
                  {txt(T.map.nearest, lang)} • {prox.etaMins} {txt(T.s1.minsText, lang)}
                </span>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-2xl font-bold text-[#26131D] leading-tight">
                  {txt(st.name, lang)}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FCE7F3] text-[#BE185D] text-xs font-extrabold tabular-nums whitespace-nowrap">
                  <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  {st.rating}
                </span>
              </div>

              <p className="text-base font-medium text-[#6B525E] inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
                <span className="tabular-nums">
                  {txt(st.area, lang)} • {prox.distanceKm} km ({prox.etaMins}{' '}
                  {txt(T.s1.minsText, lang)})
                </span>
              </p>

              {!st.hasShed && (
                <p
                  className={`text-xs font-semibold flex items-start gap-1.5 ${
                    isLofi
                      ? 'px-2.5 py-1 rounded-2xl border border-dashed border-zinc-800 bg-zinc-100 text-zinc-900'
                      : 'text-amber-800'
                  }`}
                >
                  <span className="inline-flex items-center gap-0.5 shrink-0 mt-0.5">
                    <AlertTriangle
                      className={`w-3.5 h-3.5 ${
                        isLofi ? 'text-zinc-900' : 'text-amber-600 animate-pulse'
                      }`}
                    />
                    <Sun
                      className={`w-3.5 h-3.5 ${
                        isLofi ? 'text-zinc-900' : 'text-amber-600 animate-pulse'
                      }`}
                    />
                  </span>
                  <span>
                    {isLofi
                      ? `${txt(T.noShed.lofiLabel, lang)} — ${txt(T.noShed.statement, lang)}`
                      : txt(T.noShed.statement, lang)}
                  </span>
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span
                  className={`px-3.5 py-1 rounded-full text-xs font-extrabold tabular-nums whitespace-nowrap ${
                    isZeroFree
                      ? 'bg-red-100 text-[#EF4444]'
                      : isLowOrWarning
                      ? 'bg-amber-100 text-[#B45309]'
                      : 'bg-emerald-100 text-[#047857]'
                  }`}
                >
                  {freeCount}/{totalCount} {txt(T.s1.freeText, lang)}
                </span>

                {!st.hasShed && (
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold whitespace-nowrap ${
                      isLofi
                        ? 'bg-zinc-100 border border-dashed border-zinc-900 text-zinc-900'
                        : 'bg-amber-50 border border-amber-300 text-amber-800'
                    }`}
                  >
                    <AlertTriangle
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isLofi ? 'text-zinc-900' : 'text-amber-600 animate-pulse'
                      }`}
                    />
                    <Sun
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isLofi ? 'text-zinc-900' : 'text-amber-600 animate-pulse'
                      }`}
                    />
                    <span>
                      {isLofi ? txt(T.noShed.lofiLabel, lang) : txt(T.noShed.pill, lang)}
                    </span>
                  </span>
                )}

                <span className="px-3.5 py-1 rounded-full bg-[#FFF6F9] border border-pink-100/90 text-xs font-bold text-[#26131D] tabular-nums whitespace-nowrap">
                  ₹{st.ratePerUnit} / {txt(T.s1.unitText, lang)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectStationAndOpen(st.id)}
              className="shrink-0 h-12 px-6 rounded-full bg-[#FCE7F3] hover:bg-[var(--accent-pink)] text-[#BE185D] hover:text-white font-bold text-base inline-flex items-center justify-center whitespace-nowrap transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              {txt(T.s1.selectBtn, lang)}
            </button>
          </div>
        );
      })}
    </div>
  );
}
