import { useRanking } from '../hooks/useRanking';

export function RankingScreen() {
  const { data } = useRanking();
  if (!data) return null;
  return (
    <div style={{ padding: 20, paddingBottom: 100 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800 }}>전국 랭킹</h2>
      <div style={{ marginTop: 8, color: '#6B7280' }}>내 순위: {data.myRank}위</div>
      <div style={{ marginTop: 16 }}>
        {data.top.map((u, i) => (
          <div
            key={u.id}
            style={{
              background: '#fff',
              padding: 12,
              borderRadius: 12,
              marginBottom: 8,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div style={{ width: 32, fontWeight: 700 }}>{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{u.nickname}</div>
              <div style={{ fontSize: 12, color: '#6B7280' }}>{u.character_name}</div>
            </div>
            <div style={{ color: '#FF6B9D', fontWeight: 700 }}>🔥 {u.current_streak}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
