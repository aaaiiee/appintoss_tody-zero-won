import { Link } from 'react-router-dom';
import { useMyRooms } from '../hooks/useRooms';

export function RoomListScreen() {
  const { data } = useMyRooms();
  return (
    <div style={{ padding: 20, paddingBottom: 100 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800 }}>친구방</h2>
      <Link
        to="/rooms/new"
        style={{
          display: 'block',
          marginTop: 16,
          background: '#FF6B9D',
          color: '#fff',
          padding: 14,
          borderRadius: 12,
          textAlign: 'center',
          textDecoration: 'none',
          fontWeight: 700,
        }}
      >
        + 새 친구방 만들기
      </Link>
      <div style={{ marginTop: 16 }}>
        {data?.map((r) => (
          <Link
            key={r.id}
            to={`/rooms/${r.id}`}
            style={{
              display: 'block',
              background: '#fff',
              padding: 16,
              borderRadius: 12,
              marginBottom: 8,
              textDecoration: 'none',
              color: '#111',
            }}
          >
            <div style={{ fontWeight: 700 }}>{r.name}</div>
            <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
              코드: {r.invite_code}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
