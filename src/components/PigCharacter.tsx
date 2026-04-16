export function PigCharacter({ level, name }: { level: number; name: string }) {
  const sizes = [100, 130, 160, 200];
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: sizes[level - 1] ?? 100, lineHeight: 1 }}>🐷</div>
      <div style={{ fontWeight: 700, color: '#374151', marginTop: 8 }}>
        {name} · Lv.{level}
      </div>
    </div>
  );
}
