/**
 * Educational weak-field relativistic clock-rate model for Earth orbits.
 * Reference frame: non-rotating, spherically symmetric Earth (mean radius R = 6,371 km).
 * Positive values mean the orbiting/elevated clock ticks FASTER than a stationary clock on Earth's surface.
 * Negative values mean it ticks SLOWER.
 *
 * Approximations omitted here: Earth oblateness (J2), Earth surface rotation / Sagnac effect,
 * orbital eccentricity, ionospheric/tropospheric signal delays, and atomic clock noise.
 */

export const SPEED_OF_LIGHT_M_S = 299_792_458; // exact SI definition (m/s)
export const EARTH_GM_M3_S2 = 3.986_004_418e14; // standard gravitational parameter (m^3/s^2)
export const EARTH_RADIUS_M = 6_371_000; // mean Earth radius (m)
export const SECONDS_PER_DAY = 86_400;
export const MICROSECONDS_PER_DAY = SECONDS_PER_DAY * 1e6;

export const ALTITUDE_MIN_KM = 0;
export const ALTITUDE_MAX_KM = 40_000;
export const VELOCITY_MIN_KM_S = 0;
export const VELOCITY_MAX_KM_S = 12;

export interface RelativityInput {
  altitudeKm: number;
  velocityKmS: number;
}

export interface RelativityResult {
  altitudeKm: number;
  velocityKmS: number;
  orbitalRadiusKm: number;
  /** Gravitational time dilation contribution (general relativity), in μs/day */
  grUsPerDay: number;
  /** Velocity time dilation contribution (special relativity), in μs/day */
  srUsPerDay: number;
  /** Combined approximate clock-rate offset relative to Earth's surface, in μs/day */
  netUsPerDay: number;
  /** Illustrative equivalent light-travel distance over 24 hours (km), |net| × c */
  equivalentDriftKmPerDay: number;
  /** True when the clock runs faster than the Earth-surface reference clock */
  runsFaster: boolean;
}

export interface RelativityPreset {
  id: string;
  label: string;
  description: string;
  altitudeKm: number;
  velocityKmS: number;
}

export const RELATIVITY_PRESETS: RelativityPreset[] = [
  {
    id: 'earth-surface',
    label: 'Earth surface',
    description: 'Reference clock at sea level (0 km, 0 km/s)',
    altitudeKm: 0,
    velocityKmS: 0,
  },
  {
    id: 'gps-orbit',
    label: 'GPS orbit (approx.)',
    description: 'Representative medium-Earth orbit (~20,200 km, ~3.874 km/s)',
    altitudeKm: 20_200,
    velocityKmS: 3.874,
  },
  {
    id: 'fast-orbit',
    label: 'Faster hypothetical orbit',
    description: 'Same GPS altitude at higher speed (20,200 km, 6.50 km/s)',
    altitudeKm: 20_200,
    velocityKmS: 6.5,
  },
];

export const DEFAULT_GPS_INPUT: RelativityInput = {
  altitudeKm: 20_200,
  velocityKmS: 3.874,
};

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function calculateRelativityOffset(input: RelativityInput): RelativityResult {
  const altitudeKm = clamp(input.altitudeKm, ALTITUDE_MIN_KM, ALTITUDE_MAX_KM);
  const velocityKmS = clamp(input.velocityKmS, VELOCITY_MIN_KM_S, VELOCITY_MAX_KM_S);

  const r = EARTH_RADIUS_M + altitudeKm * 1000;
  const v = velocityKmS * 1000;
  const c2 = SPEED_OF_LIGHT_M_S * SPEED_OF_LIGHT_M_S;

  // Weak-field general relativity: Δτ/τ ≈ (GM / c²) * (1/R - 1/r)
  const grFraction = (EARTH_GM_M3_S2 / c2) * (1 / EARTH_RADIUS_M - 1 / r);
  const grUsPerDay = grFraction * MICROSECONDS_PER_DAY;

  // Special relativity Lorentz factor: Δτ/τ = sqrt(1 - v²/c²) - 1
  const beta2 = (v * v) / c2;
  const srFraction = Math.sqrt(Math.max(0, 1 - beta2)) - 1;
  const srUsPerDay = srFraction * MICROSECONDS_PER_DAY;

  const netUsPerDay = grUsPerDay + srUsPerDay;
  const equivalentDriftKmPerDay = (Math.abs(netUsPerDay) * 1e-6 * SPEED_OF_LIGHT_M_S) / 1000;

  return {
    altitudeKm,
    velocityKmS,
    orbitalRadiusKm: r / 1000,
    grUsPerDay,
    srUsPerDay,
    netUsPerDay,
    equivalentDriftKmPerDay,
    runsFaster: netUsPerDay >= 0,
  };
}

export function formatSignedMicros(value: number, digits = 2): string {
  const rounded = Math.abs(value) < 0.005 ? 0 : value;
  const sign = rounded > 0 ? '+' : rounded < 0 ? '−' : '';
  return `${sign}${Math.abs(rounded).toFixed(digits)}`;
}
