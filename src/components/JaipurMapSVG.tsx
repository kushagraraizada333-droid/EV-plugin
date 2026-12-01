import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, MapPin, Navigation, Sun, Zap } from 'lucide-react';
import type { ConditionMode, FidelityMode, Language, LocalizedText, Station } from '../types';
import { T, txt } from '../data/translations';
import { getFreeSlotsCount } from '../utils/chargingMath';

export type UserLocationId = 'wtp' | 'vaishali' | 'c-scheme' | 'jln-marg';

export interface UserLocationOption {
  id: UserLocationId;
  label: LocalizedText;
  fullLabel: LocalizedText;
  subtitle: LocalizedText;
  mapX: number;
  mapY: number;
  labelSide: 'left' | 'right' | 'below' | 'below-right';
  bowFactor: number;
}

export const USER_LOCATIONS: UserLocationOption[] = [
  {
    id: 'wtp',
    label: T.map.locations.wtpLabel,
    fullLabel: T.map.locations.wtpFull,
    subtitle: T.map.locations.wtpFull,
    mapX: 72,
    mapY: 48,
    labelSide: 'left',
    bowFactor: -0.18,
  },
  {
    id: 'vaishali',
    label: T.map.locations.vaishaliLabel,
    fullLabel: T.map.locations.vaishaliLabel,
    subtitle: T.map.locations.vaishaliSub,
    mapX: 15,
    mapY: 54,
    labelSide: 'below',
    bowFactor: 0.45,
  },
  {
    id: 'c-scheme',
    label: T.map.locations.cSchemeLabel,
    fullLabel: T.map.locations.cSchemeLabel,
    subtitle: T.map.locations.cSchemeSub,
    mapX: 29,
    mapY: 50,
    labelSide: 'left',
    bowFactor: -0.45,
  },
  {
    id: 'jln-marg',
    label: T.map.locations.jlnMargLabel,
    fullLabel: T.map.locations.jlnMargLabel,
    subtitle: T.map.locations.jlnMargSub,
    mapX: 64,
    mapY: 61,
    labelSide: 'left',
    bowFactor: -0.42,
  },
];

// Grounded Jaipur geography spaced cleanly so permanent pins, sub-pills,
// nearest info cards, road labels, and radar beacons never collide.
const MAP_PIN_COORDS: Record<string, { x: number; y: number }> = {
  vaishali: { x: 21, y: 41 },
  'c-scheme': { x: 38, y: 50 },
  gt: { x: 52, y: 31 },
  wtp: { x: 85, y: 48 },
  nh48: { x: 19, y: 84 },
  'ep-mall': { x: 28, y: 70 },
  sitapura: { x: 49, y: 86 },
  airport: { x: 82, y: 85 },
};

const SHORT_NAMES: Record<string, LocalizedText> = {
  wtp: { en: 'WTP', hi: 'WTP' },
  gt: { en: 'GT Plaza', hi: 'GT प्लाज़ा' },
  'c-scheme': { en: 'C-Scheme', hi: 'सी-स्कीम' },
  vaishali: { en: 'Vaishali Nagar', hi: 'वैशाली नगर' },
  'ep-mall': { en: 'EP Mall', hi: 'EP मॉल' },
  sitapura: { en: 'Sitapura', hi: 'सीतापुरा' },
  airport: { en: 'Airport', hi: 'एयरपोर्ट' },
  nh48: { en: 'NH-48', hi: 'NH-48' },
};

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
  const midPctX = ((0.25 * startX + 0.5 * ctrlX + 0.25 * endX) / 800) * 100;
  const midPctY = ((0.25 * startY + 0.5 * ctrlY + 0.25 * endY) / 600) * 100;
  return {
    pathD: `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`,
    midPctX: Math.min(76, Math.max(24, midPctX)),
    midPctY: Math.min(84, Math.max(16, midPctY)),
  };
}

function getNearestCardStyle(
  stationId: string,
  isFullScreenView: boolean
): { style: React.CSSProperties; transformClass: string } {
  switch (stationId) {
    case 'wtp':
      return {
        style: {
          right: '2.5%',
          top: '53%',
        },
        transformClass: '',
      };
    case 'airport':
      return {
        style: {
          left: '37%',
          top: '55%',
        },
        transformClass: '',
      };
    case 'vaishali':
      if (isFullScreenView) {
        return {
          style: {
            left: '2%',
            top: '2%',
          },
          transformClass: '',
        };
      }
      return {
        style: {
          left: '31%',
          top: '13%',
        },
        transformClass: '',
      };
    case 'c-scheme':
      return {
        style: {
          left: '46%',
          top: '54%',
        },
        transformClass: '',
      };
    case 'ep-mall':
    case 'sitapura':
      return {
        style: {
          left: '46%',
          top: '55%',
        },
        transformClass: '',
      };
    case 'nh48':
      return {
        style: {
          left: '3%',
          top: '56%',
        },
        transformClass: '',
      };
    case 'gt':
    default:
      return {
        style: {
          right: '2.5%',
          top: isFullScreenView ? '2%' : '11%',
        },
        transformClass: '',
      };
  }
}

function getLocationPillPosition(side: UserLocationOption['labelSide']): string {
  switch (side) {
    case 'below':
      return 'top-5 left-1/2 -translate-x-1/2';
    case 'below-right':
      return 'top-5 -left-3';
    case 'right':
      return 'top-1/2 -translate-y-1/2 left-5';
    case 'left':
    default:
      return 'top-1/2 -translate-y-1/2 right-5';
  }
}

function NoShedMapTag({
  lang,
  isLofi,
  isFullScreenView,
  compactPin = false,
  className = '',
}: {
  lang: Language;
  isLofi: boolean;
  isFullScreenView: boolean;
  compactPin?: boolean;
  className?: string;
}) {
  const lofiText = compactPin
    ? lang === 'hi'
      ? '[ ! ] शेड नहीं'
      : '[ ! ] No Shed'
    : txt(T.noShed.lofiLabel, lang);

  return (
    <span
      className={`pointer-events-none inline-flex items-center gap-0.5 rounded-full font-extrabold whitespace-nowrap border ${
        isFullScreenView
          ? 'px-1.5 py-0.5 text-[8.5px] lg:text-[9.5px]'
          : 'px-1.5 py-0.5 text-[8px]'
      } ${
        isLofi
          ? 'bg-zinc-100 text-zinc-900 border-dashed border-zinc-900 shadow-none'
          : 'bg-amber-50 text-amber-800 border-amber-300 shadow-xs'
      } ${className}`}
    >
      <AlertTriangle
        className={`w-2.5 h-2.5 shrink-0 ${
          isLofi ? 'text-zinc-900' : 'text-amber-600 animate-pulse'
        }`}
      />
      <Sun
        className={`w-2.5 h-2.5 shrink-0 ${
          isLofi ? 'text-zinc-900' : 'text-amber-600 animate-pulse'
        }`}
      />
      <span>{isLofi ? lofiText : txt(T.noShed.pill, lang)}</span>
    </span>
  );
}

interface LocationPresetPillsProps {
  userLocationId: UserLocationId;
  onChangeUserLocation: (id: UserLocationId) => void;
  lang: Language;
  isLofi: boolean;
  compact?: boolean;
  labelText: string;
}

function LocationPresetPills({
  userLocationId,
  onChangeUserLocation,
  lang,
  isLofi,
  compact = false,
  labelText,
}: LocationPresetPillsProps) {
  return (
    <div
      className={`inline-flex flex-wrap items-center gap-1 rounded-2xl bg-white/95 backdrop-blur-md border ${
        isLofi ? 'border-dashed border-zinc-800 shadow-none' : 'border-[#F9D0E2] shadow-sm'
      } ${compact ? 'p-1.5 flex-col items-start gap-1' : 'px-2.5 py-1.5'}`}
    >
      <span
        className={`inline-flex items-center gap-1 font-extrabold uppercase tracking-wider text-[#6B525E] ${
          compact ? 'px-1 text-[9.5px]' : 'pr-1 text-[10.5px]'
        }`}
      >
        <Navigation
          className={`w-3 h-3 shrink-0 ${isLofi ? 'text-zinc-900' : 'text-[#2563EB]'}`}
        />
        <span>{labelText}:</span>
      </span>

      <div className="inline-flex flex-wrap items-center gap-1">
        {USER_LOCATIONS.map((loc) => {
          const active = loc.id === userLocationId;
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => onChangeUserLocation(loc.id)}
              className={`rounded-xl font-bold transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 whitespace-nowrap ${
                compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
              } ${
                active
                  ? isLofi
                    ? 'bg-zinc-900 text-white border border-dashed border-zinc-900'
                    : 'bg-[#2563EB] text-white shadow-xs'
                  : isLofi
                  ? 'text-zinc-700 border border-dashed border-zinc-400 hover:bg-zinc-200'
                  : 'text-[#6B525E] hover:bg-[#FCE7F3] hover:text-[#BE185D]'
              }`}
            >
              {txt(loc.label, lang)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface JaipurMapCanvasProps {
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

function JaipurMapCanvas({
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
}: JaipurMapCanvasProps) {
  const userLoc = getUserLocationOption(userLocationId);
  const startX = (userLoc.mapX / 100) * 800;
  const startY = (userLoc.mapY / 100) * 600;

  const nearestCoords = nearestFreeStation ? getDisplayPinCoords(nearestFreeStation) : null;
  const nearestMetrics = nearestFreeStation
    ? getStationProximity(nearestFreeStation, userLocationId, condition)
    : null;
  const primaryRoute = nearestCoords
    ? computeCurveGeometry(
        startX,
        startY,
        (nearestCoords.x / 100) * 800,
        (nearestCoords.y / 100) * 600,
        userLocationId === 'wtp' && nearestFreeStation?.id === 'airport'
          ? -0.22
          : userLoc.bowFactor
      )
    : null;

  const previewStation =
    stations.find(
      (s) => s.id === hoveredStationId && s.id !== nearestFreeStation?.id
    ) ?? null;
  const previewCoords = previewStation ? getDisplayPinCoords(previewStation) : null;
  const previewMetrics = previewStation
    ? getStationProximity(previewStation, userLocationId, condition)
    : null;
  const secondaryRoute = previewCoords
    ? computeCurveGeometry(
        startX,
        startY,
        (previewCoords.x / 100) * 800,
        (previewCoords.y / 100) * 600,
        -0.16
      )
    : null;

  const nearestCardAnchor =
    nearestFreeStation && nearestCoords
      ? getNearestCardStyle(nearestFreeStation.id, isFullScreenView)
      : null;

  return (
    <>
      <svg
        viewBox="0 0 800 600"
        className="w-full h-full select-none"
        aria-label="Interactive Jaipur city EV charging map"
      >
        <rect width="800" height="600" fill="transparent" />

        {/* North-East Hills */}
        <path
          d="M545 0 L800 0 L800 185 Q720 140 645 118 Q580 88 545 0 Z"
          fill={isLofi ? '#E4E4E7' : '#F9D0E2'}
          fillOpacity={isLofi ? '0.55' : '0.45'}
        />

        {/* Jaipur Arterial Roads */}
        <path
          d="M25 390 Q175 295 360 250"
          stroke="#FFFFFF"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={isLofi ? '6 4' : undefined}
          fill="none"
        />
        <text x="155" y="348" fontSize="11" fontWeight="700" fill="#6B525E">
          Ajmer Road
        </text>

        <path
          d="M320 252 Q445 235 555 190"
          stroke="#FFFFFF"
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={isLofi ? '6 4' : undefined}
          fill="none"
        />
        <text x="415" y="232" fontSize="11.5" fontWeight="800" fill="#26131D">
          MI Road
        </text>

        <path
          d="M462 170 Q435 375 410 560"
          stroke="#FFFFFF"
          strokeWidth="12"
          strokeDasharray={isLofi ? '6 4' : undefined}
          fill="none"
        />
        <text x="415" y="485" fontSize="11" fontWeight="700" fill="#6B525E">
          Tonk Road
        </text>

        <path
          d="M535 195 Q595 340 675 510"
          stroke="#FFFFFF"
          strokeWidth="13"
          strokeDasharray={isLofi ? '6 4' : undefined}
          fill="none"
        />
        <text x="615" y="302" fontSize="11.5" fontWeight="800" fill="#26131D">
          JLN Marg
        </text>

        {/* Landmarks Placed in Unobstructed Zones */}
        <g transform="translate(725, 44)">
          <rect
            x="-42"
            y="-12"
            width="84"
            height="24"
            rx="12"
            fill={isLofi ? '#18181B' : '#26131D'}
          />
          <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FCE7F3">
            Amer Fort
          </text>
        </g>

        <g transform="translate(465, 86)">
          <path
            d="M-12 6 L-12 -4 L-5 -12 L0 -6 L5 -12 L12 -4 L12 6 Z"
            fill={isLofi ? '#27272A' : '#EC4899'}
          />
          <rect
            x="-44"
            y="9"
            width="88"
            height="21"
            rx="10.5"
            fill="#FFFFFF"
            stroke={isLofi ? '#52525B' : '#F9D0E2'}
            strokeDasharray={isLofi ? '4 3' : undefined}
          />
          <text x="0" y="23.5" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#26131D">
            Hawa Mahal
          </text>
        </g>

        <g transform="translate(360, 140)">
          <circle r="5.5" fill={isLofi ? '#3F3F46' : '#F59E0B'} />
          <rect
            x="-38"
            y="8"
            width="76"
            height="19"
            rx="9.5"
            fill="#FFFFFF"
            stroke={isLofi ? '#52525B' : '#F9D0E2'}
            strokeDasharray={isLofi ? '4 3' : undefined}
          />
          <text x="0" y="21" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6B525E">
            Albert Hall
          </text>
        </g>

        <g transform="translate(555, 535)">
          <path
            d="M-13 5 L-13 -5 Q0 -14 13 -5 L13 5 Z"
            fill={isLofi ? '#27272A' : '#EC4899'}
            fillOpacity="0.85"
          />
          <rect
            x="-41"
            y="8"
            width="82"
            height="19"
            rx="9.5"
            fill="#FFFFFF"
            stroke={isLofi ? '#52525B' : '#F9D0E2'}
            strokeDasharray={isLofi ? '4 3' : undefined}
          />
          <text x="0" y="21" textAnchor="middle" fontSize="10" fontWeight="800" fill="#26131D">
            Patrika Gate
          </text>
        </g>

        {/* Secondary Dotted Preview Line when Hovering/Focusing Another Station */}
        {secondaryRoute && (
          <path
            d={secondaryRoute.pathD}
            fill="none"
            stroke={isLofi ? '#52525B' : '#6B525E'}
            strokeOpacity="0.78"
            strokeWidth="2.5"
            strokeDasharray="4 6"
            strokeLinecap="round"
            className="lofi-route-line"
          />
        )}

        {/* CONSTANT Animated Route Path: Current Location -> Nearest Available Station */}
        {primaryRoute && (
          <g>
            {!isLofi && (
              <path
                d={primaryRoute.pathD}
                fill="none"
                stroke="#EC4899"
                strokeOpacity="0.22"
                strokeWidth="9"
                strokeLinecap="round"
                className="lofi-route-line"
              />
            )}
            <path
              d={primaryRoute.pathD}
              fill="none"
              stroke={isLofi ? '#18181B' : '#EC4899'}
              strokeWidth={isFullScreenView ? '4' : '3.5'}
              strokeLinecap="round"
              className="animate-route-flow lofi-route-line"
            />
          </g>
        )}
      </svg>

      {/* CONSTANT On-Map Midpoint Expected Drive-Time Pill (Primary Nearest Route) */}
      {primaryRoute && nearestMetrics && (
        <div
          style={{
            left: `${primaryRoute.midPctX}%`,
            top: `${primaryRoute.midPctY}%`,
          }}
          className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-500 ease-out rounded-full font-extrabold text-[#26131D] whitespace-nowrap ${
            isLofi
              ? 'bg-white border-2 border-dashed border-zinc-900 shadow-none'
              : 'bg-white/95 backdrop-blur-md border border-[#F9D0E2] shadow-md'
          } ${isFullScreenView ? 'px-2.5 py-0.5 text-[10px] lg:text-xs lg:px-3 lg:py-1' : 'px-2 py-0.5 text-[10px]'}`}
        >
          🚗 {nearestMetrics.etaMins} {txt(T.map.minsToReach, lang)} • {nearestMetrics.distanceKm} km
        </div>
      )}

      {/* Secondary Compact ETA Pill on Hovered Route Midpoint */}
      {secondaryRoute && previewMetrics && (
        <div
          style={{
            left: `${secondaryRoute.midPctX}%`,
            top: `${secondaryRoute.midPctY}%`,
          }}
          className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-25 rounded-full font-bold whitespace-nowrap ${
            isLofi
              ? 'bg-zinc-900 text-white border border-dashed border-zinc-900 shadow-none'
              : 'bg-[#26131D]/90 text-white shadow-sm'
          } ${isFullScreenView ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[10px]'}`}
        >
          {previewMetrics.etaMins} {txt(T.map.minsToReach, lang)}
        </div>
      )}

      {/* PERMANENT Current Location Pulsing Beacon + Floating Pill Beside Dot */}
      <div
        style={{
          left: `${userLoc.mapX}%`,
          top: `${userLoc.mapY}%`,
        }}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-500 ease-out"
      >
        <div className="relative flex items-center justify-center">
          <span
            className={`absolute rounded-full animate-ping ${
              isFullScreenView ? 'w-14 h-14' : 'w-11 h-11'
            } ${
              isLofi
                ? 'border-2 border-dashed border-zinc-800 bg-transparent'
                : 'bg-[#2563EB]/30'
            }`}
          />
          <span
            className={`absolute rounded-full ${
              isFullScreenView ? 'w-9 h-9' : 'w-7 h-7'
            } ${
              isLofi
                ? 'border border-dashed border-zinc-700 bg-zinc-200/60'
                : 'bg-[#EC4899]/25'
            }`}
          />
          <span
            className={`relative rounded-full lofi-user-dot border-[2.5px] border-white ${
              isFullScreenView ? 'w-4.5 h-4.5' : 'w-4 h-4'
            } ${isLofi ? 'bg-zinc-900 shadow-none' : 'bg-[#2563EB] shadow-md'}`}
          />
        </div>

        <div
          className={`absolute rounded-2xl ${getLocationPillPosition(
            userLoc.labelSide
          )} ${
            isLofi
              ? 'bg-zinc-900 text-white border border-dashed border-white shadow-none'
              : 'bg-[#26131D]/95 text-white border border-white/25 shadow-lg'
          } ${
            isFullScreenView
              ? 'px-2.5 py-1.5 text-[11px] max-w-[175px]'
              : 'px-2 py-1 text-[9.5px] max-w-[148px]'
          }`}
        >
          <span className="block font-bold leading-tight text-[#FCE7F3]/90">
            📍 {txt(T.map.currentLocation, lang)}:
          </span>
          <span className="block font-extrabold leading-tight truncate">
            {txt(userLoc.fullLabel, lang)}
          </span>
        </div>
      </div>

      {/* All Station Pins + Always-On Slot & Time Pills */}
      {stations.map((st) => {
        const freeCount = getFreeSlotsCount(st);
        const totalCount = st.slots.length;
        const isZeroFree = freeCount === 0;
        const isWarning = st.isCheckOnArrival || freeCount <= 1;
        const isNearest = nearestFreeStation?.id === st.id;
        const isHighlighted = st.id === hoveredStationId || st.id === selectedStationId;
        const prox = getStationProximity(st, userLocationId, condition);
        const coords = getDisplayPinCoords(st);
        const shortName = SHORT_NAMES[st.id] ? txt(SHORT_NAMES[st.id], lang) : txt(st.name, lang);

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
            className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 rounded-2xl flex flex-col items-center ${
              isNearest ? 'z-30' : isHighlighted ? 'z-25' : 'z-10'
            }`}
            aria-label={`${txt(st.name, lang)} - ${freeCount}/${totalCount} ${txt(
              T.map.slotsAvailable,
              lang
            )}${!st.hasShed ? ` - ${txt(T.noShed.pill, lang)}` : ''}`}
          >
            {/* Non-nearest unshaded tag above pin so sub-pill below stays clear */}
            {!isNearest && !st.hasShed && (
              <NoShedMapTag
                lang={lang}
                isLofi={isLofi}
                isFullScreenView={isFullScreenView}
                compactPin
                className="mb-0.5"
              />
            )}

            {/* Pin Marker */}
            <div className="relative flex items-center justify-center">
              {/* Constant Pulsing Emerald + Light Pink Halo Ring for Nearest Pin */}
              {isNearest && (
                <>
                  <span
                    className={`pointer-events-none absolute -inset-3 rounded-full animate-ping ${
                      isLofi
                        ? 'border-2 border-dashed border-zinc-900 bg-transparent'
                        : 'bg-emerald-400/35'
                    }`}
                  />
                  <span
                    className={`pointer-events-none absolute -inset-2 rounded-full ${
                      isLofi
                        ? 'border-2 border-dashed border-zinc-800'
                        : 'ring-2 ring-[#EC4899]/75 bg-[#FCE7F3]/50'
                    }`}
                  />
                </>
              )}
              {!isNearest && isHighlighted && (
                <span
                  className={`pointer-events-none absolute -inset-2 rounded-full animate-ping ${
                    isLofi
                      ? 'border border-dashed border-zinc-700 bg-transparent'
                      : 'bg-[#EC4899]/25'
                  }`}
                />
              )}

              {/* In Full-Screen non-nearest pins: sleek circular EV pin above the unified Name • Slots • Mins pill.
                  In Embedded or Nearest pin: crisp badge pin. */}
              {isFullScreenView && !isNearest ? (
                <div
                  className={`relative w-8 h-8 rounded-full flex items-center justify-center border-2 transition-transform ${
                    isHighlighted
                      ? isLofi
                        ? 'scale-110 bg-zinc-900 text-white border-white'
                        : 'scale-110 bg-[var(--accent-pink)] text-white border-white shadow-lg'
                      : isLofi
                      ? 'bg-white text-zinc-900 border-dashed border-zinc-800'
                      : 'bg-white text-[#26131D] border-[#F9D0E2] shadow-md hover:scale-110'
                  }`}
                >
                  <span
                    className={`w-3 h-3 rounded-full ${
                      isHighlighted
                        ? 'bg-white'
                        : isLofi
                        ? 'bg-zinc-900'
                        : isZeroFree
                        ? 'bg-[#EF4444]'
                        : isWarning
                        ? 'bg-[#F59E0B]'
                        : 'bg-[#10B981]'
                    }`}
                  />
                </div>
              ) : (
                <div
                  className={`relative flex items-center gap-1.5 rounded-full font-bold border-2 transition-all ${
                    isFullScreenView ? 'px-3 py-1.5 text-xs' : 'px-2.5 py-1 text-[10.5px]'
                  } ${
                    isNearest
                      ? isLofi
                        ? 'scale-105 bg-zinc-900 text-white border-dashed border-white shadow-none'
                        : 'scale-105 bg-white text-[#26131D] border-[#10B981] ring-2 ring-[#EC4899]/50 shadow-lg'
                      : isHighlighted
                      ? isLofi
                        ? 'scale-105 bg-zinc-900 text-white border-dashed border-white shadow-none'
                        : 'scale-105 bg-[var(--accent-pink)] text-white border-white shadow-md'
                      : isLofi
                      ? 'bg-white text-zinc-900 border-dashed border-zinc-700 shadow-none'
                      : 'bg-white/95 text-[#26131D] border-[#F9D0E2] shadow-md hover:scale-105'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      !isNearest && isHighlighted
                        ? 'bg-white'
                        : isLofi
                        ? isNearest
                          ? 'bg-white'
                          : 'bg-zinc-900'
                        : isZeroFree
                        ? 'bg-[#EF4444]'
                        : isWarning
                        ? 'bg-[#F59E0B]'
                        : 'bg-[#10B981]'
                    }`}
                  />
                  <span className="whitespace-nowrap">{shortName}</span>
                </div>
              )}
            </div>

            {/* Nearest unshaded tag directly below pin (outside halo ring) */}
            {isNearest && !st.hasShed && (
              <NoShedMapTag
                lang={lang}
                isLofi={isLofi}
                isFullScreenView={isFullScreenView}
                compactPin
                className="mt-2.5"
              />
            )}

            {/* Always-On Slot & Time Pill Directly Below Every Other Station Pin */}
            {!isNearest && (
              <span
                className={`pointer-events-none mt-1 rounded-full font-extrabold whitespace-nowrap border ${
                  isFullScreenView
                    ? 'px-2 py-0.5 text-[10px] lg:px-2.5 lg:text-[11px]'
                    : 'px-1.5 py-0.5 text-[9px]'
                } ${
                  isLofi
                    ? 'bg-white text-zinc-900 border-dashed border-zinc-700 shadow-none'
                    : isZeroFree
                    ? 'bg-red-50/95 text-[#EF4444] border-red-200 shadow-xs'
                    : 'bg-white/95 text-[#26131D] border-[#F9D0E2] shadow-xs'
                }`}
              >
                {isFullScreenView ? (
                  isZeroFree ? (
                    `${shortName} • 0/${totalCount} ${txt(T.map.slotsWord, lang)} • ${txt(
                      T.map.busyLabel,
                      lang
                    )}`
                  ) : (
                    `${shortName} • ${freeCount}/${totalCount} ${txt(
                      T.map.slotsWord,
                      lang
                    )} • ${prox.etaMins} ${txt(T.s1.minsText, lang)}`
                  )
                ) : isZeroFree ? (
                  `0/${totalCount} ${txt(T.map.slotsWord, lang)} • ${txt(
                    T.map.busyLabel,
                    lang
                  )}`
                ) : (
                  `${freeCount}/${totalCount} ${txt(T.map.slotsWord, lang)} • ${
                    prox.etaMins
                  } ${txt(T.s1.minsText, lang)}`
                )}
              </span>
            )}
          </button>
        );
      })}

      {/* PERMANENT Floating On-Map Info Card Anchored Right Beside Highlighted Nearest Pin */}
      {nearestFreeStation && nearestMetrics && nearestCardAnchor && (
        <div
          style={nearestCardAnchor.style}
          className={`absolute z-35 ${nearestCardAnchor.transformClass} rounded-2xl transition-all duration-300 ${
            isFullScreenView
              ? 'w-[202px] lg:w-[244px] p-2 lg:p-3.5'
              : 'w-[148px] sm:w-[158px] p-2'
          } ${
            isLofi
              ? 'bg-white border-2 border-dashed border-zinc-900 shadow-none'
              : 'bg-white/96 backdrop-blur-xl border-2 border-[#10B981] ring-2 ring-[#EC4899]/35 shadow-xl'
          }`}
        >
          <div className="flex items-center justify-between gap-1">
            <span
              className={`inline-flex items-center gap-1 rounded-full font-extrabold uppercase tracking-wider ${
                isFullScreenView
                  ? 'px-2 py-0.5 text-[8.5px] lg:px-2.5 lg:text-[10px]'
                  : 'px-1.5 py-0.5 text-[8px]'
              } ${
                isLofi
                  ? 'bg-zinc-900 text-white border border-dashed border-zinc-900'
                  : 'bg-gradient-to-r from-[#10B981] to-[#EC4899] text-white'
              }`}
            >
              <Zap className="w-2.5 h-2.5 fill-current shrink-0" />
              {txt(T.map.nearestStationUpper, lang)}
            </span>
          </div>

          <h3
            className={`font-display font-bold text-[#26131D] leading-snug mt-1 ${
              isFullScreenView ? 'text-xs lg:text-base' : 'text-[10.5px] sm:text-xs'
            }`}
          >
            {txt(nearestFreeStation.name, lang)}
          </h3>

          <div className="mt-1 flex flex-wrap items-center gap-1">
            <span
              className={`inline-flex items-center rounded-full font-extrabold border ${
                isFullScreenView
                  ? 'px-2 py-0.5 text-[9.5px] lg:px-2.5 lg:text-[11px]'
                  : 'px-1.5 py-0.5 text-[9px]'
              } ${
                isLofi
                  ? 'bg-zinc-100 text-zinc-900 border-dashed border-zinc-800'
                  : 'bg-emerald-50 text-[#047857] border-emerald-200'
              }`}
            >
              {getFreeSlotsCount(nearestFreeStation)}/{nearestFreeStation.slots.length}{' '}
              {txt(T.map.slotsAvailable, lang)}
            </span>

            {!nearestFreeStation.hasShed && (
              <NoShedMapTag
                lang={lang}
                isLofi={isLofi}
                isFullScreenView={isFullScreenView}
              />
            )}
          </div>

          <div
            className={`mt-1.5 flex flex-wrap items-center justify-between gap-1 ${
              isFullScreenView ? 'lg:mt-2' : ''
            }`}
          >
            <span
              className={`font-extrabold text-[#6B525E] leading-tight ${
                isFullScreenView ? 'text-[10px] lg:text-xs' : 'text-[9px] sm:text-[9.5px]'
              }`}
            >
              🚗 {nearestMetrics.etaMins} {txt(T.map.minsToReach, lang)}
            </span>

            <button
              type="button"
              onClick={() => onSelectStation(nearestFreeStation.id)}
              className={`shrink-0 ml-auto rounded-xl font-extrabold transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 whitespace-nowrap ${
                isFullScreenView
                  ? 'px-2 py-1 text-[10px] lg:px-3 lg:py-1.5 lg:text-xs'
                  : 'px-1.5 py-0.5 text-[9.5px]'
              } ${
                isLofi
                  ? 'bg-zinc-100 text-zinc-900 border border-dashed border-zinc-900 hover:bg-zinc-900 hover:text-white'
                  : 'bg-[#FCE7F3] hover:bg-[var(--accent-pink)] text-[#BE185D] hover:text-white border border-[#F9D0E2]'
              }`}
            >
              {txt(T.s1.selectBtn, lang)}
            </button>
          </div>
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

  // Escape key support + background scroll lock while full-screen map is open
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

  return (
    <>
      <div
        className={`bg-white/92 backdrop-blur-xl rounded-3xl border p-5 sm:p-6 flex flex-col gap-4 ${
          isLofi
            ? 'border-dashed border-zinc-800 shadow-none'
            : 'border-[#F9D0E2] lux-pink-shadow'
        }`}
      >
        {/* Header with Clean Legend & Hub Count */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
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

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2.5 px-3 py-1 rounded-full bg-[#FFF6F9] border border-[#F9D0E2] text-[11px] font-bold text-[#26131D]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                {txt(T.s1.legendFree, lang)}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                {txt(T.s1.legendCheck, lang)}
              </span>
            </div>

            <span className="px-3 py-1 rounded-full bg-[#FCE7F3] text-[#BE185D] text-xs font-bold">
              {stations.length} {txt(T.s1.hubsCount, lang)}
            </span>
          </div>
        </div>

        {/* Interactive Jaipur Map Canvas + Bottom Nearest Charger Bar */}
        <div
          className={`rounded-2xl border overflow-hidden flex flex-col ${
            isLofi
              ? 'border-dashed border-zinc-800 bg-zinc-100'
              : 'border-[#F9D0E2] bg-gradient-to-br from-[#FFF5F8] via-[#FCE8F0]/55 to-[#FFF9FB]'
          }`}
        >
          <div className="relative w-full aspect-[4/3] min-h-[435px]">
            {/* Top Bar Inside Embedded Map: Change Current Location (Left) + Full Screen Toggle (Right) */}
            <div className="pointer-events-none absolute top-2.5 inset-x-2.5 z-30 flex items-start justify-between gap-2">
              <div className="pointer-events-auto min-w-0 max-w-[calc(100%-8.75rem)] sm:max-w-[calc(100%-10.25rem)]">
                <LocationPresetPills
                  userLocationId={userLocationId}
                  onChangeUserLocation={onChangeUserLocation}
                  lang={lang}
                  isLofi={isLofi}
                  compact
                  labelText={txt(T.map.changeCurrentLocation, lang)}
                />
              </div>

              <button
                type="button"
                onClick={() => setIsFullScreen(true)}
                className={`pointer-events-auto shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 whitespace-nowrap ${
                  isLofi
                    ? 'bg-white text-zinc-900 border-2 border-dashed border-zinc-900 shadow-none hover:bg-zinc-900 hover:text-white'
                    : 'bg-white/95 hover:bg-[var(--accent-pink)] text-[#BE185D] hover:text-white border border-[#F9D0E2] shadow-md'
                }`}
              >
                <span>⛶ {txt(T.map.fullScreenMap, lang)}</span>
              </button>
            </div>

            <JaipurMapCanvas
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

          {/* Bottom Docked Frosted "Nearest Free Charger" Bar */}
          <div
            className={`backdrop-blur-md border-t px-4 py-3 flex flex-wrap items-center justify-between gap-3 z-20 ${
              isLofi
                ? 'bg-white border-dashed border-zinc-800'
                : 'bg-white/92 border-[#F9D0E2]'
            }`}
          >
            {nearestFreeStation && nearestMetrics ? (
              <>
                <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm">
                  <span className="inline-flex items-center gap-1 font-extrabold text-[#047857]">
                    <Zap className="w-3.5 h-3.5 fill-[#10B981] text-[#10B981]" />
                    {txt(T.map.nearestFreeCharger, lang)}
                  </span>
                  <span className="font-bold text-[#26131D]">
                    {txt(nearestFreeStation.name, lang)}
                  </span>
                  <span className="text-[#6B525E] font-medium">
                    • {nearestMetrics.etaMins} {txt(T.map.minsToReach, lang)} ({nearestMetrics.distanceKm}{' '}
                    km) •{' '}
                    <strong className="text-[#047857]">
                      {getFreeSlotsCount(nearestFreeStation)}/{nearestFreeStation.slots.length}{' '}
                      {txt(T.map.slotsAvailable, lang)}
                    </strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleBookNearestAndClose(nearestFreeStation.id)}
                  className="shrink-0 px-4 py-2 rounded-xl bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] text-white text-xs sm:text-sm font-bold shadow-sm cursor-pointer transition focus-visible:ring-2 focus-visible:ring-pink-400"
                >
                  {txt(T.map.bookNearest, lang)}
                </button>
              </>
            ) : (
              <p className="text-xs font-bold text-[#6B525E]">{txt(T.map.noFreeHub, lang)}</p>
            )}
          </div>
        </div>
      </div>

      {/* Full-Screen Viewport Overlay (Portaled to body so sticky/backdrop-filter never traps fixed inset-0) */}
      {isFullScreen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-fidelity={fidelity}
            className="print:hidden fixed inset-0 z-50 bg-[#FFF6F9]"
            role="dialog"
            aria-modal="true"
            aria-label={txt(T.map.fullScreenMap, lang)}
          >
            <div
              className={`wireframe-page w-full h-full flex flex-col ${
                isLofi
                  ? 'bg-zinc-100'
                  : 'bg-gradient-to-br from-[#FFF6F9] via-[#FCE8F0]/50 to-[#FFF9FB]'
              }`}
            >
              {/* Slim Frosted-White Floating Top Header Strip */}
              <div className="px-3 sm:px-5 pt-2.5 pb-1.5 z-40 shrink-0">
                <div
                  className={`mx-auto max-w-[1440px] rounded-2xl xl:rounded-full px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 ${
                    isLofi
                      ? 'bg-white border-2 border-dashed border-zinc-900 shadow-none'
                      : 'bg-white/92 backdrop-blur-xl border border-[#F9D0E2] lux-pink-shadow'
                  }`}
                >
                  {/* 1-Line Live Summary Readable From Back of Room */}
                  <div className="min-w-0 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] sm:text-xs font-bold text-[#26131D]">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-extrabold ${
                        isLofi
                          ? 'bg-zinc-900 text-white'
                          : 'bg-[#26131D] text-white'
                      }`}
                    >
                      📍 {txt(T.map.currentShort, lang)}: {txt(userLoc.label, lang)}
                    </span>

                    <span className="text-[#6B525E]" aria-hidden="true">
                      →
                    </span>

                    {nearestFreeStation && nearestMetrics ? (
                      <>
                        <span
                          className={`inline-flex items-center gap-1 font-extrabold ${
                            isLofi ? 'text-zinc-900' : 'text-[#047857]'
                          }`}
                        >
                          <Zap className="w-3.5 h-3.5 fill-current shrink-0" />
                          {txt(T.map.nearest, lang)}: {txt(nearestFreeStation.name, lang)}
                        </span>
                        <span className="text-[#6B525E]">•</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                            isLofi
                              ? 'bg-zinc-100 text-zinc-900 border border-dashed border-zinc-800'
                              : 'bg-emerald-50 text-[#047857] border border-emerald-200'
                          }`}
                        >
                          {getFreeSlotsCount(nearestFreeStation)}/{nearestFreeStation.slots.length}{' '}
                          {txt(T.map.slotsAvailable, lang)}
                        </span>
                        <span className="text-[#6B525E]">•</span>
                        <span className="font-extrabold text-[#BE185D]">
                          {nearestMetrics.etaMins} {txt(T.map.minsToReach, lang)}
                        </span>
                      </>
                    ) : (
                      <span className="text-[#6B525E] font-bold">{txt(T.map.noFreeHub, lang)}</span>
                    )}
                  </div>

                  {/* Change Location Pills + Prominent Exit Full Screen Button */}
                  <div className="flex flex-wrap items-center gap-2 ml-auto">
                    <LocationPresetPills
                      userLocationId={userLocationId}
                      onChangeUserLocation={onChangeUserLocation}
                      lang={lang}
                      isLofi={isLofi}
                      labelText={txt(T.map.changeLocationShort, lang)}
                    />

                    <button
                      type="button"
                      onClick={() => setIsFullScreen(false)}
                      className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 whitespace-nowrap ${
                        isLofi
                          ? 'bg-zinc-900 text-white border-2 border-dashed border-zinc-900 shadow-none hover:bg-zinc-700'
                          : 'bg-[#26131D] hover:bg-[var(--accent-pink)] text-white shadow-md'
                      }`}
                    >
                      <span>✕ {txt(T.map.exitFullScreen, lang)}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Generous Aspect-Locked Jaipur Map Stage */}
              <div
                className="flex-1 min-h-0 w-full px-3 sm:px-6 pb-4 flex items-center justify-center overflow-hidden"
                style={{ containerType: 'size' }}
              >
                <div
                  className={`relative aspect-[4/3] max-w-full max-h-full rounded-3xl overflow-hidden ${
                    isLofi
                      ? 'border-2 border-dashed border-zinc-900 bg-zinc-50'
                      : 'border border-[#F9D0E2] bg-gradient-to-br from-[#FFF5F8] via-[#FCE8F0]/60 to-[#FFF9FB] lux-pink-shadow'
                  }`}
                  style={{ width: 'min(100cqw, calc(100cqh * 4 / 3))' }}
                >
                  <JaipurMapCanvas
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
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
