import type { PersistedAppState, UserPreferences } from '../types';
import { INITIAL_STATIONS } from '../data/stations';

const STORAGE_KEY = 'evplugin_jaipur_v3';
const CURRENT_SCHEMA_VERSION = 3;

export const DEFAULT_PREFS: UserPreferences = {
  vehicleId: 'curvv',
  targetPercent: 80,
  textSize: 'large', // Projector default: 18px
  pinkShade: 'blossom',
};

export function createDefaultState(): PersistedAppState {
  return {
    version: CURRENT_SCHEMA_VERSION,
    session: null,
    fidelity: 'hifi',
    condition: 'normal',
    lang: 'en',
    screen: 1,
    selectedStationId: 'wtp',
    selectedSlotId: 'wtp-1',
    prefs: { ...DEFAULT_PREFS },
    stations: INITIAL_STATIONS,
    activeCharge: null,
    lastBill: null,
  };
}

export function loadAppState(): PersistedAppState {
  const fallback = createDefaultState();
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    if (!parsed || parsed.version !== CURRENT_SCHEMA_VERSION) {
      return fallback;
    }

    const rawStations =
      Array.isArray(parsed.stations) && parsed.stations.length === INITIAL_STATIONS.length
        ? parsed.stations
        : fallback.stations;

    const validStations = rawStations.map((st) => {
      const initMatch = INITIAL_STATIONS.find((init) => init.id === st.id);
      return {
        ...st,
        hasShed: initMatch ? initMatch.hasShed : Boolean(st.hasShed),
      };
    });

    const screenVal =
      parsed.screen === 1 || parsed.screen === 2 || parsed.screen === 3 || parsed.screen === 4
        ? parsed.screen
        : 1;

    return {
      version: CURRENT_SCHEMA_VERSION,
      session:
        parsed.session && typeof parsed.session.name === 'string'
          ? parsed.session
          : null,
      fidelity: parsed.fidelity === 'lofi' ? 'lofi' : 'hifi',
      condition: parsed.condition === 'hot' ? 'hot' : 'normal',
      lang: parsed.lang === 'hi' ? 'hi' : 'en',
      screen: screenVal,
      selectedStationId:
        typeof parsed.selectedStationId === 'string' ? parsed.selectedStationId : 'wtp',
      selectedSlotId:
        typeof parsed.selectedSlotId === 'string' ? parsed.selectedSlotId : 'wtp-1',
      prefs: {
        ...DEFAULT_PREFS,
        ...(parsed.prefs || {}),
      },
      stations: validStations,
      activeCharge: parsed.activeCharge ?? null,
      lastBill: parsed.lastBill ?? null,
    };
  } catch {
    return fallback;
  }
}

export function saveAppState(state: PersistedAppState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully ignore Safari private mode or QuotaExceededError
  }
}

export function resetAllState(): PersistedAppState {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // ignore
  }
  return createDefaultState();
}
