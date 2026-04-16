import { useParams } from 'react-router-dom';
import { useRoom } from '../hooks/useRooms';
import { loadShare } from '../lib/toss-sdk';

export function RoomDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const { data } = useRoom(id!);
  if (!data) return null;
  const { room, members, todays } = data;
  const checked = new Set(todays.map((t: any) => t.user_id));

  async function invite() {
    const s = await loadShare();
    if (!s) return;
    const link = await s.getTossShareLink({ path: `/invite/${room.invite_code}` });
    await s.share({ url: link, message: `같이 무지출 챌린지 해요! 🐷` });
  }

  return (
    <div style={{ padding: 20, paddingBottom: 100 }}>
      <h2 style={{ fontSize: 20, fontWeight: 800 }}>{room.name}</h2>
      <button
        onClick={invite}
        style={{
          marginTop: 12,
          background: '#3182F6',
          color: '#fff',
          padding: 12,
          borderRadius: 12,
          border: 'none',
          fontWeight: 700,
        }}
      >
        친구 초대하기
      </button>
      <div style={{ marginTop: 24, fontSize: 14, color: '#6B7280' }}>오늘 인증 현황</div>
      {members.map((m: any) => (
        <div
          key={m.user_id}
          style={{
            background: '#fff',
            padding: 12,
            borderRadius: 12,
            marginTop: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 24 }}>🐷</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{m.users.nickname}</div>
            <div style={{ fontSize: 12, color: '#6B7280' }}>🔥 {m.users.current_streak}일</div>
          </div>
          <div style={{ color: checked.has(m.user_id) ? '#10B981' : '#9CA3AF' }}>
            {checked.has(m.user_id) ? '✓' : '·'}
          </div>
        </div>
      ))}
    </div>
  );
}
