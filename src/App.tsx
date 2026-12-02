import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ActiveCharge,
  BillReceipt,
  FilterMode,
  PinkShadeId,
  ScreenId,
  SlotReportReason,
  ToastItem,
  UpiApp,
  UserPreferences,
  UserSession,
} from './types';
import { getVehicleById } from './data/vehicles';
import { T, txt } from './data/translations';
import {
  computeSessionFinancials,
  getFirstFreeSlot,
  getFreeSlotsCount,
} from './utils/chargingMath';
import { createDefaultState, loadAppState, resetAllState, saveAppState } from './utils/storage';
import { Navbar } from './components/Navbar';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { DemoDrawer } from './components/DemoDrawer';
import { HeroBanner } from './components/HeroVideoBackground';
import { RoleSelectModal, type ChargingRoleId } from './components/RoleSelectModal';
import { StationList } from './components/StationList';
import {
  findNearestFreeStation,
  JaipurMapSVG,
  type UserLocationId,
} from './components/JaipurMapSVG';
import { StationDetail } from './components/StationDetail';
import { PayAndStart } from './components/PayAndStart';
import { LiveStatusAndInvoice } from './components/LiveStatusAndInvoice';
import { ToastContainer } from './components/ToastContainer';

const ROLE_STORAGE_KEY = 'evplugin_jaipur_role_v1';

function loadSavedRole(): ChargingRoleId | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(ROLE_STORAGE_KEY);
    if (raw === 'personal' || raw === 'fleet' || raw === 'highway' || raw === 'senior') {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

function persistSavedRole(role: ChargingRoleId | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (role) {
      window.localStorage.setItem(ROLE_STORAGE_KEY, role);
    } else {
      window.localStorage.removeItem(ROLE_STORAGE_KEY);
    }
  } catch {
    // ignore storage restrictions
  }
}

const SHADE_COLORS: Record<PinkShadeId, { primary: string; hover: string }> = {
  blossom: { primary: '#ec4899', hover: '#db2777' },
  rose: { primary: '#f43f5e', hover: '#e11d48' },
  lotus: { primary: '#db2777', hover: '#be185d' },
};

export function App() {
  const [appState, setAppState] = useState(loadAppState);
  const [selectedRole, setSelectedRole] = useState<ChargingRoleId | null>(loadSavedRole);
  const [roleModalOpen, setRoleModalOpen] = useState<boolean>(
    () => !loadSavedRole() || !loadAppState().session
  );
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

  // Screen 1 local ephemeral search/filter/hover/location state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>(() =>
    loadSavedRole() === 'highway' ? 'highway' : 'all'
  );
  const [hoveredStationId, setHoveredStationId] = useState<string | null>(null);
  const [userLocationId, setUserLocationId] = useState<UserLocationId>('wtp');

  // Blob URLs stored ONLY in React state (never overflow localStorage!) & safely revoked
  const [customHeroMedia, setCustomHeroMedia] = useState<{
    url: string;
    kind: 'image' | 'video';
  } | null>(null);
  const [customPhotoUrls, setCustomPhotoUrls] = useState<Record<string, string>>({});
  const objectUrlsRef = useRef<{ video: string | null; photos: Record<string, string> }>({
    video: null,
    photos: {},
  });

  // Toast stack with timeout cleanup
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimersRef = useRef<Record<string, number>>({});

  const {
    session,
    fidelity,
    condition,
    lang,
    screen,
    selectedStationId,
    selectedSlotId,
    prefs,
    stations,
    activeCharge,
    lastBill,
  } = appState;

  const selectedStation =
    stations.find((s) => s.id === selectedStationId) ?? stations[0];
  const alternativeStation =
    selectedStation.id === 'wtp'
      ? stations.find((s) => s.id === 'c-scheme') ?? stations[0]
      : stations.find((s) => s.id === 'wtp') ?? stations[0];
  const vehicle = getVehicleById(prefs.vehicleId);

  const dismissToast = useCallback((id: string) => {
    if (toastTimersRef.current[id]) {
      window.clearTimeout(toastTimersRef.current[id]);
      delete toastTimersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'pink') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      toastTimersRef.current[id] = window.setTimeout(() => {
        dismissToast(id);
      }, 3000);
    },
    [dismissToast]
  );

  // Clean up all timers and created Blob URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(toastTimersRef.current).forEach((timerId) => window.clearTimeout(timerId));
      if (objectUrlsRef.current.video) {
        URL.revokeObjectURL(objectUrlsRef.current.video);
      }
      Object.values(objectUrlsRef.current.photos).forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, []);

  // Persist app state cleanly
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  // Apply root html font-size (16px Normal | 18px Large default | 20px Extra Large), lang, and --accent-pink
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.style.fontSize =
      prefs.textSize === 'normal' ? '16px' : prefs.textSize === 'xlarge' ? '20px' : '18px';
    const colors = SHADE_COLORS[prefs.pinkShade] ?? SHADE_COLORS.blossom;
    root.style.setProperty('--accent-pink', colors.primary);
    root.style.setProperty('--accent-pink-hover', colors.hover);
  }, [lang, prefs.textSize, prefs.pinkShade]);

  // Live charging progress ticker every 2s (auto-stops cleanly at targetPercent)
  const isChargingActive = Boolean(activeCharge);
  useEffect(() => {
    if (!isChargingActive) return;
    const intervalId = window.setInterval(() => {
      setAppState((prev) => {
        if (!prev.activeCharge) return prev;
        if (prev.activeCharge.currentPercent >= prev.activeCharge.targetPercent) {
          return prev;
        }
        const nextPct = Math.min(
          prev.activeCharge.targetPercent,
          prev.activeCharge.currentPercent + 2
        );
        return {
          ...prev,
          activeCharge: {
            ...prev.activeCharge,
            currentPercent: nextPct,
          },
        };
      });
    }, 2000);

    return () => window.clearInterval(intervalId);
  }, [isChargingActive]);

  const navigateScreen = (nextScreen: ScreenId) => {
    setAppState((prev) => ({ ...prev, screen: nextScreen }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRole = (role: ChargingRoleId) => {
    persistSavedRole(role);
    setSelectedRole(role);
    setRoleModalOpen(false);

    const nextSession: UserSession =
      role === 'fleet'
        ? {
            name: 'Rajesh Kumar',
            phone: '+91 98290 77402',
            plateNumber: 'RJ-14 TA 0402',
            driverType: 'fleet',
            vehicleId: 'cab',
          }
        : {
            name: 'Aarav Sharma',
            phone: '+91 98290 14021',
            plateNumber: 'RJ-14 EV 4021',
            driverType: 'personal',
            vehicleId: 'curvv',
          };

    setFilterMode(role === 'highway' ? 'highway' : 'all');

    setAppState((prev) => {
      const nh48 = prev.stations.find((s) => s.id === 'nh48');
      const nh48Slot = nh48 ? getFirstFreeSlot(nh48) : null;
      return {
        ...prev,
        session: nextSession,
        selectedStationId: role === 'highway' && nh48 ? 'nh48' : prev.selectedStationId,
        selectedSlotId:
          role === 'highway' && nh48Slot ? nh48Slot.id : prev.selectedSlotId,
        prefs: {
          ...prev.prefs,
          vehicleId: nextSession.vehicleId,
          textSize: role === 'senior' ? 'xlarge' : 'large',
        },
      };
    });

    addToast(`${txt(T.roleModal.cards[role].pill, lang)} — ${txt(T.toasts.roleReady, lang)}`, 'emerald');
  };

  const handleOtpModalSuccess = (nextSession: UserSession) => {
    persistSavedRole('personal');
    setSelectedRole('personal');
    setRoleModalOpen(false);
    setFilterMode('all');
    setAppState((prev) => ({
      ...prev,
      session: nextSession,
      screen: 1,
      prefs: {
        ...prev.prefs,
        vehicleId: nextSession.vehicleId,
      },
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    addToast(txt(T.toasts.signedIn, lang), 'emerald');
  };

  const handleLogout = () => {
    persistSavedRole(null);
    setSelectedRole(null);
    setAppState((prev) => ({ ...prev, session: null }));
    setRoleModalOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    addToast(txt(T.toasts.loggedOut, lang), 'pink');
  };

  const handleUploadHeroMedia = (file: File) => {
    if (objectUrlsRef.current.video) {
      URL.revokeObjectURL(objectUrlsRef.current.video);
    }
    const nextUrl = URL.createObjectURL(file);
    objectUrlsRef.current.video = nextUrl;
    const kind = file.type.startsWith('video/') ? 'video' : 'image';
    setCustomHeroMedia({ url: nextUrl, kind });
    addToast(txt(T.toasts.videoUploaded, lang), 'emerald');
  };

  const handleUploadPhotoFile = (photoId: string, file: File) => {
    const prevUrl = objectUrlsRef.current.photos[photoId];
    if (prevUrl) {
      URL.revokeObjectURL(prevUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    objectUrlsRef.current.photos[photoId] = nextUrl;
    setCustomPhotoUrls((prev) => ({
      ...prev,
      [photoId]: nextUrl,
    }));
    addToast(txt(T.toasts.photoUploaded, lang), 'emerald');
  };

  const handleFocusStation = (id: string) => {
    setAppState((prev) => {
      const target = prev.stations.find((s) => s.id === id);
      const firstFree = target ? getFirstFreeSlot(target) : null;
      return {
        ...prev,
        selectedStationId: id,
        selectedSlotId: firstFree ? firstFree.id : prev.selectedSlotId,
      };
    });
  };

  const handleSelectStationAndOpen = (id: string) => {
    setAppState((prev) => {
      const target = prev.stations.find((s) => s.id === id);
      const firstFree = target ? getFirstFreeSlot(target) : null;
      return {
        ...prev,
        selectedStationId: id,
        selectedSlotId: firstFree ? firstFree.id : prev.selectedSlotId,
        screen: 2,
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReportSlot = (slotId: string, reason: SlotReportReason) => {
    setAppState((prev) => {
      let nextSelectedSlotId = prev.selectedSlotId;
      const updatedStations = prev.stations.map((st) => {
        if (st.id !== prev.selectedStationId) return st;
        const nextSlots = st.slots.map((slot) =>
          slot.id === slotId ? { ...slot, status: reason } : slot
        );
        const nextFreeSlot = nextSlots.find((s) => s.status === 'free');
        if (nextFreeSlot) {
          nextSelectedSlotId = nextFreeSlot.id;
        }
        const remainingFree = nextSlots.filter((s) => s.status === 'free').length;
        return {
          ...st,
          surePercent: Math.max(45, st.surePercent - 20),
          isCheckOnArrival: remainingFree <= 1 || st.isCheckOnArrival,
          slots: nextSlots,
        };
      });
      return {
        ...prev,
        selectedSlotId: nextSelectedSlotId,
        stations: updatedStations,
      };
    });
    addToast(txt(T.toasts.slotBlocked, lang), 'amber');
  };

  const handleAddStationReview = (
    targetStationId: string,
    stars: number,
    commentText: string,
    tags: string[]
  ) => {
    setAppState((prev) => {
      const usedVehicle = getVehicleById(prev.prefs.vehicleId);
      const driverName = prev.session?.name ?? 'Jaipur EV Driver';
      const plate = prev.session?.plateNumber ?? 'RJ-14 EV';
      const newReview = {
        id: `rev-${Date.now()}`,
        author: driverName,
        carModel: `${usedVehicle.name} (${plate})`,
        dateLabel: { en: 'Just now', hi: 'अभी' },
        stars,
        tags,
        comment: { en: commentText, hi: commentText },
      };

      const nextStations = prev.stations.map((st) => {
        if (st.id !== targetStationId) return st;
        const nextCount = st.reviewCount + 1;
        const nextRating = Number(
          ((st.rating * st.reviewCount + stars) / nextCount).toFixed(1)
        );
        return {
          ...st,
          reviewCount: nextCount,
          rating: Math.min(5, Math.max(1, nextRating)),
          reviews: [newReview, ...st.reviews],
        };
      });

      return { ...prev, stations: nextStations };
    });
    addToast(txt(T.toasts.reviewAdded, lang), 'emerald');
  };

  const handleStartCharging = (params: {
    upiApp: UpiApp;
    passOptedIn: boolean;
  }) => {
    setAppState((prev) => {
      const hub = prev.stations.find((s) => s.id === prev.selectedStationId) ?? prev.stations[0];
      const slot =
        hub.slots.find((s) => s.id === prev.selectedSlotId && s.status === 'free') ??
        getFirstFreeSlot(hub);
      const activeVehicle = getVehicleById(prev.prefs.vehicleId);
      const startPct = 18;
      const nextActive: ActiveCharge = {
        stationId: hub.id,
        slotId: slot.id,
        slotNumber: slot.slotNumber,
        slotCode: slot.code,
        vehicleId: prev.prefs.vehicleId,
        carName: activeVehicle.name,
        plateNumber: prev.session?.plateNumber ?? 'RJ-14 EV 4021',
        startPercent: startPct,
        currentPercent: Math.min(prev.prefs.targetPercent, startPct + 2),
        targetPercent: prev.prefs.targetPercent,
        passOptedIn: params.passOptedIn,
        upiApp: params.upiApp,
        driverType: prev.session?.driverType ?? 'personal',
        startedAtIso: new Date().toISOString(),
      };
      return {
        ...prev,
        activeCharge: nextActive,
        screen: 4,
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFastForward = () => {
    setAppState((prev) => {
      if (!prev.activeCharge) return prev;
      const nextPct = Math.min(
        prev.activeCharge.targetPercent,
        prev.activeCharge.currentPercent + 20
      );
      return {
        ...prev,
        activeCharge: {
          ...prev.activeCharge,
          currentPercent: nextPct,
        },
      };
    });
  };

  const handleStopAndPay = () => {
    setAppState((prev) => {
      const charge = prev.activeCharge;
      if (!charge) return prev;
      const hub = prev.stations.find((s) => s.id === charge.stationId) ?? prev.stations[0];
      const usedVehicle = getVehicleById(charge.vehicleId);
      const financials = computeSessionFinancials(
        usedVehicle,
        hub.ratePerUnit,
        charge.startPercent,
        charge.currentPercent,
        prev.condition,
        charge.passOptedIn
      );

      const now = new Date();
      const startDt = new Date(now.getTime() - financials.minsNeeded * 60000);
      const fmtTime = (d: Date) =>
        d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

      const upiLabel =
        charge.upiApp === 'gpay'
          ? 'Google Pay (Instant Settlement)'
          : charge.upiApp === 'phonepe'
          ? 'PhonePe (Instant Settlement)'
          : 'Paytm (Instant Settlement)';

      const bill: BillReceipt = {
        id: `EVJ-2026-${String(Math.floor(10000 + Math.random() * 89999))}`,
        upiRef:
          charge.driverType === 'fleet'
            ? 'FLEET-JP-402'
            : `UPI${Math.floor(100000000000 + Math.random() * 899999999999)}`,
        stationId: hub.id,
        stationName: hub.name,
        stationArea: hub.area,
        carName: charge.carName,
        plateNumber: charge.plateNumber,
        slotNumber: charge.slotNumber,
        startPercent: charge.startPercent,
        endPercent: charge.currentPercent,
        ratePerUnit: hub.ratePerUnit,
        unitsAdded: financials.unitsAdded,
        energyBaseInr: financials.energyBaseInr,
        passDiscountInr: financials.passDiscountInr,
        gstInr: financials.gstInr,
        totalInr: financials.totalInr,
        passApplied: charge.passOptedIn,
        durationMins: financials.minsNeeded,
        timeWindow: `${fmtTime(startDt)} – ${fmtTime(now)}`,
        rangeAddedKm: financials.rangeAddedKm,
        petrolSavedInr: financials.petrolSavedInr,
        co2SavedKg: financials.co2SavedKg,
        rewardPoints: financials.rewardPoints,
        driverType: charge.driverType,
        paymentLabel:
          charge.driverType === 'fleet'
            ? { en: 'Company Fleet (#JP-402)', hi: 'कंपनी फ़्लीट (#JP-402)' }
            : { en: upiLabel, hi: upiLabel },
      };

      return {
        ...prev,
        activeCharge: null,
        lastBill: bill,
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    addToast(txt(T.toasts.chargingDone, lang), 'emerald');
  };

  const handleShareWhatsApp = (summaryText: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summaryText).catch(() => {});
    }
    addToast(txt(T.toasts.whatsappCopied, lang), 'emerald');
  };

  const handleResetDemo = () => {
    if (objectUrlsRef.current.video) {
      URL.revokeObjectURL(objectUrlsRef.current.video);
      objectUrlsRef.current.video = null;
    }
    Object.values(objectUrlsRef.current.photos).forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current.photos = {};
    setCustomHeroMedia(null);
    setCustomPhotoUrls({});
    setSearchQuery('');
    setFilterMode('all');
    setUserLocationId('wtp');
    persistSavedRole(null);
    setSelectedRole(null);

    const fresh = resetAllState();
    setAppState({ ...fresh, ...createDefaultState() });
    setRoleModalOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    addToast(txt(T.toasts.demoReset, lang), 'pink');
  };

  // Filter Jaipur stations cleanly on Screen 1
  const filteredStations = stations.filter((st) => {
    if (filterMode === 'freeNow' && (getFreeSlotsCount(st) === 0 || st.isCheckOnArrival)) {
      return false;
    }
    if (filterMode === 'highway' && !st.isHighwayStop) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${st.name.en} ${st.name.hi} ${st.area.en} ${st.area.hi}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  const nearestFreeStation = findNearestFreeStation(
    filteredStations,
    userLocationId,
    condition
  );

  const handleChangeUserLocation = (nextLocId: UserLocationId) => {
    setUserLocationId(nextLocId);
    const nextNearest = findNearestFreeStation(filteredStations, nextLocId, condition);
    if (nextNearest) {
      handleFocusStation(nextNearest.id);
    }
  };

  const activeSlot =
    selectedStation.slots.find((s) => s.id === selectedSlotId && s.status === 'free') ??
    getFirstFreeSlot(selectedStation);

  return (
    <div
      data-fidelity={fidelity}
      className={`wireframe-page min-h-screen overflow-x-clip text-[#26131D] flex flex-col ${
        screen === 1 && fidelity !== 'lofi' ? 'bg-transparent' : 'bg-[#FFF6F9]'
      }`}
    >
      <Navbar
        screen={screen}
        onSelectScreen={navigateScreen}
        selectedRole={selectedRole}
        onOpenRoleSelect={() => setRoleModalOpen(true)}
        lang={lang}
        onSetLang={(nextLang) => setAppState((prev) => ({ ...prev, lang: nextLang }))}
        onOpenCustomize={() => {
          setDemoOpen(false);
          setCustomizeOpen(true);
        }}
        onOpenDemo={() => {
          setCustomizeOpen(false);
          setDemoOpen(true);
        }}
        onLogout={handleLogout}
      />

      <main className="flex-1 w-full">
        {screen === 1 && (
          <div className="max-w-[1360px] mx-auto px-6 lg:px-8 py-8 space-y-8">
            <HeroBanner
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filterMode={filterMode}
              onFilterChange={setFilterMode}
              customMediaUrl={customHeroMedia?.url ?? null}
              customMediaKind={customHeroMedia?.kind ?? null}
              onSelectMediaFile={handleUploadHeroMedia}
              lang={lang}
              fidelity={fidelity}
            />

            {/* 58 / 42 Frosted Glass Station List & Synced Map */}
            <div className="relative z-10 animate-fadeIn grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              <div className="lg:col-span-7">
                <StationList
                  stations={filteredStations}
                  searchQuery={searchQuery}
                  onResetFilters={() => {
                    setSearchQuery('');
                    setFilterMode('all');
                  }}
                  userLocationId={userLocationId}
                  nearestFreeStationId={nearestFreeStation?.id ?? null}
                  selectedStationId={selectedStationId}
                  hoveredStationId={hoveredStationId}
                  onHoverStation={setHoveredStationId}
                  onSelectStationAndOpen={handleSelectStationAndOpen}
                  condition={condition}
                  lang={lang}
                  fidelity={fidelity}
                />
              </div>

              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <JaipurMapSVG
                  stations={filteredStations}
                  userLocationId={userLocationId}
                  onChangeUserLocation={handleChangeUserLocation}
                  nearestFreeStation={nearestFreeStation}
                  selectedStationId={selectedStationId}
                  hoveredStationId={hoveredStationId}
                  onSelectStation={handleSelectStationAndOpen}
                  onHoverStation={setHoveredStationId}
                  onBookNearest={handleSelectStationAndOpen}
                  condition={condition}
                  lang={lang}
                  fidelity={fidelity}
                />
              </div>
            </div>
          </div>
        )}

        {screen === 2 && (
          <StationDetail
            station={selectedStation}
            alternativeStation={alternativeStation}
            vehicle={vehicle}
            targetPercent={prefs.targetPercent}
            onChangeTargetPercent={(val) =>
              setAppState((prev) => ({
                ...prev,
                prefs: { ...prev.prefs, targetPercent: val },
              }))
            }
            selectedSlotId={activeSlot.id}
            onSelectSlot={(slotId) =>
              setAppState((prev) => ({ ...prev, selectedSlotId: slotId }))
            }
            condition={condition}
            lang={lang}
            fidelity={fidelity}
            customPhotos={customPhotoUrls}
            onUploadPhotoFile={handleUploadPhotoFile}
            onReportSlot={handleReportSlot}
            onSwitchStation={(nextId) => {
              handleFocusStation(nextId);
              addToast(txt(T.toasts.switchedHub, lang), 'emerald');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAddReview={(stars, commentText, tags) =>
              handleAddStationReview(selectedStation.id, stars, commentText, tags)
            }
            onBackAll={() => navigateScreen(1)}
            onHoldAndPay={() => navigateScreen(3)}
          />
        )}

        {screen === 3 && (
          <PayAndStart
            station={selectedStation}
            slotNumber={activeSlot.slotNumber}
            vehicle={vehicle}
            targetPercent={prefs.targetPercent}
            driverType={session?.driverType ?? 'personal'}
            condition={condition}
            lang={lang}
            fidelity={fidelity}
            onBackDetails={() => navigateScreen(2)}
            onCopyUpiId={() => addToast(txt(T.toasts.upiCopied, lang), 'emerald')}
            onStartCharging={handleStartCharging}
          />
        )}

        {screen === 4 && (
          <LiveStatusAndInvoice
            activeCharge={activeCharge}
            lastBill={lastBill}
            station={
              stations.find((s) => s.id === (activeCharge?.stationId ?? lastBill?.stationId)) ??
              selectedStation
            }
            vehicle={
              getVehicleById(activeCharge?.vehicleId ?? prefs.vehicleId)
            }
            condition={condition}
            lang={lang}
            onFastForward={handleFastForward}
            onStopAndPay={handleStopAndPay}
            onShareWhatsApp={handleShareWhatsApp}
            onSaveFacilityReview={(stationId, stars, tags, commentText) =>
              handleAddStationReview(stationId, stars, commentText, tags)
            }
            onBackStations={() => navigateScreen(1)}
            onGoStations={() => navigateScreen(1)}
          />
        )}
      </main>

      <CustomizeDrawer
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        lang={lang}
        prefs={prefs}
        onUpdatePrefs={(nextPrefs: UserPreferences) =>
          setAppState((prev) => ({ ...prev, prefs: nextPrefs }))
        }
      />

      <DemoDrawer
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        lang={lang}
        fidelity={fidelity}
        onSetFidelity={(nextFidelity) =>
          setAppState((prev) => ({ ...prev, fidelity: nextFidelity }))
        }
        condition={condition}
        onSetCondition={(nextCondition) =>
          setAppState((prev) => ({ ...prev, condition: nextCondition }))
        }
        onSwitchToLogin={handleLogout}
        onResetDemo={handleResetDemo}
      />

      <RoleSelectModal
        open={roleModalOpen}
        canDismiss={Boolean(selectedRole && session)}
        selectedRole={selectedRole}
        lang={lang}
        onSetLang={(nextLang) => setAppState((prev) => ({ ...prev, lang: nextLang }))}
        onSelectRole={handleSelectRole}
        onOtpSuccess={handleOtpModalSuccess}
        onClose={() => setRoleModalOpen(false)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
