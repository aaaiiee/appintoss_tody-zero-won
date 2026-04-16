import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateRoom } from '../hooks/useRooms';

export function RoomCreateScreen() {
  const [name, setName] = useState('');
  const m = useCreateRoom();
  const nav = useNavigate();
  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800 }}>방 만들기</h2>
      <input
        value={name}
        onChange={(e) => setName(e.target.value.slice(0, 20))}
        placeholder="방 이름 (최대 20자)"
        style={{
          width: '100%',
          marginTop: 16,
          padding: 14,
          borderRadius: 12,
          border: '1px solid #E5E7EB',
        }}
      />
      <button
        disabled={!name || m.isPending}
        onClick={() => m.mutate(name, { onSuccess: (r) => nav(`/rooms/${r.id}`) })}
        style={{
          width: '100%',
          marginTop: 16,
          background: '#FF6B9D',
          color: '#fff',
          padding: 14,
          borderRadius: 12,
          fontWeight: 700,
          border: 'none',
        }}
      >
        만들기
      </button>
    </div>
  );
}
