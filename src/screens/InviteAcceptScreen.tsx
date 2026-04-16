import { useParams, useNavigate } from 'react-router-dom';
import { useJoinRoom } from '../hooks/useRooms';

export function InviteAcceptScreen() {
  const { code } = useParams<{ code: string }>();
  const m = useJoinRoom();
  const nav = useNavigate();
  return (
    <div style={{ padding: 20, textAlign: 'center' }}>
      <div style={{ fontSize: 80 }}>🐷</div>
      <h2 style={{ fontSize: 22, fontWeight: 800 }}>친구방 초대</h2>
      <p style={{ color: '#6B7280', marginTop: 8 }}>초대 코드: {code}</p>
      <button
        onClick={() => m.mutate(code!, { onSuccess: (r) => nav(`/rooms/${r.roomId}`) })}
        style={{
          width: '100%',
          marginTop: 24,
          background: '#FF6B9D',
          color: '#fff',
          padding: 14,
          borderRadius: 12,
          fontWeight: 700,
          border: 'none',
        }}
      >
        참여하기
      </button>
    </div>
  );
}
