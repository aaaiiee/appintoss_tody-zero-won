import { useState } from 'react';
import { useCheckin } from '../hooks/useCheckin';

export function CheckinModal({ onClose }: { onClose: () => void }) {
  const [diary, setDiary] = useState('');
  const m = useCheckin();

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
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          padding: 24,
        }}
      >
        <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>오늘도 0원 썼어요 🐷</h2>
        <textarea
          value={diary}
          onChange={(e) => setDiary(e.target.value.slice(0, 100))}
          placeholder="한 줄 일기 (선택)"
          style={{
            width: '100%',
            minHeight: 80,
            padding: 12,
            borderRadius: 12,
            border: '1px solid #E5E7EB',
          }}
        />
        <button
          disabled={m.isPending}
          onClick={() => m.mutate({ diary }, { onSuccess: onClose })}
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
          {m.isPending ? '인증 중...' : '인증하기'}
        </button>
        <button
          onClick={onClose}
          style={{
            width: '100%',
            marginTop: 8,
            background: 'transparent',
            color: '#6B7280',
            padding: 12,
            border: 'none',
          }}
        >
          닫기
        </button>
      </div>
    </div>
  );
}
