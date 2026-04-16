import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMe } from '../hooks/useMe';
import { PigCharacter } from '../components/PigCharacter';
import { BannerAd } from '../components/BannerAd';
import { CheckinModal } from './CheckinModal';
import { todayKST } from '../lib/date';

export function HomeScreen() {
  const { data: me, isLoading } = useMe();
  const [modal, setModal] = useState(false);
  const nav = useNavigate();
  if (isLoading || !me) return null;

  const alreadyChecked = me.last_checkin_date === todayKST();

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #FFF5F7 0%, #FFE4EC 100%)',
        minHeight: '100vh',
        paddingBottom: 100,
        position: 'relative',
      }}
    >
      {/* Hero section */}
      <div style={{ textAlign: 'center', padding: '20px 20px 0' }}>
        <div
          style={{
            fontSize: 11,
            color: '#FF6B9D',
            fontWeight: 700,
            letterSpacing: 2,
            marginBottom: 4,
          }}
        >
          🔥 {me.current_streak}일 연속 무지출
        </div>
        <div style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 16 }}>
          오늘도 파이팅!
        </div>

        <PigCharacter
          level={me.character_level}
          name={me.character_name}
          streak={me.current_streak}
        />
      </div>

      {/* CTA buttons */}
      <div style={{ padding: '20px 20px 0' }}>
        <button
          onClick={() => setModal(true)}
          disabled={alreadyChecked}
          type="button"
          style={{
            width: '100%',
            background: alreadyChecked ? '#D1D5DB' : '#FF6B9D',
            color: '#fff',
            padding: 16,
            borderRadius: 14,
            fontWeight: 700,
            fontSize: 15,
            border: 'none',
            boxShadow: alreadyChecked ? 'none' : '0 6px 16px rgba(255,107,157,0.4)',
            cursor: alreadyChecked ? 'default' : 'pointer',
          }}
        >
          {alreadyChecked ? '오늘 인증 완료 ✅' : '오늘 0원 인증하기 🐷'}
        </button>

        <button
          onClick={() => nav('/rooms')}
          type="button"
          style={{
            width: '100%',
            background: '#fff',
            color: '#6B7280',
            padding: 12,
            borderRadius: 14,
            fontWeight: 600,
            fontSize: 13,
            textAlign: 'center',
            marginTop: 8,
            border: '1px solid #F3F4F6',
            cursor: 'pointer',
          }}
        >
          👀 친구방 보기
        </button>
      </div>

      {/* 배너 광고 */}
      <div style={{ padding: '16px 20px 0' }}>
        <BannerAd variant="text" mode="inline" />
      </div>

      {modal && <CheckinModal onClose={() => setModal(false)} />}
    </div>
  );
}
