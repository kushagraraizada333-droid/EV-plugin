export type FidelityMode = 'hifi' | 'lofi';
export type DriverType = 'personal' | 'fleet';
export type Language = 'en' | 'hi';
export type ConditionMode = 'normal' | 'hot';
export type ScreenId = 1 | 2 | 3 | 4;
export type FilterMode = 'all' | 'freeNow' | 'highway';

export type VehicleId = 'curvv' | 'nexon' | 'windsor' | 'punch' | 'cab';
export type TextSizeScale = 'normal' | 'large' | 'xlarge';
export type PinkShadeId = 'blossom' | 'rose' | 'lotus';

export type SlotStatus = 'free' | 'inUse' | 'blocked' | 'broken';
export type ShadeType = 'basement' | 'roof' | 'openSun';
export type UpiApp = 'gpay' | 'phonepe' | 'paytm';
export type SlotReportReason = 'blocked' | 'broken';

export interface LocalizedText {
  en: string;
  hi: string;
}

export interface UserSession {
  name: string;
  phone: string;
  plateNumber: string;
  driverType: DriverType;
  vehicleId: VehicleId;
}

export interface UserPreferences {
  vehicleId: VehicleId;
  targetPercent: number;
  textSize: TextSizeScale;
  pinkShade: PinkShadeId;
}

export interface VehicleProfile {
  id: VehicleId;
  name: string;
  usableKwh: number;
  realRangeKm: number;
  isFleetDefault: boolean;
}

export interface StationPhotoItem {
  id: string;
  url: string;
  label: LocalizedText;
  caption: LocalizedText;
  badgeText?: LocalizedText;
  sceneKind: 'bays' | 'cafe' | 'washrooms';
}

export interface DriverReview {
  id: string;
  author: string;
  carModel: string;
  dateLabel: LocalizedText;
  stars: number;
  tags: string[];
  comment: LocalizedText;
}

export interface ChargingSlot {
  id: string;
  slotNumber: number;
  code: string;
  status: SlotStatus;
  minsLeft?: number;
}

export interface Station {
  id: string;
  name: LocalizedText;
  area: LocalizedText;
  distanceKm: number;
  etaMins: number;
  mapX: number;
  mapY: number;
  isHighwayStop: boolean;
  rating: number;
  reviewCount: number;
  surePercent: number;
  isCheckOnArrival: boolean;
  howWeKnow: LocalizedText;
  arrivalWarning?: LocalizedText;
  hasShed: boolean;
  shade: ShadeType;
  hasAcLounge: boolean;
  hasWashrooms: boolean;
  hasCafe: boolean;
  ratePerUnit: number;
  photos: StationPhotoItem[];
  reviews: DriverReview[];
  slots: ChargingSlot[];
}

export interface SessionFinancials {
  pctGain: number;
  unitsAdded: number;
  minsNeeded: number;
  energyBaseInr: number;
  passDiscountInr: number;
  taxableAmountInr: number;
  gstInr: number;
  totalInr: number;
  rangeAddedKm: number;
  petrolSavedInr: number;
  co2SavedKg: number;
  rewardPoints: number;
}

export interface ActiveCharge {
  stationId: string;
  slotId: string;
  slotNumber: number;
  slotCode: string;
  vehicleId: VehicleId;
  carName: string;
  plateNumber: string;
  startPercent: number;
  currentPercent: number;
  targetPercent: number;
  passOptedIn: boolean;
  upiApp: UpiApp;
  driverType: DriverType;
  startedAtIso: string;
}

export interface BillReceipt {
  id: string;
  upiRef: string;
  stationId: string;
  stationName: LocalizedText;
  stationArea: LocalizedText;
  carName: string;
  plateNumber: string;
  slotNumber: number;
  startPercent: number;
  endPercent: number;
  ratePerUnit: number;
  unitsAdded: number;
  energyBaseInr: number;
  passDiscountInr: number;
  gstInr: number;
  totalInr: number;
  passApplied: boolean;
  durationMins: number;
  timeWindow: string;
  rangeAddedKm: number;
  petrolSavedInr: number;
  co2SavedKg: number;
  rewardPoints: number;
  driverType: DriverType;
  paymentLabel: LocalizedText;
}

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'pink' | 'emerald' | 'amber';
}

export interface PersistedAppState {
  version: number;
  session: UserSession | null;
  fidelity: FidelityMode;
  condition: ConditionMode;
  lang: Language;
  screen: ScreenId;
  selectedStationId: string;
  selectedSlotId: string;
  prefs: UserPreferences;
  stations: Station[];
  activeCharge: ActiveCharge | null;
  lastBill: BillReceipt | null;
}
