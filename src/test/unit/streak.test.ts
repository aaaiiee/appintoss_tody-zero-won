import { describe, it, expect } from 'vitest';
import { computeNextStreak } from '../../../api/_lib/streak';

describe('computeNextStreak', () => {
  it('returns 1 when no previous checkin', () => {
    expect(computeNextStreak({ lastDate: null, current: 0, today: '2026-04-16' })).toBe(1);
  });

  it('increments when last checkin was yesterday', () => {
    expect(computeNextStreak({ lastDate: '2026-04-15', current: 5, today: '2026-04-16' })).toBe(6);
  });

  it('keeps current when last checkin is today (idempotent)', () => {
    expect(computeNextStreak({ lastDate: '2026-04-16', current: 5, today: '2026-04-16' })).toBe(5);
  });

  it('resets to 1 when gap > 1 day', () => {
    expect(computeNextStreak({ lastDate: '2026-04-13', current: 9, today: '2026-04-16' })).toBe(1);
  });
});
