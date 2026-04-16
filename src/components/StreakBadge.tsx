export function StreakBadge({ days }: { days: number }) {
  return <div style={{ color: '#FF6B9D', fontWeight: 700 }}>🔥 {days}일 연속</div>;
}
