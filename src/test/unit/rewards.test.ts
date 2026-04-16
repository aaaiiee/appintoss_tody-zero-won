import { describe, it, expect } from 'vitest';
import { computeCheckinReward, nextStreakMilestone } from '../../lib/rewards';

describe('computeCheckinReward', () => {
  it('returns base 3P without bonus for non-milestone streak', () => {
    const r = computeCheckinReward(3);
    expect(r.base).toBe(3);
    expect(r.bonus).toBe(0);
    expect(r.total).toBe(3);
    expect(r.milestone).toBeNull();
  });

  it('adds 10P bonus at 7-day milestone', () => {
    const r = computeCheckinReward(7);
    expect(r.bonus).toBe(10);
    expect(r.total).toBe(13);
    expect(r.milestone).toBe(7);
  });

  it('adds 50P bonus at 30-day milestone', () => {
    const r = computeCheckinReward(30);
    expect(r.bonus).toBe(50);
    expect(r.total).toBe(53);
  });
});

describe('nextStreakMilestone', () => {
  it('points to 7-day milestone for early streaks', () => {
    expect(nextStreakMilestone(0)).toEqual({ at: 7, amount: 10, daysLeft: 7 });
    expect(nextStreakMilestone(6)).toEqual({ at: 7, amount: 10, daysLeft: 1 });
  });

  it('points to 30-day milestone after passing 7', () => {
    expect(nextStreakMilestone(7)).toEqual({ at: 30, amount: 50, daysLeft: 23 });
  });

  it('returns null past the final milestone', () => {
    expect(nextStreakMilestone(30)).toBeNull();
  });
});
