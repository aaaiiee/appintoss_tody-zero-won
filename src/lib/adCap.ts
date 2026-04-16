import { todayKST } from './date';

export { AD_REWARD_POINTS } from './rewards';

const KEY = 'ad_reward_count';
export const MAX_DAILY_AD_REWARDS = 3;

type Entry = { date: string; count: number };

function read(): Entry {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { date: todayKST(), count: 0 };
    const parsed = JSON.parse(raw) as Entry;
    if (parsed.date !== todayKST()) return { date: todayKST(), count: 0 };
    return parsed;
  } catch {
    return { date: todayKST(), count: 0 };
  }
}

export function getTodayAdCount(): number {
  return read().count;
}

export function remainingAdRewards(): number {
  return Math.max(0, MAX_DAILY_AD_REWARDS - getTodayAdCount());
}

export function canClaimAdReward(): boolean {
  return remainingAdRewards() > 0;
}

export function incrementAdCount(): number {
  const current = read();
  const next: Entry = { date: todayKST(), count: current.count + 1 };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next.count;
}
