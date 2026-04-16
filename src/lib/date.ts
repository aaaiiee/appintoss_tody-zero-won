export function todayKST(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export function yesterdayKST(): string {
  return new Date(Date.now() + 9 * 3600 * 1000 - 86400 * 1000)
    .toISOString()
    .slice(0, 10);
}
