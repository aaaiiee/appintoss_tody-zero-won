export const CHECKIN_BASE_POINTS = 3;
export const STREAK_BONUSES: Record<number, number> = { 7: 10, 30: 50 };
export const AD_REWARD_POINTS = 2;

export type CheckinReward = { base: number; bonus: number; total: number; milestone: number | null };

export function computeCheckinReward(newStreak: number): CheckinReward {
  const bonus = STREAK_BONUSES[newStreak] ?? 0;
  return {
    base: CHECKIN_BASE_POINTS,
    bonus,
    total: CHECKIN_BASE_POINTS + bonus,
    milestone: bonus > 0 ? newStreak : null,
  };
}

export function nextStreakMilestone(currentStreak: number): { at: number; amount: number; daysLeft: number } | null {
  const milestones = Object.keys(STREAK_BONUSES)
    .map(Number)
    .sort((a, b) => a - b);
  const next = milestones.find((m) => m > currentStreak);
  if (next === undefined) return null;
  return { at: next, amount: STREAK_BONUSES[next], daysLeft: next - currentStreak };
}
