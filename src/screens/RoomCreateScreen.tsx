import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateRoom } from '../hooks/useRooms';

export function RoomCreateScreen() {
  const [name, setName] = useState('');
  const m = useCreateRoom();
  const nav = useNavigate();

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800 }}>친구방 만들기</h2>
      <p style={{ color: '#9CA3AF', fontSize: 13, marginTop: 4 }}>
        친구들과 함께 무지출 챌린지를 시작하세요!
      </p>

      <div style={{ marginTop: 24 }}>
        <label
          style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8, display: 'block' }}
        >
          방 이름
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 20))}
          placeholder="예: 월급날 지킴이"
          style={{
            width: '100%',
            padding: 14,
            borderRadius: 12,
            border: '1px solid #E5E7EB',
            fontSize: 14,
            boxSizing: 'border-box',
          }}
        />
        <div style={{ textAlign: 'right', fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>
          {name.length}/20
        </div>
      </div>

      <div
        style={{
          marginTop: 24,
          background: '#FFF5F7',
          borderRadius: 12,
          padding: 16,
          fontSize: 13,
          color: '#6B7280',
          lineHeight: 1.7,
        }}
      >
        <div style={{ fontWeight: 700, color: '#374151', marginBottom: 4 }}>📌 방 규칙</div>
        <div>• 최대 8명까지 참여</div>
        <div>• 매일 자정 기준 인증 리셋</div>
        <div>• 주 1회 면제권 사용 가능</div>
      </div>

      <button
        disabled={!name.trim() || m.isPending}
        onClick={() =>
          m.mutate(name.trim(), { onSuccess: (r) => nav(`/rooms/${r.id}`) })
        }
        type="button"
        style={{
          width: '100%',
          marginTop: 24,
          background: name.trim() ? '#FF6B9D' : '#D1D5DB',
          color: '#fff',
          padding: 16,
          borderRadius: 14,
          fontWeight: 700,
          fontSize: 15,
          border: 'none',
          cursor: name.trim() ? 'pointer' : 'default',
        }}
      >
        {m.isPending ? '생성 중...' : '방 만들기'}
      </button>
    </div>
  );
}
