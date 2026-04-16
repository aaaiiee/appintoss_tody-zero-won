import { useMe } from '../hooks/useMe';
import { useAdReward } from '../hooks/useAdReward';
import { useAuth } from '../stores/auth-store';

export function ProfileScreen() {
  const { data: me } = useMe();
  const ad = useAdReward();
  const clear = useAuth((s) => s.clear);
  if (!me) return null;
  return (
    <div style={{ padding: 20, paddingBottom: 100 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800 }}>{me.nickname}</h2>
      <div style={{ marginTop: 16, background: '#fff', padding: 16, borderRadius: 12 }}>
        <div>최고 연속: {me.longest_streak}일</div>
        <div style={{ marginTop: 4 }}>현재 연속: {me.current_streak}일</div>
        <div style={{ marginTop: 4 }}>면제권: {me.exemption_tickets}개</div>
        <div style={{ marginTop: 4 }}>포인트: {me.total_points}P</div>
      </div>
      <button
        onClick={() => ad.mutate()}
        disabled={ad.isPending}
        style={{
          width: '100%',
          marginTop: 16,
          background: '#FFB84D',
          color: '#111',
          padding: 14,
          borderRadius: 12,
          fontWeight: 700,
          border: 'none',
        }}
      >
        {ad.isPending ? '광고 재생 중...' : '광고 보고 +5P'}
      </button>
      <button
        onClick={clear}
        style={{
          width: '100%',
          marginTop: 16,
          background: 'transparent',
          color: '#EF4444',
          padding: 14,
          border: 'none',
        }}
      >
        로그아웃
      </button>
    </div>
  );
}
