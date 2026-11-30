import { MapPin } from 'lucide-react';
import type { ConditionMode, Language, Station } from '../types';
import { T, txt } from '../data/translations';
import { getFreeSlotsCount } from '../utils/chargingMath';

interface JaipurMapSVGProps {
  stations: Station[];
  selectedStationId: string;
  hoveredStationId: string | null;
  onSelectStation: (id: string) => void;
  onHoverStation: (id: string | null) => void;
  condition: ConditionMode;
  lang: Language;
}

const SHORT_NAMES: Record<string, string> = {
  wtp: 'WTP',
  gt: 'Gaurav Tower',
  'c-scheme': 'C-Scheme',
  vaishali: 'Vaishali',
  'ep-mall': 'EP Mall',
  sitapura: 'Sitapura',
  airport: 'Airport',
  nh48: 'NH-48',
};

export function JaipurMapSVG({
  stations,
  selectedStationId,
  hoveredStationId,
  onSelectStation,
  onHoverStation,
  condition,
  lang,
}: JaipurMapSVGProps) {
  return (
    <div className="bg-white/92 backdrop-blur-xl rounded-3xl border border-[#F9D0E2] p-5 sm:p-6 lux-pink-shadow flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#FCE7F3] text-[var(--accent-pink)] flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#26131D]">
              {txt(T.s1.mapTitle, lang)}
            </h2>
            <p className="text-xs font-semibold text-[#6B525E]">
              {condition === 'hot' ? txt(T.s1.summerMode46, lang) : txt(T.s1.liveGrid32, lang)}
            </p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-[#FCE7F3] text-[#BE185D] text-xs font-bold">
          {stations.length} {txt(T.s1.hubsCount, lang)}
        </span>
      </div>

      {/* Interactive Light-Pink Jaipur Map */}
      <div className="relative w-full aspect-[4/3] min-h-[400px] rounded-2xl border border-[#F9D0E2] overflow-hidden bg-gradient-to-br from-[#FFF5F8] via-[#FCE8F0]/55 to-[#FFF9FB]">
        <svg
          viewBox="0 0 800 600"
          className="w-full h-full select-none"
          aria-label="Interactive Jaipur city EV charging map"
        >
          <rect width="800" height="600" fill="transparent" />

          <path
            d="M520 0 L800 0 L800 205 Q710 155 620 132 Q550 96 520 0 Z"
            fill="#F9D0E2"
            fillOpacity="0.45"
          />

          <path
            d="M15 365 Q180 285 375 262"
            stroke="#FFFFFF"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
          />
          <text x="115" y="346" fontSize="11.5" fontWeight="700" fill="#6B525E">
            Ajmer Road
          </text>

          <path
            d="M320 262 Q430 245 530 198"
            stroke="#FFFFFF"
            strokeWidth="13"
            strokeLinecap="round"
            fill="none"
          />
          <text x="398" y="238" fontSize="12" fontWeight="800" fill="#26131D">
            MI Road
          </text>

          <path d="M472 150 Q458 360 475 565" stroke="#FFFFFF" strokeWidth="12" fill="none" />
          <text x="415" y="485" fontSize="11.5" fontWeight="700" fill="#6B525E">
            Tonk Road
          </text>

          <path d="M520 205 Q565 340 620 515" stroke="#FFFFFF" strokeWidth="13" fill="none" />
          <text x="582" y="316" fontSize="12" fontWeight="800" fill="#26131D">
            JLN Marg
          </text>

          <g transform="translate(675, 68)">
            <rect x="-42" y="-12" width="84" height="24" rx="12" fill="#26131D" />
            <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FCE7F3">
              Amer Fort
            </text>
          </g>

          <g transform="translate(555, 138)">
            <path d="M-13 6 L-13 -4 L-6 -12 L0 -6 L6 -12 L13 -4 L13 6 Z" fill="#EC4899" />
            <rect x="-44" y="10" width="88" height="22" rx="11" fill="#FFFFFF" stroke="#F9D0E2" />
            <text x="0" y="25" textAnchor="middle" fontSize="11" fontWeight="800" fill="#26131D">
              Hawa Mahal
            </text>
          </g>

          <g transform="translate(465, 212)">
            <circle r="6" fill="#F59E0B" />
            <rect x="-40" y="9" width="80" height="20" rx="10" fill="#FFFFFF" stroke="#F9D0E2" />
            <text x="0" y="23" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#6B525E">
              Albert Hall
            </text>
          </g>

          <g transform="translate(672, 412)">
            <path d="M-15 6 L-15 -6 Q0 -16 15 -6 L15 6 Z" fill="#EC4899" fillOpacity="0.85" />
            <rect x="-44" y="9" width="88" height="20" rx="10" fill="#FFFFFF" stroke="#F9D0E2" />
            <text x="0" y="23" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#26131D">
              Patrika Gate
            </text>
          </g>
        </svg>

        {/* Bi-Directionally Synced Pins */}
        {stations.map((st) => {
          const freeCount = getFreeSlotsCount(st);
          const totalCount = st.slots.length;
          const isZeroFree = freeCount === 0;
          const isWarning = st.isCheckOnArrival || freeCount <= 1;
          const isHighlighted = st.id === hoveredStationId || st.id === selectedStationId;

          return (
            <button
              key={st.id}
              type="button"
              onClick={() => onSelectStation(st.id)}
              onMouseEnter={() => onHoverStation(st.id)}
              onMouseLeave={() => onHoverStation(null)}
              style={{
                left: `${st.mapX}%`,
                top: `${st.mapY}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 rounded-full z-10"
              aria-label={`${txt(st.name, lang)} - ${freeCount}/${totalCount} Free`}
            >
              {isHighlighted && (
                <span className="absolute -inset-2.5 rounded-full bg-[#EC4899]/25 animate-ping" />
              )}

              <div
                className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-full font-bold text-[11px] shadow-md border-2 transition-all ${
                  isHighlighted
                    ? 'scale-110 bg-[var(--accent-pink)] text-white border-white ring-4 ring-[#EC4899]/25'
                    : 'bg-white/95 text-[#26131D] border-[#F9D0E2] hover:scale-105'
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    isHighlighted
                      ? 'bg-white'
                      : isZeroFree
                      ? 'bg-[#EF4444]'
                      : isWarning
                      ? 'bg-[#F59E0B]'
                      : 'bg-[#10B981]'
                  }`}
                />
                <span className="whitespace-nowrap">{SHORT_NAMES[st.id] ?? txt(st.name, lang)}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    isHighlighted
                      ? 'bg-white/25 text-white'
                      : isZeroFree
                      ? 'bg-red-100 text-[#EF4444]'
                      : isWarning
                      ? 'bg-amber-100 text-[#B45309]'
                      : 'bg-emerald-100 text-[#047857]'
                  }`}
                >
                  {freeCount}/{totalCount}
                </span>
              </div>
            </button>
          );
        })}

        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-3 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#F9D0E2] text-[11px] font-bold text-[#26131D] shadow-xs">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            {txt(T.s1.legendFree, lang)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
            {txt(T.s1.legendCheck, lang)}
          </span>
        </div>
      </div>
    </div>
  );
}
