const LEVEL_THRESHOLDS = [0, 3, 10, 30];
const LEVEL_NAMES = ['꼬물이', '새끼돼지', '돼지', '황금돼지'];

function getNextLevelPoints(level: number, streak: number): { current: number; max: number } {
  if (level >= 4) return { current: 0, max: 1 };
  const nextThreshold = LEVEL_THRESHOLDS[level] ?? 30;
  const prevThreshold = LEVEL_THRESHOLDS[level - 1] ?? 0;
  return {
    current: streak - prevThreshold,
    max: nextThreshold - prevThreshold,
  };
}

export function PigCharacter({
  level,
  name,
  streak = 0,
}: {
  level: number;
  name: string;
  streak?: number;
}) {
  const progress = getNextLevelPoints(level, streak);
  const pct = Math.min(100, (progress.current / progress.max) * 100);
  const pointsLeft = progress.max - progress.current;

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 140, lineHeight: 1, margin: '0 0 8px' }}>🐷</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: '#374151', marginBottom: 4 }}>
        {name} · Lv.{level}
      </div>
      <div style={{ fontSize: 11, color: '#9CA3AF', marginBottom: 12 }}>
        {level >= 4 ? '최고 레벨 달성!' : `다음 레벨까지 ${pointsLeft}P`}
      </div>
      <div
        style={{
          background: '#fff',
          borderRadius: 10,
          padding: '8px 12px',
          margin: '0 24px',
        }}
      >
        <div
          style={{
            height: 8,
            background: '#F3F4F6',
            borderRadius: 4,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #FF6B9D 0%, #FFB84D 100%)',
              borderRadius: 4,
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>
    </div>
  );
}
