import { useParams, useNavigate } from 'react-router-dom';
import { useJoinRoom } from '../hooks/useRooms';

export function InviteAcceptScreen() {
  const { code } = useParams<{ code: string }>();
  const m = useJoinRoom();
  const nav = useNavigate();

  if (!code) {
    return (
      <div style={{ padding: 20, textAlign: 'center' }}>
        <div style={{ fontSize: 64, marginTop: 40 }}>⚠️</div>
        <h2 style={{ fontSize: 20, fontWeight: 800, marginTop: 12 }}>
          유효하지 않은 초대 링크예요
        </h2>
        <button
          onClick={() => nav('/home')}
          type="button"
          style={{
            marginTop: 24,
            padding: '12px 24px',
            background: '#FF6B9D',
            color: '#fff',
            border: 'none',
            borderRadius: 12,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          홈으로
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: 20, textAlign: 'center' }}>
      <div style={{ fontSize: 80, marginTop: 40 }}>🐷</div>
      <h2 style={{ fontSize: 22, fontWeight: 800, marginTop: 8 }}>친구방 초대</h2>
      <p style={{ color: '#6B7280', marginTop: 8 }}>초대 코드: {code}</p>

      {m.isError && (
        <p style={{ color: '#EF4444', marginTop: 16, fontSize: 13 }}>
          방에 참여하지 못했어요. 코드를 다시 확인해주세요.
        </p>
      )}

      <button
        disabled={m.isPending}
        onClick={() =>
          m.mutate(code, {
            onSuccess: (r) => nav(`/rooms/${r.roomId}`),
          })
        }
        type="button"
        style={{
          width: '100%',
          marginTop: 24,
          background: m.isPending ? '#D1D5DB' : '#FF6B9D',
          color: '#fff',
          padding: 14,
          borderRadius: 12,
          fontWeight: 700,
          border: 'none',
          cursor: m.isPending ? 'default' : 'pointer',
        }}
      >
        {m.isPending ? '참여 중...' : '참여하기'}
      </button>
      <button
        onClick={() => nav('/rooms')}
        type="button"
        style={{
          width: '100%',
          marginTop: 8,
          background: 'transparent',
          color: '#9CA3AF',
          padding: 12,
          border: 'none',
          cursor: 'pointer',
          fontSize: 13,
        }}
      >
        나중에
      </button>
    </div>
  );
}
