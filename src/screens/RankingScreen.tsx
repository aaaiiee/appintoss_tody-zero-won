import { useRanking, type RankingUser } from '../hooks/useRanking';
import { useMe } from '../hooks/useMe';
import { BannerAd } from '../components/BannerAd';

const MEDALS = ['🥇', '🥈', '🥉'];
const PODIUM_BG = ['#FEF3C7', '#F3F4F6', '#FED7AA'];
const PIG_SIZES = [48, 40, 36];

function Podium({ users }: { users: RankingUser[] }) {
  const order = [1, 0, 2];
  const heights = [100, 130, 80];

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-end',
        gap: 8,
        padding: '0 20px 20px',
      }}
    >
      {order.map((idx) => {
        const u = users[idx];
        if (!u) return null;
        return (
          <div key={u.id} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: PIG_SIZES[idx], marginBottom: 4 }}>🐷</div>
            <div style={{ fontSize: 20, marginBottom: 2 }}>{MEDALS[idx]}</div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: '#374151',
                marginBottom: 2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {u.nickname}
            </div>
            <div style={{ fontSize: 11, color: '#FF6B9D', fontWeight: 700, marginBottom: 8 }}>
              🔥 {u.current_streak}일
            </div>
            <div
              style={{
                height: heights[idx],
                background: PODIUM_BG[idx],
                borderTopLeftRadius: 12,
                borderTopRightRadius: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 24,
                color: '#374151',
              }}
            >
              {idx + 1}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function RankRow({ user, rank }: { user: RankingUser; rank: number }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 20px',
        borderBottom: '1px solid #F3F4F6',
      }}
    >
      <div
        style={{
          width: 28,
          fontWeight: 700,
          fontSize: 14,
          color: '#9CA3AF',
          textAlign: 'center',
        }}
      >
        {rank}
      </div>
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: '#FFF5F7',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 18,
        }}
      >
        🐷
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 14, color: '#111' }}>{user.nickname}</div>
        <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>{user.character_name}</div>
      </div>
      <div style={{ color: '#FF6B9D', fontWeight: 700, fontSize: 14 }}>
        {user.current_streak}일
      </div>
    </div>
  );
}

export function RankingScreen() {
  const { data } = useRanking();
  const { data: me } = useMe();
  if (!data) return null;

  const top3 = data.top.slice(0, 3);
  const rest = data.top.slice(3);

  return (
    <div style={{ paddingBottom: 100, background: '#fff', minHeight: '100vh' }}>
      {/* 헤더 */}
      <div
        style={{
          background: 'linear-gradient(180deg, #FFF5F7 0%, #fff 100%)',
          padding: '20px 20px 0',
        }}
      >
        <h2 style={{ fontSize: 22, fontWeight: 800, textAlign: 'center', color: '#111' }}>
          전국 랭킹 🏆
        </h2>
        <p
          style={{
            textAlign: 'center',
            fontSize: 12,
            color: '#9CA3AF',
            marginTop: 4,
            marginBottom: 20,
          }}
        >
          연속 무지출 일수 기준
        </p>
      </div>

      {/* 내 순위 카드 */}
      {me && (
        <div
          style={{
            margin: '0 20px 20px',
            background: 'linear-gradient(135deg, #FF6B9D 0%, #FFB84D 100%)',
            borderRadius: 16,
            padding: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            color: '#fff',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
            }}
          >
            🐷
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>내 순위</div>
            <div style={{ fontSize: 12, opacity: 0.9, marginTop: 2 }}>
              {me.character_name} · 🔥 {me.current_streak}일
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{data.myRank}위</div>
          </div>
        </div>
      )}

      {/* 포디엄 (1/2/3위) */}
      {top3.length >= 3 && <Podium users={top3} />}

      {/* 4위 이하 리스트 */}
      <div style={{ background: '#fff' }}>
        {rest.map((u, i) => (
          <RankRow key={u.id} user={u} rank={i + 4} />
        ))}
      </div>

      {/* 배너 광고 — 리스트 중간 */}
      <div style={{ padding: '8px 20px' }}>
        <BannerAd variant="image" mode="fixed" />
      </div>

      {data.top.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: '#9CA3AF', fontSize: 13 }}>
          아직 랭킹 데이터가 없어요.
        </div>
      )}
    </div>
  );
}
