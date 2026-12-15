import { describe, expect, test } from 'vitest';
import { findWave, hasPassed } from './zatcaWaves';

describe('findWave', () => {
  test('puts a business in the highest wave whose threshold it exceeds', () => {
    expect(findWave(2_000_000)?.wave).toBe('1–19');
    expect(findWave(1_600_000)?.wave).toBe('20');
    expect(findWave(400_000)?.wave).toBe('24');
    expect(findWave(200_000)?.wave).toBe('25');
  });

  test('a threshold is exclusive: exactly SAR 375,000 is the next wave down', () => {
    expect(findWave(375_000)?.wave).toBe('25');
  });

  test('revenue at or below every threshold has no wave yet', () => {
    expect(findWave(187_500)).toBeNull();
    expect(findWave(100_000)).toBeNull();
    expect(findWave(Number.NaN)).toBeNull();
  });

  test('a wave has passed once its date is behind today', () => {
    expect(hasPassed(findWave(400_000)!, '2026-10-20')).toBe(true);
    expect(hasPassed(findWave(200_000)!, '2026-10-20')).toBe(false);
  });
});
