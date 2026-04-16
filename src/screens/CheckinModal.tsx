import { useState } from 'react';
import { useCheckin } from '../hooks/useCheckin';
import { useMe } from '../hooks/useMe';
import { CHECKIN_BASE_POINTS } from '../lib/rewards';

type Step = 'confirm' | 'diary' | 'exemption' | 'done' | 'error';
type DoneResult = { pointsEarned: number; bonus: number };

export function CheckinModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<Step>('confirm');
  const [diary, setDiary] = useState('');
  const [isExemption, setIsExemption] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [done, setDone] = useState<DoneResult>({ pointsEarned: CHECKIN_BASE_POINTS, bonus: 0 });
  const m = useCheckin();
  const { data: me } = useMe();

  function goDiary(exemption: boolean) {
    setIsExemption(exemption);
    setStep('diary');
  }

  function handleSubmit() {
    m.mutate(
      { diary: diary || undefined, useExemption: isExemption },
      {
        onSuccess: (r) => {
          const result = r as { status?: string; pointsEarned?: number; bonus?: number };
          if (result.status === 'already') {
            setErrMsg('이미 오늘 인증했어요');
            setStep('error');
          } else {
            setDone({
              pointsEarned: result.pointsEarned ?? (isExemption ? 0 : CHECKIN_BASE_POINTS),
              bonus: result.bonus ?? 0,
            });
            setStep('done');
          }
        },
        onError: (e) => {
          setErrMsg(e instanceof Error ? e.message : '인증 중 문제가 발생했어요');
          setStep('error');
        },
      }
    );
  }

  const hasExemption = (me?.exemption_tickets ?? 0) > 0;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        zIndex: 100,
      }}
    >
      <div
        style={{
          background: '#fff',
          width: '100%',
          maxWidth: 480,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          padding: 24,
        }}
      >
        {step === 'confirm' && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 64 }}>🐷</div>
              <h2 style={{ fontSize: 20, fontWeight: 800, marginTop: 12 }}>
                오늘 하루 0원 썼나요?
              </h2>
              <p style={{ color: '#6B7280', fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
                오늘 하루 동안 불필요한 지출 없이 보냈다면
                <br />
                아래 버튼을 눌러 인증하세요!
              </p>
            </div>
            <button
              onClick={() => goDiary(false)}
              type="button"
              style={{
                width: '100%',
                background: '#FF6B9D',
                color: '#fff',
                padding: 16,
                borderRadius: 14,
                fontWeight: 700,
                fontSize: 15,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              네, 오늘 0원 썼어요! 💪
            </button>
            {hasExemption && (
              <button
                onClick={() => setStep('exemption')}
                type="button"
                style={{
                  width: '100%',
                  marginTop: 8,
                  background: '#FEF3C7',
                  color: '#92400E',
                  padding: 14,
                  borderRadius: 12,
                  fontWeight: 700,
                  fontSize: 13,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                🎟️ 면제권으로 연속 기록 지키기 ({me?.exemption_tickets}개 보유)
              </button>
            )}
            <button
              onClick={onClose}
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
              아직이에요, 나중에 할게요
            </button>
          </>
        )}

        {step === 'exemption' && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 56 }}>🎟️</div>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginTop: 12 }}>
                면제권을 사용할까요?
              </h2>
              <p style={{ color: '#6B7280', fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
                오늘 지출이 있어도 면제권을 사용하면
                <br />
                연속 기록이 끊기지 않아요.
                <br />
                <span style={{ color: '#92400E', fontWeight: 700 }}>
                  (보유 {me?.exemption_tickets}개 → 사용 후 {(me?.exemption_tickets ?? 1) - 1}개)
                </span>
              </p>
            </div>
            <button
              onClick={() => goDiary(true)}
              type="button"
              style={{
                width: '100%',
                background: '#F59E0B',
                color: '#fff',
                padding: 16,
                borderRadius: 14,
                fontWeight: 700,
                fontSize: 15,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              면제권 사용하기
            </button>
            <button
              onClick={() => setStep('confirm')}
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
              돌아가기
            </button>
          </>
        )}

        {step === 'diary' && (
          <>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>
              한 줄 일기 남기기 ✏️
            </h2>
            <p style={{ color: '#9CA3AF', fontSize: 12, marginBottom: 16 }}>
              {isExemption ? '면제권 사용 사유를 남겨도 좋아요.' : '선택사항이에요. 건너뛰어도 인증됩니다!'}
            </p>
            <textarea
              value={diary}
              onChange={(e) => setDiary(e.target.value.slice(0, 100))}
              placeholder={isExemption ? '예: 친구 생일이라 어쩔 수 없었어 😅' : '예: 오늘은 집밥 해먹었다 🍚'}
              style={{
                width: '100%',
                minHeight: 80,
                padding: 12,
                borderRadius: 12,
                border: '1px solid #E5E7EB',
                fontSize: 14,
                resize: 'none',
                boxSizing: 'border-box',
                color: '#111',
                background: '#fff',
              }}
            />
            <div
              style={{
                textAlign: 'right',
                fontSize: 11,
                color: '#9CA3AF',
                marginTop: 4,
              }}
            >
              {diary.length}/100
            </div>
            <button
              disabled={m.isPending}
              onClick={handleSubmit}
              type="button"
              style={{
                width: '100%',
                marginTop: 12,
                background: isExemption ? '#F59E0B' : '#FF6B9D',
                color: '#fff',
                padding: 14,
                borderRadius: 12,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              {m.isPending ? '처리 중...' : isExemption ? '면제권 사용하고 인증' : '인증 완료하기'}
            </button>
            <button
              disabled={m.isPending}
              onClick={() => {
                setDiary('');
                handleSubmit();
              }}
              type="button"
              style={{
                width: '100%',
                marginTop: 8,
                background: 'transparent',
                color: '#6B7280',
                padding: 12,
                border: 'none',
                cursor: 'pointer',
                fontSize: 13,
              }}
            >
              건너뛰고 인증하기
            </button>
            <button
              disabled={m.isPending}
              onClick={() => setStep(isExemption ? 'exemption' : 'confirm')}
              type="button"
              style={{
                width: '100%',
                marginTop: 4,
                background: 'transparent',
                color: '#9CA3AF',
                padding: 10,
                border: 'none',
                cursor: 'pointer',
                fontSize: 12,
              }}
            >
              돌아가기
            </button>
          </>
        )}

        {step === 'done' && (
          <>
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: 80 }}>{isExemption ? '🎟️' : '🎉'}</div>
              <h2 style={{ fontSize: 22, fontWeight: 800, marginTop: 12 }}>
                {isExemption ? '면제권 사용 완료!' : '인증 완료!'}
              </h2>
              <p style={{ color: '#6B7280', fontSize: 14, marginTop: 8 }}>
                {isExemption
                  ? '연속 기록이 안전하게 지켜졌어요 🛡️'
                  : '오늘도 무지출 성공! 대단해요 🐷'}
              </p>
              <div
                style={{
                  marginTop: 16,
                  background: isExemption ? '#FEF3C7' : '#FFF5F7',
                  borderRadius: 12,
                  padding: 16,
                  fontSize: 14,
                }}
              >
                <div style={{ color: isExemption ? '#92400E' : '#FF6B9D', fontWeight: 700 }}>
                  {isExemption ? '면제권 1개 사용' : `+${done.pointsEarned}P 적립`}
                </div>
                {!isExemption && done.bonus > 0 && (
                  <div
                    style={{
                      marginTop: 6,
                      background: '#FFF0F5',
                      borderRadius: 8,
                      padding: '6px 10px',
                      fontSize: 12,
                      color: '#B91C5C',
                      fontWeight: 600,
                    }}
                  >
                    🎊 연속 기록 보너스 +{done.bonus}P
                  </div>
                )}
                <div style={{ color: '#9CA3AF', fontSize: 12, marginTop: 4 }}>
                  {isExemption ? '내일은 꼭 인증해봐요!' : '꼬물이가 성장하고 있어요!'}
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              type="button"
              style={{
                width: '100%',
                marginTop: 16,
                background: '#FF6B9D',
                color: '#fff',
                padding: 14,
                borderRadius: 12,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              확인
            </button>
          </>
        )}

        {step === 'error' && (
          <>
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: 64 }}>⚠️</div>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginTop: 12, color: '#EF4444' }}>
                {errMsg || '문제가 발생했어요'}
              </h2>
              <p style={{ color: '#6B7280', fontSize: 13, marginTop: 8 }}>
                잠시 후 다시 시도해주세요.
              </p>
            </div>
            <button
              onClick={onClose}
              type="button"
              style={{
                width: '100%',
                marginTop: 12,
                background: '#F3F4F6',
                color: '#374151',
                padding: 14,
                borderRadius: 12,
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              닫기
            </button>
          </>
        )}
      </div>
    </div>
  );
}
