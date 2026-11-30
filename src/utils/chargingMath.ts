import type { ConditionMode, SessionFinancials, Station, VehicleProfile } from '../types';

export const PETROL_PRICE_PER_LITER_JAIPUR = 104.9;
export const PETROL_KM_PER_LITER_CITY = 14.5;
export const PASS_DISCOUNT_RATE = 0.15;
export const GST_RATE = 0.05;

export function getFreeSlotsCount(station: Station): number {
  return station.slots.filter((slot) => slot.status === 'free').length;
}

export function getFirstFreeSlot(station: Station) {
  return station.slots.find((slot) => slot.status === 'free') ?? station.slots[0];
}

/**
 * Single source of truth for all energy, cost, tax, duration, range, and savings math.
 * Every screen (Screen 2 estimate, Screen 3 checkout, Screen 4 live ticker, and Final Invoice)
 * uses this exact function so figures always match down to the exact paisa.
 */
export function computeSessionFinancials(
  vehicle: VehicleProfile,
  ratePerUnit: number,
  startPercent: number,
  endPercent: number,
  condition: ConditionMode,
  passOptedIn: boolean
): SessionFinancials {
  const pctGain = Math.max(0, endPercent - startPercent);
  const unitsAdded = Number(((pctGain / 100) * vehicle.usableKwh).toFixed(2));

  // Fast-charging effective speed: ~48 kW at 32C vs thermal-safe ~29 kW at 46C
  const unitsPerMin = condition === 'hot' ? 0.56 : 0.92;
  const minsNeeded = pctGain === 0 ? 0 : Math.max(1, Math.round(unitsAdded / unitsPerMin));

  const energyBaseInr = Number((unitsAdded * ratePerUnit).toFixed(2));
  const passDiscountInr = passOptedIn
    ? Number((energyBaseInr * PASS_DISCOUNT_RATE).toFixed(2))
    : 0;
  const taxableAmountInr = Number(Math.max(0, energyBaseInr - passDiscountInr).toFixed(2));
  const gstInr = Number((taxableAmountInr * GST_RATE).toFixed(2));
  const totalInr = Number((taxableAmountInr + gstInr).toFixed(2));

  const rangeAddedKm = Math.round((pctGain / 100) * vehicle.realRangeKm);
  const equivalentPetrolCostInr =
    (rangeAddedKm / PETROL_KM_PER_LITER_CITY) * PETROL_PRICE_PER_LITER_JAIPUR;
  const petrolSavedInr = Math.max(0, Math.round(equivalentPetrolCostInr - totalInr));
  const co2SavedKg = Number((rangeAddedKm * 0.135).toFixed(1));
  const rewardPoints = Math.max(2, Math.round(unitsAdded * 1.4));

  return {
    pctGain,
    unitsAdded,
    minsNeeded,
    energyBaseInr,
    passDiscountInr,
    taxableAmountInr,
    gstInr,
    totalInr,
    rangeAddedKm,
    petrolSavedInr,
    co2SavedKg,
    rewardPoints,
  };
}

export function formatRupees(amount: number): string {
  return amount.toFixed(2);
}
