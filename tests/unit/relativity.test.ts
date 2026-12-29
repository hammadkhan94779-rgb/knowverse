import { describe, expect, it } from 'vitest';
import {
  ALTITUDE_MAX_KM,
  DEFAULT_GPS_INPUT,
  VELOCITY_MAX_KM_S,
  calculateRelativityOffset,
  formatSignedMicros,
} from '../../src/lib/science/relativity';

describe('Relativity educational clock-rate simulator', () => {
  it('returns zero offset at Earth surface reference (0 km, 0 km/s)', () => {
    const res = calculateRelativityOffset({ altitudeKm: 0, velocityKmS: 0 });
    expect(res.grUsPerDay).toBeCloseTo(0, 6);
    expect(res.srUsPerDay).toBeCloseTo(0, 6);
    expect(res.netUsPerDay).toBeCloseTo(0, 6);
    expect(res.equivalentDriftKmPerDay).toBeCloseTo(0, 6);
  });

  it('reproduces approximate GPS clock-rate values (~+45 GR, ~−7 SR, ~+38 net μs/day)', () => {
    const res = calculateRelativityOffset(DEFAULT_GPS_INPUT);
    expect(res.grUsPerDay).toBeGreaterThan(44);
    expect(res.grUsPerDay).toBeLessThan(47);
    expect(res.srUsPerDay).toBeGreaterThan(-8);
    expect(res.srUsPerDay).toBeLessThan(-6);
    expect(res.netUsPerDay).toBeGreaterThan(37);
    expect(res.netUsPerDay).toBeLessThan(40);
    expect(res.runsFaster).toBe(true);
    expect(res.equivalentDriftKmPerDay).toBeGreaterThan(10);
    expect(res.equivalentDriftKmPerDay).toBeLessThan(13);
  });

  it('predicts slower clock in fast hypothetical orbit compared to GPS orbit', () => {
    const gps = calculateRelativityOffset(DEFAULT_GPS_INPUT);
    const faster = calculateRelativityOffset({ altitudeKm: 20_200, velocityKmS: 6.5 });
    expect(faster.grUsPerDay).toBeCloseTo(gps.grUsPerDay, 6);
    expect(faster.srUsPerDay).toBeLessThan(gps.srUsPerDay);
    expect(faster.netUsPerDay).toBeLessThan(gps.netUsPerDay);
  });

  it('clamps out-of-range and non-finite inputs safely', () => {
    const neg = calculateRelativityOffset({ altitudeKm: -500, velocityKmS: -10 });
    expect(neg.altitudeKm).toBe(0);
    expect(neg.velocityKmS).toBe(0);

    const over = calculateRelativityOffset({ altitudeKm: 999_999, velocityKmS: 999 });
    expect(over.altitudeKm).toBe(ALTITUDE_MAX_KM);
    expect(over.velocityKmS).toBe(VELOCITY_MAX_KM_S);

    const bad = calculateRelativityOffset({ altitudeKm: Number.NaN, velocityKmS: Number.POSITIVE_INFINITY });
    expect(Number.isFinite(bad.netUsPerDay)).toBe(true);
  });

  it('formats signed microseconds with explicit Unicode minus sign', () => {
    expect(formatSignedMicros(45.72)).toBe('+45.72');
    expect(formatSignedMicros(-7.21)).toBe('−7.21');
    expect(formatSignedMicros(0.001)).toBe('0.00');
  });
});
