import type { VehicleId, VehicleProfile } from '../types';

export const VEHICLE_PROFILES: VehicleProfile[] = [
  {
    id: 'curvv',
    name: 'Tata Curvv EV',
    usableKwh: 55.0,
    realRangeKm: 440,
    isFleetDefault: false,
  },
  {
    id: 'nexon',
    name: 'Tata Nexon EV',
    usableKwh: 40.5,
    realRangeKm: 345,
    isFleetDefault: false,
  },
  {
    id: 'windsor',
    name: 'MG Windsor EV',
    usableKwh: 38.0,
    realRangeKm: 325,
    isFleetDefault: false,
  },
  {
    id: 'punch',
    name: 'Tata Punch EV',
    usableKwh: 35.0,
    realRangeKm: 295,
    isFleetDefault: false,
  },
  {
    id: 'cab',
    name: 'Jaipur Fleet EV',
    usableKwh: 30.2,
    realRangeKm: 245,
    isFleetDefault: true,
  },
];

export function getVehicleById(id: VehicleId): VehicleProfile {
  return VEHICLE_PROFILES.find((v) => v.id === id) ?? VEHICLE_PROFILES[0];
}
