import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, MapPin, Navigation, Sun, Zap } from 'lucide-react';
import type { ConditionMode, FidelityMode, Language, LocalizedText, Station } from '../types';
import { T, txt } from '../data/translations';
import { getFreeSlotsCount } from '../utils/chargingMath';

export type UserLocationId = 'wtp' | 'vaishali' | 'c-scheme' | 'jln-marg';
type PinLabelOffset = 'top' | 'bottom' | 'left' | 'right';

export interface UserLocationOption {
  id: UserLocationId;
  label: LocalizedText;
  fullLabel: LocalizedText;
  subtitle: LocalizedText;
  mapX: number;
  mapY: number;
  labelSide: 'left' | 'right' | 'below';
  bowFactor: number;
}

const SVG_W = 900;
const SVG_H = 620;

export const USER_LOCATIONS: UserLocationOption[] = [
  {
    id: 'wtp',
    label: T.map.locations.wtpLabel,
    fullLabel: T.map.locations.wtpFull,
    subtitle: T.map.locations.wtpFull,
    mapX: 71,
    mapY: 40,
    labelSide: 'below',
    bowFactor: -0.22,
  },
  {
    id: 'vaishali',
    label: T.map.locations.vaishaliLabel,
    fullLabel: T.map.locations.vaishaliLabel,
    subtitle: T.map.locations.vaishaliSub,
    mapX: 15,
    mapY: 34,
    labelSide: 'right',
    bowFactor: -0.35,
  },
  {
    id: 'c-scheme',
    label: T.map.locations.cSchemeLabel,
    fullLabel: T.map.locations.cSchemeLabel,
    subtitle: T.map.locations.cSchemeSub,
    mapX: 30,
    mapY: 54,
    labelSide: 'below',
    bowFactor: -0.2,
  },
  {
    id: 'jln-marg',
    label: T.map.locations.jlnMargLabel,
    fullLabel: T.map.locations.jlnMargLabel,
    subtitle: T.map.locations.jlnMargSub,
    mapX: 66,
    mapY: 53,
    labelSide: 'left',
    bowFactor: -0.32,
  },
];

// Even schematic spacing inside 900x620 with >=70px outer margin on all 4 sides
// and clear separation from the bottom-left docked card (x <= 34%, y >= 68%).
const MAP_PIN_COORDS: Record<string, { x: number; y: number }> = {
  vaishali: { x: 18, y: 24 },
  gt: { x: 56, y: 22 },
  wtp: { x: 86, y: 42 },
  'c-scheme': { x: 40, y: 45 },
  nh48: { x: 14, y: 49 },
  'ep-mall': { x: 45, y: 71 },
  sitapura: { x: 58, y: 84 },
  airport: { x: 84, y: 74 },
};

const PIN_LABEL_OFFSETS: Record<string, PinLabelOffset> = {
  vaishali: 'top',
  gt: 'top',
  wtp: 'top',
  'c-scheme': 'top',
  nh48: 'top',
  'ep-mall': 'bottom',
  sitapura: 'left',
  airport: 'bottom',
};

const SHORT_NAMES: Record<string, LocalizedText> = {
  wtp: { en: 'WTP', hi: 'WTP' },
  gt: { en: 'GT Plaza', hi: 'GT प्लाज़ा' },
  'c-scheme': { en: 'C-Scheme', hi: 'सी-स्कीम' },
  vaishali: { en: 'Vaishali', hi: 'वैशाली' },
  'ep-mall': { en: 'EP Mall', hi: 'EP मॉल' },
  sitapura: { en: 'Sitapura', hi: 'सीतापुरा' },
  airport: { en: 'Airport', hi: 'एयरपोर्ट' },
  nh48: { en: 'NH-48', hi: 'NH-48' },
};

const MAP_COPY = {
  you: { en: 'You', hi: 'आप' },
  fullScreen: { en: 'Full Screen', hi: 'फ़ुल स्क्रीन' },
  bookThisStation: { en: 'Book This Station →', hi: 'यह स्टेशन बुक करें →' },
  noShedShort: { en: 'No Shed', hi: 'शेड नहीं' },
} as const;

export function getDisplayPinCoords(station: Station): { x: number; y: number } {
  return MAP_PIN_COORDS[station.id] ?? { x: station.mapX, y: station.mapY };
}

export function getUserLocationOption(id: UserLocationId): UserLocationOption {
  return USER_LOCATIONS.find((l) => l.id === id) ?? USER_LOCATIONS[0];
}

export function getStationProximity(
  station: Station,
  userLocationId: UserLocationId,
  condition: ConditionMode
): { distanceKm: number; etaMins: number } {
  const origin = getUserLocationOption(userLocationId);
  const coords = getDisplayPinCoords(station);
  const dx = coords.x - origin.mapX;
  const dy = (coords.y - origin.mapY) * 0.75;
  const distUnits = Math.hypot(dx, dy);

  // Calibrated so JLN Marg -> World Trade Park = 1.8 km / 5 mins
  const distanceKm = Number(Math.max(0.9, distUnits * 0.078).toFixed(1));
  const heatExtraMin = condition === 'hot' ? 1 : 0;
  const etaMins = Math.max(3, Math.round(distanceKm * 2.5 + 0.5) + heatExtraMin);

  return { distanceKm, etaMins };
}

export function findNearestFreeStation(
  stations: Station[],
  userLocationId: UserLocationId,
  condition: ConditionMode
): Station | null {
  const openStations = stations.filter((s) => getFreeSlotsCount(s) > 0);
  if (openStations.length === 0) return null;

  // If the user is currently at WTP, highlight the nearest OTHER open station
  const otherOpen =
    userLocationId === 'wtp'
      ? openStations.filter((s) => s.id !== 'wtp')
      : openStations;
  const candidates = otherOpen.length > 0 ? otherOpen : openStations;

  let best = candidates[0];
  let bestDist = getStationProximity(best, userLocationId, condition).distanceKm;

  for (let i = 1; i < candidates.length; i += 1) {
    const candidate = candidates[i];
    const dist = getStationProximity(candidate, userLocationId, condition).distanceKm;
    if (dist < bestDist) {
      best = candidate;
      bestDist = dist;
    }
  }
  return best;
}

interface JaipurMapSVGProps {
  stations: Station[];
  userLocationId: UserLocationId;
  onChangeUserLocation: (id: UserLocationId) => void;
  nearestFreeStation: Station | null;
  selectedStationId: string;
  hoveredStationId: string | null;
  onSelectStation: (id: string) => void;
  onHoverStation: (id: string | null) => void;
  onBookNearest: (id: string) => void;
  condition: ConditionMode;
  lang: Language;
  fidelity?: FidelityMode;
}

function computeCurveGeometry(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  bowFactor: number
) {
  const vecX = endX - startX;
  const vecY = endY - startY;
  const ctrlX = (startX + endX) / 2 - vecY * bowFactor;
  const ctrlY = (startY + endY) / 2 + vecX * bowFactor;
  const midPctX = ((0.25 * startX + 0.5 * ctrlX + 0.25 * endX) / SVG_W) * 100;
  const midPctY = ((0.25 * startY + 0.5 * ctrlY + 0.25 * endY) / SVG_H) * 100;
  return {
    pathD: `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`,
    midPctX: Math.min(84, Math.max(16, midPctX)),
    midPctY: Math.min(82, Math.max(16, midPctY)),
  };
}

function getYouPillOffsetClass(side: UserLocationOption['labelSide']): string {
  switch (side) {
    case 'below':
      return 'top-4 left-1/2 -translate-x-1/2';
    case 'right':
      return 'top-1/2 -translate-y-1/2 left-4';
    case 'left':
    default:
      return 'top-1/2 -translate-y-1/2 right-4';
  }
}

function getPinLabelOffsetClass(offset: PinLabelOffset): string {
  switch (offset) {
    case 'bottom':
      return 'top-full mt-1 left-1/2 -translate-x-1/2';
    case 'left':
      return 'right-full mr-1.5 top-1/2 -translate-y-1/2';
    case 'right':
      return 'left-full ml-1.5 top-1/2 -translate-y-1/2';
    case 'top':
    default:
      return 'bottom-full mb-1 left-1/2 -translate-x-1/2';
  }
}

function LocationDropdown({
  userLocationId,
  onChangeUserLocation,
  lang,
  isLofi,
  prefixLabel,
}: {
  userLocationId: UserLocationId;
  onChangeUserLocation: (id: UserLocationId) => void;
  lang: Language;
  isLofi: boolean;
  prefixLabel: string;
}) {
  return (
    <label
      className={`relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold cursor-pointer transition ${
        isLofi
          ? 'bg-white text-zinc-900 border border-dashed border-zinc-900 shadow-none'
          : 'bg-white/92 backdrop-blur-md text-[#26131D] border border-[#F9D0E2] shadow-xs hover:border-[var(--accent-pink)]'
      }`}
    >
      <Navigation
        className={`w-3.5 h-3.5 shrink-0 ${isLofi ? 'text-zinc-900' : 'text-[#2563EB]'}`}
      />
      <span className="text-[11px] font-bold text-[#6B525E] whitespace-nowrap hidden sm:inline">
        {prefixLabel}:
      </span>
      <select
        value={userLocationId}
        onChange={(e) => onChangeUserLocation(e.target.value as UserLocationId)}
        aria-label={prefixLabel}
        className="bg-transparent pr-0.5 font-extrabold text-xs text-[#26131D] focus:outline-none cursor-pointer"
      >
        {USER_LOCATIONS.map((loc) => (
          <option key={loc.id} value={loc.id}>
            {txt(loc.label, lang)}
          </option>
        ))}
      </select>
    </label>
  );
}

interface JaipurSchematicSvgProps {
  primaryRouteD: string | null;
  secondaryRouteD: string | null;
  isLofi: boolean;
  isFullScreenView: boolean;
}

function JaipurSchematicSvg({
  primaryRouteD,
  secondaryRouteD,
  isLofi,
  isFullScreenView,
}: JaipurSchematicSvgProps) {
  const roadColor = isLofi ? '#D4D4D8' : '#F5D0E0';
  const landmarkColor = isLofi ? '#71717A' : '#EC4899';

  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      className="w-full h-full select-none"
      aria-label="Interactive Jaipur city EV charging map"
    >
      <rect width={SVG_W} height={SVG_H} fill="transparent" />

      {/* Subtle North-East Aravalli Hill Wash */}
      <path
        d="M625 0 L900 0 L900 185 Q805 145 735 118 Q665 88 625 0 Z"
        fill={isLofi ? '#E4E4E7' : '#FCE7F3'}
        fillOpacity="0.45"
      />

      {/* Quiet Pastel Jaipur Schematic Roads */}
      <path
        d="M60 390 Q245 310 420 275"
        stroke={roadColor}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={isLofi ? '6 5' : undefined}
        fill="none"
      />
      <text
        x="215"
        y="318"
        fontSize="11"
        fontWeight="600"
        fill="#6B525E"
        opacity="0.55"
      >
        Ajmer Road
      </text>

      <path
        d="M360 278 Q490 250 640 220"
        stroke={roadColor}
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeDasharray={isLofi ? '6 5' : undefined}
        fill="none"
      />
      <text
        x="430"
        y="210"
        fontSize="11"
        fontWeight="600"
        fill="#6B525E"
        opacity="0.55"
      >
        MI Road
      </text>

      <path
        d="M495 160 Q485 370 480 565"
        stroke={roadColor}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={isLofi ? '6 5' : undefined}
        fill="none"
      />
      <text
        x="500"
        y="395"
        fontSize="11"
        fontWeight="600"
        fill="#6B525E"
        opacity="0.55"
      >
        Tonk Road
      </text>

      <path
        d="M615 215 Q680 345 755 520"
        stroke={roadColor}
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeDasharray={isLofi ? '6 5' : undefined}
        fill="none"
      />
      <text
        x="648"
        y="245"
        fontSize="11"
        fontWeight="600"
        fill="#6B525E"
        opacity="0.55"
      >
        JLN Marg
      </text>

      {/* Ultra-Subtle Background Landmark Silhouettes (opacity 0.20, no boxed labels) */}
      <g opacity="0.2" fill={landmarkColor}>
        {/* Amer Fort Silhouette */}
        <path d="M775 95 L775 72 L788 72 L788 62 L808 62 L808 72 L826 72 L826 95 Z" />
        {/* Hawa Mahal Silhouette */}
        <path d="M700 142 L700 124 L708 114 L716 122 L724 110 L732 122 L740 114 L748 124 L748 142 Z" />
        {/* Albert Hall Silhouette */}
        <path d="M402 108 L402 96 Q418 78 434 96 L434 108 Z" />
        {/* Patrika Gate Silhouette */}
        <path d="M510 472 L510 452 Q528 438 546 452 L546 472 L536 472 L536 458 Q528 452 520 458 L520 472 Z" />
      </g>

      {/* Secondary Hover Preview Route */}
      {secondaryRouteD && (
        <path
          d={secondaryRouteD}
          fill="none"
          stroke={isLofi ? '#52525B' : '#9D174D'}
          strokeOpacity="0.45"
          strokeWidth="2.5"
          strokeDasharray="4 6"
          strokeLinecap="round"
          className="lofi-route-line"
        />
      )}

      {/* Primary Animated Route Line: Current Location -> Nearest Available Station */}
      {primaryRouteD && (
        <g>
          {!isLofi && (
            <path
              d={primaryRouteD}
              fill="none"
              stroke="#EC4899"
              strokeOpacity="0.18"
              strokeWidth="9"
              strokeLinecap="round"
              className="lofi-route-line"
            />
          )}
          <path
            d={primaryRouteD}
            fill="none"
            stroke={isLofi ? '#18181B' : '#EC4899'}
            strokeWidth={isFullScreenView ? '3.5' : '3'}
            strokeLinecap="round"
            className="animate-route-flow lofi-route-line"
          />
        </g>
      )}
    </svg>
  );
}

interface JaipurMapStageProps {
  stations: Station[];
  userLocationId: UserLocationId;
  nearestFreeStation: Station | null;
  selectedStationId: string;
  hoveredStationId: string | null;
  onSelectStation: (id: string) => void;
  onHoverStation: (id: string | null) => void;
  condition: ConditionMode;
  lang: Language;
  isLofi: boolean;
  isFullScreenView: boolean;
}

function JaipurMapStage({
  stations,
  userLocationId,
  nearestFreeStation,
  selectedStationId,
  hoveredStationId,
  onSelectStation,
  onHoverStation,
  condition,
  lang,
  isLofi,
  isFullScreenView,
}: JaipurMapStageProps) {
  const userLoc = getUserLocationOption(userLocationId);
  const startX = (userLoc.mapX / 100) * SVG_W;
  const startY = (userLoc.mapY / 100) * SVG_H;

  const nearestCoords = nearestFreeStation ? getDisplayPinCoords(nearestFreeStation) : null;
  const nearestMetrics = nearestFreeStation
    ? getStationProximity(nearestFreeStation, userLocationId, condition)
    : null;
  const primaryRoute = nearestCoords
    ? computeCurveGeometry(
        startX,
        startY,
        (nearestCoords.x / 100) * SVG_W,
        (nearestCoords.y / 100) * SVG_H,
        userLoc.bowFactor
      )
    : null;

  const hoveredStation = stations.find((s) => s.id === hoveredStationId) ?? null;
  const previewStation =
    hoveredStation && hoveredStation.id !== nearestFreeStation?.id ? hoveredStation : null;
  const previewCoords = previewStation ? getDisplayPinCoords(previewStation) : null;
  const secondaryRoute = previewCoords
    ? computeCurveGeometry(
        startX,
        startY,
        (previewCoords.x / 100) * SVG_W,
        (previewCoords.y / 100) * SVG_H,
        -0.16
      )
    : null;

  const hoveredCoords = hoveredStation ? getDisplayPinCoords(hoveredStation) : null;
  const hoveredMetrics = hoveredStation
    ? getStationProximity(hoveredStation, userLocationId, condition)
    : null;

  return (
    <>
      <JaipurSchematicSvg
        primaryRouteD={primaryRoute?.pathD ?? null}
        secondaryRouteD={secondaryRoute?.pathD ?? null}
        isLofi={isLofi}
        isFullScreenView={isFullScreenView}
      />

      {/* Clean Midpoint Route Pill */}
      {primaryRoute && nearestMetrics && (
        <div
          style={{
            left: `${primaryRoute.midPctX}%`,
            top: `${primaryRoute.midPctY}%`,
          }}
          className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-25 rounded-full font-bold tabular-nums whitespace-nowrap ${
            isLofi
              ? 'bg-white text-zinc-900 border border-dashed border-zinc-900'
              : 'bg-white/95 backdrop-blur-sm text-[#26131D] border border-pink-100/90 shadow-xs'
          } ${isFullScreenView ? 'px-2.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-[10px]'}`}
        >
          {isFullScreenView
            ? `${nearestMetrics.etaMins} ${txt(T.s1.minsText, lang)} • ${nearestMetrics.distanceKm} km`
            : `${nearestMetrics.etaMins} ${txt(T.s1.minsText, lang)}`}
        </div>
      )}

      {/* Permanent "You" Pulsing Marker (instant lock with SVG route origin) */}
      <div
        style={{
          left: `${userLoc.mapX}%`,
          top: `${userLoc.mapY}%`,
        }}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-30"
      >
        <div className="relative flex items-center justify-center">
          <span
            className={`absolute rounded-full animate-ping ${
              isFullScreenView ? 'w-10 h-10' : 'w-8 h-8'
            } ${
              isLofi
                ? 'border border-dashed border-zinc-800 bg-transparent'
                : 'bg-[#2563EB]/25'
            }`}
          />
          <span
            className={`relative rounded-full lofi-user-dot border-2 border-white ${
              isFullScreenView ? 'w-4 h-4' : 'w-3.5 h-3.5'
            } ${isLofi ? 'bg-zinc-900' : 'bg-[#2563EB] shadow-sm'}`}
          />
        </div>

        <span
          className={`absolute rounded-full font-extrabold whitespace-nowrap ${getYouPillOffsetClass(
            userLoc.labelSide
          )} ${
            isLofi
              ? 'bg-zinc-900 text-white border border-dashed border-white'
              : 'bg-[#26131D]/92 text-white shadow-xs'
          } ${isFullScreenView ? 'px-2.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-[10px]'}`}
        >
          📍 {isFullScreenView ? txt(T.map.youAreHere, lang) : txt(MAP_COPY.you, lang)}
        </span>
      </div>

      {/* 8 Airy Station Pins */}
      {stations.map((st) => {
        const freeCount = getFreeSlotsCount(st);
        const totalCount = st.slots.length;
        const isZeroFree = freeCount === 0;
        const isWarning = st.isCheckOnArrival || freeCount <= 1;
        const isNearest = nearestFreeStation?.id === st.id;
        const isSelected = st.id === selectedStationId;
        const isHovered = st.id === hoveredStationId;
        const coords = getDisplayPinCoords(st);
        const prox = getStationProximity(st, userLocationId, condition);
        const shortName = SHORT_NAMES[st.id] ? txt(SHORT_NAMES[st.id], lang) : txt(st.name, lang);
        const labelOffset = PIN_LABEL_OFFSETS[st.id] ?? 'top';

        const dotBgClass = isLofi
          ? isZeroFree
            ? 'bg-white text-zinc-900 border-dashed border-zinc-900'
            : isNearest
            ? 'bg-zinc-900 text-white border-dashed border-white'
            : 'bg-white text-zinc-900 border-dashed border-zinc-800'
          : isZeroFree
          ? 'bg-[#EF4444] text-white border-white'
          : isNearest
          ? 'bg-[#10B981] text-white border-white ring-2 ring-[#EC4899]/50'
          : isWarning
          ? 'bg-[#F59E0B] text-white border-white'
          : 'bg-white text-[#26131D] border-[#10B981]';

        return (
          <button
            key={st.id}
            type="button"
            onClick={() => onSelectStation(st.id)}
            onMouseEnter={() => onHoverStation(st.id)}
            onMouseLeave={() => onHoverStation(null)}
            onFocus={() => onHoverStation(st.id)}
            onBlur={() => onHoverStation(null)}
            style={{
              left: `${coords.x}%`,
              top: `${coords.y}%`,
            }}
            className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-pink-400 transition-transform duration-150 hover:scale-110 ${
              isNearest ? 'z-30' : isHovered || isSelected ? 'z-25' : 'z-15'
            }`}
            aria-label={`${txt(st.name, lang)} - ${freeCount}/${totalCount} ${txt(
              T.map.slotsAvailable,
              lang
            )}`}
          >
            {/* Pulsing Halo Ring on Nearest Station */}
            {isNearest && (
              <>
                <span
                  className={`pointer-events-none absolute -inset-2.5 rounded-full animate-ping ${
                    isLofi
                      ? 'border border-dashed border-zinc-900 bg-transparent'
                      : 'bg-[#10B981]/30'
                  }`}
                />
                <span
                  className={`pointer-events-none absolute -inset-1.5 rounded-full ${
                    isLofi
                      ? 'border border-dashed border-zinc-800'
                      : 'ring-2 ring-[#EC4899]/65'
                  }`}
                />
              </>
            )}

            {/* Embedded Mode: Nearest compact badge above circle */}
            {!isFullScreenView && isNearest && (
              <span
                className={`pointer-events-none absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold whitespace-nowrap ${
                  isLofi
                    ? 'bg-zinc-900 text-white border border-dashed border-zinc-900'
                    : 'bg-gradient-to-r from-[#10B981] to-[#EC4899] text-white shadow-xs'
                }`}
              >
                ⚡ {txt(T.map.nearest, lang)}
              </span>
            )}

            {/* Minimal Circle Pin */}
            <span
              className={`relative flex items-center justify-center rounded-full border-2 font-extrabold tabular-nums transition-shadow ${
                isFullScreenView
                  ? 'w-8 h-8 text-xs shadow-sm'
                  : 'w-7 h-7 text-[11px] shadow-xs'
              } ${dotBgClass} ${isHovered ? 'ring-2 ring-[#EC4899]/40' : ''}`}
            >
              {freeCount}

              {/* Tiny Amber Warning Corner Dot on Unshaded Pins */}
              {!st.hasShed && (
                <span
                  title={txt(T.noShed.pill, lang)}
                  className={`absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-black leading-none border ${
                    isLofi
                      ? 'bg-zinc-900 text-white border-white'
                      : 'bg-amber-400 text-[#26131D] border-white'
                  }`}
                >
                  !
                </span>
              )}
            </span>

            {/* Full-Screen Mode: Clean 1-Line White Label Pill Offset Per Station */}
            {isFullScreenView && (
              <span
                className={`pointer-events-none absolute ${getPinLabelOffsetClass(
                  labelOffset
                )} rounded-full px-2 py-0.5 text-[10.5px] lg:text-[11px] font-bold tabular-nums whitespace-nowrap border ${
                  isLofi
                    ? isNearest
                      ? 'bg-zinc-900 text-white border-dashed border-zinc-900'
                      : 'bg-white text-zinc-900 border-dashed border-zinc-700'
                    : isNearest
                    ? 'bg-white text-[#047857] border-[#10B981] shadow-xs'
                    : isZeroFree
                    ? 'bg-white/95 text-[#EF4444] border-red-200 shadow-xs'
                    : 'bg-white/95 text-[#26131D] border-pink-100/90 shadow-xs'
                }`}
              >
                {isZeroFree
                  ? `${shortName} • 0/${totalCount} • ${txt(T.map.busyLabel, lang)}`
                  : `${shortName} • ${freeCount}/${totalCount} • ${prox.etaMins}${txt(
                      T.map.minsChar,
                      lang
                    )}`}
              </span>
            )}
          </button>
        );
      })}

      {/* Embedded Mode: Clean Temporary Hover Tooltip (opens below pin if near top bar) */}
      {!isFullScreenView && hoveredStation && hoveredCoords && hoveredMetrics && (
        <div
          style={{
            left: `${Math.min(76, Math.max(24, hoveredCoords.x))}%`,
            top:
              hoveredCoords.y < 32
                ? `${hoveredCoords.y + 8}%`
                : `${hoveredCoords.y - 8}%`,
          }}
          className={`pointer-events-none absolute -translate-x-1/2 ${
            hoveredCoords.y < 32 ? '' : '-translate-y-full'
          } z-40 rounded-2xl px-2.5 py-1.5 text-[10.5px] font-bold tabular-nums whitespace-nowrap ${
            isLofi
              ? 'bg-zinc-900 text-white border border-dashed border-white'
              : 'bg-[#26131D]/95 text-white shadow-md'
          }`}
        >
          <span>
            {SHORT_NAMES[hoveredStation.id]
              ? txt(SHORT_NAMES[hoveredStation.id], lang)
              : txt(hoveredStation.name, lang)}{' '}
            • {getFreeSlotsCount(hoveredStation)}/{hoveredStation.slots.length}{' '}
            {txt(T.map.slotsWord, lang)} • {hoveredMetrics.etaMins} {txt(T.s1.minsText, lang)}
          </span>
          {!hoveredStation.hasShed && (
            <span className="ml-1.5 text-amber-300">
              • {isLofi ? '[!]' : '⚠️'} {txt(MAP_COPY.noShedShort, lang)}
            </span>
          )}
        </div>
      )}
    </>
  );
}

export function JaipurMapSVG({
  stations,
  userLocationId,
  onChangeUserLocation,
  nearestFreeStation,
  selectedStationId,
  hoveredStationId,
  onSelectStation,
  onHoverStation,
  onBookNearest,
  condition,
  lang,
  fidelity = 'hifi',
}: JaipurMapSVGProps) {
  const [isFullScreen, setIsFullScreen] = useState(false);
  const isLofi = fidelity === 'lofi';

  // Escape key + scroll lock while full-screen map is open
  useEffect(() => {
    if (!isFullScreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullScreen]);

  const handleSelectAndClose = (stationId: string) => {
    setIsFullScreen(false);
    onSelectStation(stationId);
  };

  const handleBookNearestAndClose = (stationId: string) => {
    setIsFullScreen(false);
    onBookNearest(stationId);
  };

  const userLoc = getUserLocationOption(userLocationId);
  const nearestMetrics = nearestFreeStation
    ? getStationProximity(nearestFreeStation, userLocationId, condition)
    : null;
  const nearestShortName = nearestFreeStation
    ? SHORT_NAMES[nearestFreeStation.id]
      ? txt(SHORT_NAMES[nearestFreeStation.id], lang)
      : txt(nearestFreeStation.name, lang)
    : '';

  return (
    <>
      {/* Embedded 42% Sidebar Map Card */}
      <div
        className={`bg-white/92 backdrop-blur-xl rounded-3xl border p-4 sm:p-5 flex flex-col gap-3.5 ${
          isLofi
            ? 'border-dashed border-zinc-800 shadow-none'
            : 'border-pink-100/90 lux-pink-shadow'
        }`}
      >
        {/* Minimal Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#FCE7F3] text-[var(--accent-pink)] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-[#26131D] leading-tight truncate">
                {txt(T.s1.mapTitle, lang)}
              </h2>
              <p className="text-[11px] font-semibold text-[#6B525E] tabular-nums">
                {condition === 'hot' ? txt(T.s1.summerMode46, lang) : txt(T.s1.liveGrid32, lang)}
              </p>
            </div>
          </div>

          <span className="px-2.5 py-0.5 rounded-full bg-[#FCE7F3] text-[#BE185D] text-xs font-bold tabular-nums whitespace-nowrap shrink-0">
            {stations.length} {txt(T.s1.hubsCount, lang)}
          </span>
        </div>

        {/* Airy Map Canvas + Single Slim Bottom Docked Summary Card */}
        <div
          className={`rounded-2xl border overflow-hidden flex flex-col ${
            isLofi
              ? 'border-dashed border-zinc-800 bg-zinc-50'
              : 'border-pink-100/90 bg-gradient-to-br from-[#FFF9FB] via-[#FFF4F8] to-[#FFFFFF]'
          }`}
        >
          <div className="relative w-full aspect-[900/620]">
            {/* Minimal Top Bar: Compact My Location Dropdown (Left) + Full Screen Button (Right) */}
            <div className="pointer-events-none absolute top-2.5 inset-x-2.5 z-30 flex items-center justify-between gap-2">
              <div className="pointer-events-auto">
                <LocationDropdown
                  userLocationId={userLocationId}
                  onChangeUserLocation={onChangeUserLocation}
                  lang={lang}
                  isLofi={isLofi}
                  prefixLabel={txt(T.map.myLocation, lang)}
                />
              </div>

              <button
                type="button"
                onClick={() => setIsFullScreen(true)}
                className={`pointer-events-auto shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 whitespace-nowrap ${
                  isLofi
                    ? 'bg-white text-zinc-900 border border-dashed border-zinc-900 hover:bg-zinc-900 hover:text-white'
                    : 'bg-white/95 hover:bg-[var(--accent-pink)] text-[#BE185D] hover:text-white border border-pink-100/90 shadow-xs'
                }`}
              >
                <span>⛶ {txt(MAP_COPY.fullScreen, lang)}</span>
              </button>
            </div>

            <JaipurMapStage
              stations={stations}
              userLocationId={userLocationId}
              nearestFreeStation={nearestFreeStation}
              selectedStationId={selectedStationId}
              hoveredStationId={hoveredStationId}
              onSelectStation={handleSelectAndClose}
              onHoverStation={onHoverStation}
              condition={condition}
              lang={lang}
              isLofi={isLofi}
              isFullScreenView={false}
            />
          </div>

          {/* ONE Slim Bottom Docked Card Outside the Pin Area */}
          <div
            className={`border-t px-3.5 py-2.5 flex items-center justify-between gap-2.5 ${
              isLofi
                ? 'bg-white border-dashed border-zinc-800'
                : 'bg-white/95 border-[#F9D0E2]'
            }`}
          >
            {nearestFreeStation && nearestMetrics ? (
              <>
                <div className="min-w-0 text-xs leading-snug">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span className="font-semibold text-[#6B525E]">
                      {txt(T.map.currentShort, lang)}: {txt(userLoc.label, lang)} →
                    </span>
                    <span className="font-extrabold text-[#047857]">
                      {txt(T.map.nearest, lang)}: {nearestShortName}
                    </span>
                    <span className="text-[#6B525E] font-semibold tabular-nums">
                      • {getFreeSlotsCount(nearestFreeStation)}/{nearestFreeStation.slots.length}{' '}
                      {txt(T.map.slotsWord, lang)} • {nearestMetrics.etaMins}{' '}
                      {txt(T.s1.minsText, lang)}
                    </span>
                    {!nearestFreeStation.hasShed && (
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold whitespace-nowrap ${
                          isLofi
                            ? 'bg-zinc-100 text-zinc-900 border border-dashed border-zinc-900'
                            : 'bg-amber-50 border border-amber-300 text-amber-800'
                        }`}
                      >
                        {isLofi ? (
                          <span>{txt(T.noShed.lofiLabel, lang)}</span>
                        ) : (
                          <>
                            <AlertTriangle className="w-2.5 h-2.5 text-amber-600 animate-pulse shrink-0" />
                            <span>{txt(MAP_COPY.noShedShort, lang)}</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleBookNearestAndClose(nearestFreeStation.id)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400 whitespace-nowrap ${
                    isLofi
                      ? 'bg-zinc-900 text-white border border-dashed border-zinc-900 hover:bg-zinc-700'
                      : 'bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] text-white'
                  }`}
                >
                  {txt(T.s1.selectBtn, lang)}
                </button>
              </>
            ) : (
              <p className="text-xs font-bold text-[#6B525E]">{txt(T.map.noFreeHub, lang)}</p>
            )}
          </div>
        </div>
      </div>

      {/* Full-Screen Viewport Overlay */}
      {isFullScreen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-fidelity={fidelity}
            className="print:hidden fixed inset-0 z-50 bg-[#FFF6F9] animate-fadeIn"
            role="dialog"
            aria-modal="true"
            aria-label={txt(T.map.fullScreenMap, lang)}
          >
            <div
              className={`wireframe-page w-full h-full flex flex-col ${
                isLofi ? 'bg-zinc-100' : 'bg-[#FFF6F9]'
              }`}
            >
              {/* Single Sleek Top Floating HUD Bar */}
              <div className="px-3 sm:px-6 pt-3 pb-1.5 z-40 shrink-0">
                <div
                  className={`mx-auto max-w-[1360px] rounded-2xl lg:rounded-full px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5 ${
                    isLofi
                      ? 'bg-white border border-dashed border-zinc-900 shadow-none'
                      : 'bg-white/92 backdrop-blur-xl border border-pink-100/90 lux-pink-shadow'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 min-w-0">
                    <LocationDropdown
                      userLocationId={userLocationId}
                      onChangeUserLocation={onChangeUserLocation}
                      lang={lang}
                      isLofi={isLofi}
                      prefixLabel={`📍 ${txt(T.map.currentShort, lang)}`}
                    />

                    <span className="text-[#6B525E] hidden sm:inline">•</span>

                    {nearestFreeStation && nearestMetrics ? (
                      <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-bold text-[#26131D]">
                        <span
                          className={`inline-flex items-center gap-1 font-extrabold ${
                            isLofi ? 'text-zinc-900' : 'text-[#047857]'
                          }`}
                        >
                          <Zap className="w-3.5 h-3.5 fill-current shrink-0" />
                          {txt(T.map.nearest, lang)}: {txt(nearestFreeStation.name, lang)}
                        </span>
                        <span className="text-[#6B525E] font-semibold tabular-nums">
                          ({getFreeSlotsCount(nearestFreeStation)}/
                          {nearestFreeStation.slots.length} {txt(T.map.slotsWord, lang)} •{' '}
                          {nearestMetrics.etaMins} {txt(T.s1.minsText, lang)})
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-[#6B525E]">
                        {txt(T.map.noFreeHub, lang)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsFullScreen(false)}
                    className={`shrink-0 ml-auto inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 whitespace-nowrap ${
                      isLofi
                        ? 'bg-zinc-900 text-white border border-dashed border-zinc-900 hover:bg-zinc-700'
                        : 'bg-[#26131D] hover:bg-[var(--accent-pink)] text-white'
                    }`}
                  >
                    <span>✕ {txt(T.map.exitFullScreen, lang)}</span>
                  </button>
                </div>
              </div>

              {/* Spacious 85%+ Open Map Area + Bottom-Left Docked Quick-Action Card */}
              <div
                className="relative flex-1 min-h-0 w-full px-3 sm:px-6 pb-3 flex items-center justify-center overflow-hidden"
                style={{ containerType: 'size' }}
              >
                <div
                  className={`relative aspect-[900/620] max-w-full max-h-full rounded-3xl overflow-hidden ${
                    isLofi
                      ? 'border border-dashed border-zinc-900 bg-zinc-50'
                      : 'border border-pink-100/90 bg-gradient-to-br from-[#FFF9FB] via-[#FFF4F8] to-[#FFFFFF]'
                  }`}
                  style={{ width: `min(100cqw, calc(100cqh * ${SVG_W} / ${SVG_H}))` }}
                >
                  <JaipurMapStage
                    stations={stations}
                    userLocationId={userLocationId}
                    nearestFreeStation={nearestFreeStation}
                    selectedStationId={selectedStationId}
                    hoveredStationId={hoveredStationId}
                    onSelectStation={handleSelectAndClose}
                    onHoverStation={onHoverStation}
                    condition={condition}
                    lang={lang}
                    isLofi={isLofi}
                    isFullScreenView
                  />

                  {/* Bottom-Left Docked Quick-Action Card (Never Floats Over Pins) */}
                  {nearestFreeStation && nearestMetrics && (
                    <div
                      className={`absolute bottom-2.5 left-2.5 sm:bottom-3.5 sm:left-3.5 z-35 w-[205px] lg:w-[265px] rounded-2xl p-2.5 lg:p-3.5 ${
                        isLofi
                          ? 'bg-white border-2 border-dashed border-zinc-900 shadow-none'
                          : 'bg-white/94 backdrop-blur-xl border border-pink-100/90 lux-pink-shadow'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] lg:text-[9.5px] font-extrabold uppercase tracking-wider whitespace-nowrap ${
                            isLofi
                              ? 'bg-zinc-900 text-white'
                              : 'bg-gradient-to-r from-[#10B981] to-[#EC4899] text-white'
                          }`}
                        >
                          <Zap className="w-2.5 h-2.5 fill-current shrink-0" />
                          {txt(T.map.nearestStationUpper, lang)}
                        </span>

                        <span className="text-[10px] lg:text-[11px] font-extrabold text-[#6B525E] tabular-nums whitespace-nowrap">
                          {nearestMetrics.etaMins} {txt(T.map.minsToReach, lang)}
                        </span>
                      </div>

                      <h3 className="font-display text-xs lg:text-base font-bold text-[#26131D] leading-snug mt-1">
                        {txt(nearestFreeStation.name, lang)}
                      </h3>

                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] lg:text-[11px] font-extrabold tabular-nums border whitespace-nowrap ${
                            isLofi
                              ? 'bg-zinc-100 text-zinc-900 border-dashed border-zinc-800'
                              : 'bg-emerald-50 text-[#047857] border-emerald-200'
                          }`}
                        >
                          {getFreeSlotsCount(nearestFreeStation)}/
                          {nearestFreeStation.slots.length} {txt(T.map.slotsAvailable, lang)}
                        </span>

                        {!nearestFreeStation.hasShed && (
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] lg:text-[10.5px] font-extrabold border whitespace-nowrap ${
                              isLofi
                                ? 'bg-zinc-100 text-zinc-900 border-dashed border-zinc-900'
                                : 'bg-amber-50 text-amber-800 border-amber-300'
                            }`}
                          >
                            {isLofi ? (
                              <span>{txt(T.noShed.lofiLabel, lang)}</span>
                            ) : (
                              <>
                                <AlertTriangle className="w-3 h-3 text-amber-600 animate-pulse shrink-0" />
                                <Sun className="w-3 h-3 text-amber-600 animate-pulse shrink-0" />
                                <span>{txt(MAP_COPY.noShedShort, lang)}</span>
                              </>
                            )}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleBookNearestAndClose(nearestFreeStation.id)}
                        className={`mt-2 w-full py-1.5 lg:py-2 px-3 rounded-full text-[11px] lg:text-xs font-extrabold cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400 ${
                          isLofi
                            ? 'bg-zinc-900 text-white border border-dashed border-zinc-900 hover:bg-zinc-700'
                            : 'bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] text-white'
                        }`}
                      >
                        {txt(MAP_COPY.bookThisStation, lang)}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
