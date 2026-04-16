export function computeNextStreak(args: {
  lastDate: string | null;
  current: number;
  today: string;
}): number {
  const { lastDate, current, today } = args;
  if (!lastDate) return 1;
  if (lastDate === today) return current;
  const last = new Date(lastDate);
  const now = new Date(today);
  const diffDays = Math.round((now.getTime() - last.getTime()) / 86400000);
  if (diffDays === 1) return current + 1;
  return 1;
}
