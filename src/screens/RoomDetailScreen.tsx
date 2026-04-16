import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useRoom } from '../hooks/useRooms';
import { loadShare } from '../lib/toss-sdk';
import { BannerAd } from '../components/BannerAd';

export function RoomDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const { data } = useRoom(id!);
  const [copied, setCopied] = useState(false);
  if (!data) return null;
  const { room, members, todays } = data;
  const checked = new Set(todays.map((t: any) => t.user_id));

  async function invite() {
    try {
      const s = await loadShare();
      if (s) {
        const link = await s.getTossShareLink({ path: `/invite/${room.invite_code}` });
        await s.share({ url: link, message: '같이 무지출 챌린지 해요! 🐷' });
        return;
      }
    } catch {
      // SDK unavailable
    }
    await navigator.clipboard.writeText(room.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div style={{ padding: 20, paddingBottom: 100 }}>
      <h2 style={{ fontSize: 20, fontWeight: 800 }}>{room.name}</h2>

      {/* 초대 코드 카드 */}
      <div
        style={{
          marginTop: 16,
          background: '#FFF5F7',
          borderRadius: 12,
          padding: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontSize: 11, color: '#9CA3AF' }}>초대 코드</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#FF6B9D', letterSpacing: 2 }}>
            {room.invite_code}
          </div>
        </div>
        <button
          onClick={invite}
          type="button"
          style={{
            background: '#FF6B9D',
            color: '#fff',
            padding: '10px 20px',
            borderRadius: 10,
            border: 'none',
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          {copied ? '복사됨! ✅' : '코드 복사'}
        </button>
      </div>
      {copied && (
        <div
          style={{
            marginTop: 8,
            background: '#ECFDF5',
            borderRadius: 10,
            padding: 12,
            fontSize: 12,
            color: '#065F46',
            textAlign: 'center',
          }}
        >
          📋 초대 코드가 복사되었어요! 친구에게 카톡으로 보내주세요.
          <br />
          친구가 "친구방" 탭 → "코드로 참여"에서 입력하면 됩니다.
        </div>
      )}

      {/* 멤버 현황 */}
      <div style={{ marginTop: 24, fontSize: 14, color: '#6B7280', fontWeight: 600 }}>
        오늘 인증 현황 ({members.length}명)
      </div>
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
          <div
            style={{
              color: checked.has(m.user_id) ? '#10B981' : '#D1D5DB',
              fontWeight: 700,
              fontSize: 16,
            }}
          >
            {checked.has(m.user_id) ? '✓' : '·'}
          </div>
        </div>
      ))}

      {/* 배너 광고 */}
      <div style={{ marginTop: 16 }}>
        <BannerAd variant="text" mode="inline" />
      </div>

      {members.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: 40,
            color: '#9CA3AF',
            fontSize: 13,
          }}
        >
          아직 멤버가 없어요.
          <br />
          초대 코드를 공유해보세요!
        </div>
      )}
    </div>
  );
}
