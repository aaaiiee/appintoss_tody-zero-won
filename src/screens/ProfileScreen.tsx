import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useMe, updateMockMe } from '../hooks/useMe';
import { useAdReward } from '../hooks/useAdReward';
import { useRewardedAd } from '../hooks/useRewardedAd';
import { useCheckinHistory, formatCheckinTime } from '../hooks/useCheckinHistory';
import { useAuth } from '../stores/auth-store';
import {
  MAX_DAILY_AD_REWARDS,
  AD_REWARD_POINTS,
  canClaimAdReward,
  incrementAdCount,
  remainingAdRewards,
} from '../lib/adCap';
import { CHECKIN_BASE_POINTS, STREAK_BONUSES } from '../lib/rewards';

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div style={{ flex: 1, background: '#fff', borderRadius: 12, padding: 16, textAlign: 'center' }}>
      <div style={{ fontSize: 11, color: '#9CA3AF', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: '#111' }}>{value}</div>
      {sub && <div style={{ fontSize: 10, color: '#6B7280', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

type ModalType = 'none' | 'editName' | 'checkinHistory' | 'notification' | 'terms' | 'contact' | 'adResult';

export function ProfileScreen() {
  const { data: me } = useMe();
  const ad = useAdReward();
  const clear = useAuth((s) => s.clear);
  const qc = useQueryClient();
  const [modal, setModal] = useState<ModalType>('none');
  const [charName, setCharName] = useState('');
  const [notiEnabled, setNotiEnabled] = useState(true);
  const [remaining, setRemaining] = useState(() => remainingAdRewards());
  const exhausted = remaining <= 0;

  const rewarded = useRewardedAd({
    onReward: (_unitType, unitAmount) => {
      if (!canClaimAdReward()) return;
      incrementAdCount();
      setRemaining(remainingAdRewards());
      ad.mutate({ unitAmount });
    },
    onDismiss: () => {
      setModal('adResult');
    },
  });

  const { data: history = [] } = useCheckinHistory();

  if (!me) return null;

  function handleSaveName() {
    const name = charName.trim();
    if (name) {
      updateMockMe({ character_name: name });
      qc.invalidateQueries({ queryKey: ['me'] });
    }
    setModal('none');
  }

  async function handleAdClick() {
    if (!canClaimAdReward()) {
      setModal('adResult');
      return;
    }
    if (rewarded.isReady) {
      await rewarded.showAd();
    } else if (!rewarded.isSupported) {
      // Browser dev fallback: simulate reward with same daily cap
      incrementAdCount();
      setRemaining(remainingAdRewards());
      ad.mutate({ unitAmount: AD_REWARD_POINTS });
      setModal('adResult');
    } else {
      rewarded.reload();
    }
  }


  return (
    <div style={{ padding: 20, paddingBottom: 100, background: 'linear-gradient(180deg, #FFF5F7 0%, #fff 30%)', minHeight: '100vh' }}>
      {/* 프로필 헤더 */}
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ fontSize: 64 }}>🐷</div>
        <h2 style={{ fontSize: 20, fontWeight: 800, marginTop: 8 }}>{me.nickname}</h2>
        <button
          onClick={() => { setCharName(me.character_name); setModal('editName'); }}
          type="button"
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: '#FF6B9D', fontWeight: 600, marginTop: 4 }}
        >
          {me.character_name} · Lv.{me.character_level} ✏️
        </button>
      </div>

      {/* 통계 */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <StatCard label="현재 연속" value={`${me.current_streak}일`} sub="🔥" />
        <StatCard label="최고 기록" value={`${me.longest_streak}일`} sub="👑" />
        <StatCard label="포인트" value={`${me.total_points}P`} sub="💰" />
      </div>

      {/* 면제권 */}
      <div style={{ background: '#fff', borderRadius: 12, padding: 16, marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>🎟️ 면제권</div>
          <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>실패해도 연속 기록을 지켜줘요</div>
        </div>
        <div style={{ background: '#FEF3C7', color: '#92400E', padding: '6px 14px', borderRadius: 20, fontWeight: 700, fontSize: 14 }}>
          {me.exemption_tickets}개
        </div>
      </div>

      {/* 광고 보상 */}
      <button
        onClick={handleAdClick}
        disabled={rewarded.isShowing || ad.isPending || rewarded.isLoading || exhausted}
        type="button"
        style={{
          width: '100%',
          background:
            exhausted || rewarded.isShowing || ad.isPending
              ? '#D1D5DB'
              : 'linear-gradient(90deg, #FFB84D 0%, #FF6B9D 100%)',
          color: '#fff',
          padding: 16,
          borderRadius: 14,
          fontWeight: 700,
          fontSize: 15,
          border: 'none',
          cursor:
            exhausted || rewarded.isShowing || ad.isPending ? 'default' : 'pointer',
          marginBottom: 4,
        }}
      >
        {exhausted
          ? '오늘 광고 보상 소진 — 내일 다시 받을 수 있어요'
          : rewarded.isShowing
            ? '광고 재생 중...'
            : ad.isPending
              ? '보상 지급 중...'
              : rewarded.isLoading
                ? '광고 준비 중...'
                : `🎬 광고 보고 +${AD_REWARD_POINTS}P 받기 (${remaining}/${MAX_DAILY_AD_REWARDS}회 남음)`}
      </button>
      <div style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center', marginBottom: 8 }}>
        {exhausted
          ? '하루 최대 3회까지 보상 받을 수 있어요'
          : rewarded.isReady
            ? '✓ 광고 준비 완료'
            : rewarded.isLoading
              ? '광고 불러오는 중...'
              : !rewarded.isSupported
                ? '(브라우저 개발 모드)'
                : '⚠️ 광고 준비 실패'}
      </div>

      {/* 메뉴 */}
      <div style={{ background: '#fff', borderRadius: 12, marginTop: 16, overflow: 'hidden' }}>
        {[
          { icon: '📊', label: '내 인증 기록', action: () => setModal('checkinHistory') },
          { icon: '🔔', label: '알림 설정', action: () => setModal('notification') },
          { icon: '📋', label: '이용약관', action: () => setModal('terms') },
          { icon: '💬', label: '문의하기', action: () => setModal('contact') },
        ].map((item, i) => (
          <button
            key={item.label}
            onClick={item.action}
            type="button"
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: 'transparent', border: 'none', borderBottom: i < 3 ? '1px solid #F3F4F6' : 'none', cursor: 'pointer', fontSize: 14, color: '#374151', textAlign: 'left' }}
          >
            <span>{item.icon}</span>
            <span style={{ flex: 1 }}>{item.label}</span>
            <span style={{ color: '#D1D5DB' }}>›</span>
          </button>
        ))}
      </div>

      <button onClick={clear} type="button" style={{ width: '100%', marginTop: 24, color: '#EF4444', padding: 14, background: 'transparent', border: 'none', fontSize: 14, cursor: 'pointer' }}>
        로그아웃
      </button>

      {/* 모달들 */}
      {modal !== 'none' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: 480, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '80vh', overflowY: 'auto' }}>

            {/* 캐릭터 이름 수정 */}
            {modal === 'editName' && (
              <>
                <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>캐릭터 이름 변경 ✏️</h3>
                <input
                  value={charName}
                  onChange={(e) => setCharName(e.target.value.slice(0, 10))}
                  placeholder="새 이름 (최대 10자)"
                  style={{ width: '100%', padding: 14, borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 16, boxSizing: 'border-box', textAlign: 'center', fontWeight: 700, color: '#111', background: '#fff' }}
                />
                <div style={{ textAlign: 'right', fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>{charName.length}/10</div>
                <button onClick={handleSaveName} type="button" style={{ width: '100%', marginTop: 16, background: '#FF6B9D', color: '#fff', padding: 14, borderRadius: 12, fontWeight: 700, border: 'none', cursor: 'pointer' }}>
                  변경하기
                </button>
              </>
            )}

            {/* 인증 기록 */}
            {modal === 'checkinHistory' && (
              <>
                <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>내 인증 기록 📊</h3>
                <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 16 }}>
                  최근 {history.length}건
                </p>
                {history.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 40, color: '#9CA3AF', fontSize: 13 }}>
                    아직 인증 기록이 없어요.
                    <br />
                    홈에서 오늘의 무지출을 인증해보세요! 🐷
                  </div>
                ) : (
                  history.map((h) => (
                    <div
                      key={h.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        padding: '12px 0',
                        borderBottom: '1px solid #F3F4F6',
                      }}
                    >
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          background: h.status === 'success' ? '#ECFDF5' : '#FEF3C7',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 16,
                          flexShrink: 0,
                        }}
                      >
                        {h.status === 'success' ? '✅' : '🎟️'}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            fontSize: 12,
                            color: '#9CA3AF',
                          }}
                        >
                          <span>{h.date}</span>
                          <span>·</span>
                          <span>{formatCheckinTime(h.timestamp)}</span>
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            color: h.diary ? '#374151' : '#9CA3AF',
                            marginTop: 4,
                            lineHeight: 1.5,
                            wordBreak: 'break-word',
                          }}
                        >
                          {h.diary || (h.status === 'exemption' ? '면제권 사용' : '한 줄 일기 없음')}
                        </div>
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: h.status === 'success' ? '#10B981' : '#F59E0B',
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {h.status === 'success' ? `+${h.pointsEarned}P` : '면제'}
                      </div>
                    </div>
                  ))
                )}
              </>
            )}

            {/* 알림 설정 */}
            {modal === 'notification' && (
              <>
                <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>알림 설정 🔔</h3>
                {[
                  { label: '아침 격려 알림 (09:00)', key: 'morning' },
                  { label: '저녁 인증 리마인드 (21:00)', key: 'evening' },
                  { label: '친구 인증 알림', key: 'friend' },
                ].map((item) => (
                  <div key={item.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #F3F4F6' }}>
                    <span style={{ fontSize: 14, color: '#374151' }}>{item.label}</span>
                    <button
                      onClick={() => setNotiEnabled(!notiEnabled)}
                      type="button"
                      style={{ width: 48, height: 28, borderRadius: 14, background: notiEnabled ? '#FF6B9D' : '#D1D5DB', border: 'none', position: 'relative', cursor: 'pointer', transition: 'background 0.2s' }}
                    >
                      <div style={{ width: 22, height: 22, borderRadius: 11, background: '#fff', position: 'absolute', top: 3, left: notiEnabled ? 23 : 3, transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
                    </button>
                  </div>
                ))}
                <p style={{ fontSize: 12, color: '#9CA3AF', marginTop: 12 }}>
                  토스 앱 알림이 꺼져있으면 푸시가 오지 않아요.
                </p>
              </>
            )}

            {/* 이용약관 */}
            {modal === 'terms' && (
              <>
                <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>이용약관 📋</h3>
                <div style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.8 }}>
                  <p><b>제1조 (목적)</b><br />본 약관은 "오늘도 무지출" 미니앱의 이용 조건을 규정합니다.</p>
                  <p><b>제2조 (서비스 내용)</b><br />사용자는 매일 무지출 인증을 통해 포인트를 적립하고, 친구방에서 함께 챌린지를 진행할 수 있습니다.</p>
                  <p><b>제3조 (포인트)</b><br />포인트는 무지출 인증({CHECKIN_BASE_POINTS}P/일, 연속 7일 +{STREAK_BONUSES[7]}P · 30일 +{STREAK_BONUSES[30]}P 보너스) 및 광고 시청({AD_REWARD_POINTS}P/회, 일 {MAX_DAILY_AD_REWARDS}회)으로 적립됩니다. 포인트는 토스포인트로 전환 가능합니다(추후 지원).</p>
                  <p><b>제4조 (면제권)</b><br />면제권은 매주 월요일 1개 지급되며, 최대 3개까지 보유 가능합니다.</p>
                  <p><b>제5조 (개인정보)</b><br />토스 로그인 시 제공되는 닉네임만 수집하며, 금융정보는 수집하지 않습니다.</p>
                </div>
              </>
            )}

            {/* 문의하기 */}
            {modal === 'contact' && (
              <>
                <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>문의하기 💬</h3>
                <div style={{ textAlign: 'center', padding: 20 }}>
                  <div style={{ fontSize: 48 }}>📮</div>
                  <p style={{ fontSize: 14, color: '#374151', marginTop: 12 }}>불편한 점이나 건의사항이 있으신가요?</p>
                  <p style={{ fontSize: 13, color: '#9CA3AF', marginTop: 8 }}>아래 이메일로 문의해주세요.</p>
                  <div style={{ marginTop: 16, background: '#F3F4F6', borderRadius: 12, padding: 14, fontSize: 14, fontWeight: 600, color: '#374151' }}>
                    support@nospend.app
                  </div>
                </div>
              </>
            )}

            {/* 광고 결과 */}
            {modal === 'adResult' && (
              <>
                <div style={{ textAlign: 'center', padding: 20 }}>
                  <div style={{ fontSize: 64 }}>🎬</div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, marginTop: 12 }}>
                    {exhausted
                      ? '오늘 광고 보상 소진'
                      : ad.isError
                        ? '광고를 불러올 수 없어요'
                        : `+${AD_REWARD_POINTS}P 적립 완료!`}
                  </h3>
                  <p style={{ color: '#6B7280', fontSize: 13, marginTop: 8 }}>
                    {exhausted
                      ? '하루 3회까지 받을 수 있어요. 내일 다시 시도해주세요.'
                      : ad.isError
                        ? '잠시 후 다시 시도해주세요.'
                        : `오늘 ${MAX_DAILY_AD_REWARDS - remaining}/${MAX_DAILY_AD_REWARDS}회 적립 · 토스포인트 전환 가능 (추후 지원)`}
                  </p>
                </div>
              </>
            )}

            {/* 닫기 버튼 */}
            <button
              onClick={() => setModal('none')}
              type="button"
              style={{ width: '100%', marginTop: 16, background: '#F3F4F6', color: '#374151', padding: 14, borderRadius: 12, fontWeight: 600, border: 'none', cursor: 'pointer' }}
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
