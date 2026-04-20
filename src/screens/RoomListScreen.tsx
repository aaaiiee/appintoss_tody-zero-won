import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMyRooms, useJoinRoom } from '../hooks/useRooms';
import { BannerAd } from '../components/BannerAd';

export function RoomListScreen() {
  const { data } = useMyRooms();
  const [showJoin, setShowJoin] = useState(false);
  const [code, setCode] = useState('');
  const join = useJoinRoom();
  const nav = useNavigate();

  function handleJoin() {
    if (!code.trim()) return;
    join.mutate(code.trim().toUpperCase(), {
      onSuccess: (r) => nav(`/rooms/${r.roomId}`),
    });
  }

  return (
    <div style={{ padding: 20, paddingBottom: 100 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800 }}>친구방</h2>

      {/* 액션 버튼 */}
      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <Link
          to="/rooms/new"
          style={{
            flex: 1,
            background: '#FF6B9D',
            color: '#fff',
            padding: 14,
            borderRadius: 12,
            textAlign: 'center',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          + 방 만들기
        </Link>
        <button
          onClick={() => setShowJoin(!showJoin)}
          type="button"
          style={{
            flex: 1,
            background: '#fff',
            color: '#374151',
            padding: 14,
            borderRadius: 12,
            fontWeight: 700,
            fontSize: 14,
            border: '1px solid #E5E7EB',
            cursor: 'pointer',
          }}
        >
          🔑 코드로 참여
        </button>
      </div>

      {/* 초대 코드 입력 */}
      {showJoin && (
        <div
          style={{
            marginTop: 12,
            background: '#F9FAFB',
            borderRadius: 12,
            padding: 16,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>
            친구에게 받은 초대 코드를 입력하세요
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="초대 코드 8자리"
              maxLength={8}
              style={{
                flex: 1,
                padding: 12,
                borderRadius: 10,
                border: '1px solid #E5E7EB',
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: 3,
                textAlign: 'center',
                textTransform: 'uppercase',
              }}
            />
            <button
              onClick={handleJoin}
              disabled={!code.trim() || join.isPending}
              type="button"
              style={{
                background: code.trim() ? '#FF6B9D' : '#D1D5DB',
                color: '#fff',
                padding: '12px 20px',
                borderRadius: 10,
                border: 'none',
                fontWeight: 700,
                cursor: code.trim() ? 'pointer' : 'default',
              }}
            >
              {join.isPending ? '...' : '참여'}
            </button>
          </div>
        </div>
      )}

      {/* 방 리스트 */}
      <div style={{ marginTop: 20 }}>
        {data && data.length > 0 ? (
          data.map((r) => (
            <Link
              key={r.id}
              to={`/rooms/${r.id}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: '#fff',
                padding: 16,
                borderRadius: 12,
                marginBottom: 8,
                textDecoration: 'none',
                color: '#111',
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: '#FFF5F7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                }}
              >
                🐷
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>{r.name}</div>
                <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>
                  코드: {r.invite_code}
                </div>
              </div>
              <span style={{ color: '#D1D5DB' }}>›</span>
            </Link>
          ))
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: '#9CA3AF', fontSize: 13 }}>
            아직 참여한 방이 없어요.
            <br />방을 만들거나 코드로 참여해보세요!
          </div>
        )}
      </div>

      {/* 배너 광고 */}
      <div style={{ marginTop: 16 }}>
        <BannerAd variant="text" mode="inline" />
      </div>
    </div>
  );
}
