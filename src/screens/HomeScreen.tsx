import { useState } from 'react';
import { useMe } from '../hooks/useMe';
import { PigCharacter } from '../components/PigCharacter';
import { StreakBadge } from '../components/StreakBadge';
import { CheckinModal } from './CheckinModal';

export function HomeScreen() {
  const { data: me, isLoading } = useMe();
  const [modal, setModal] = useState(false);
  if (isLoading || !me) return null;

  return (
    <div
      style={{
        background: 'linear-gradient(180deg,#FFF5F7,#FFE4EC)',
        minHeight: '100vh',
        padding: 20,
        paddingBottom: 100,
      }}
    >
      <StreakBadge days={me.current_streak} />
      <div style={{ marginTop: 24 }}>
        <PigCharacter level={me.character_level} name={me.character_name} />
      </div>
      <button
        onClick={() => setModal(true)}
        style={{
          marginTop: 32,
          width: '100%',
          background: '#FF6B9D',
          color: '#fff',
          padding: 16,
          borderRadius: 14,
          fontWeight: 700,
          fontSize: 15,
          border: 'none',
        }}
      >
        오늘 0원 인증하기 💸
      </button>
      {modal && <CheckinModal onClose={() => setModal(false)} />}
    </div>
  );
}
