export function StreakBadge({ days }: { days: number }) {
  return (
    <div
      style={{
        fontSize: 11,
        color: '#FF6B9D',
        fontWeight: 700,
        letterSpacing: 2,
      }}
    >
      🔥 {days}일 연속 무지출
    </div>
  );
}
