import { useState } from 'react';
import { login } from '../lib/auth';

export function IntroScreen() {
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState('');

  async function handleStart() {
    setErr('');
    setPending(true);
    try {
      await login();
    } catch (e) {
      setErr(e instanceof Error ? e.message : '로그인 중 문제가 발생했어요');
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg,#FFF5F7,#FFE4EC)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div style={{ fontSize: 120 }}>🐷</div>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: '#111', marginTop: 16 }}>
        오늘도 무지출
      </h1>
      <p style={{ color: '#6B7280', marginTop: 8, textAlign: 'center' }}>
        친구들과 함께 0원 챌린지 시작!
      </p>
      <button
        onClick={handleStart}
        disabled={pending}
        type="button"
        style={{
          marginTop: 32,
          background: pending ? '#D1D5DB' : '#FF6B9D',
          color: '#fff',
          padding: '16px 48px',
          borderRadius: 14,
          fontSize: 16,
          fontWeight: 700,
          border: 'none',
          boxShadow: pending ? 'none' : '0 6px 16px rgba(255,107,157,0.4)',
          cursor: pending ? 'default' : 'pointer',
        }}
      >
        {pending ? '잠시만요...' : '시작하기'}
      </button>
      {err && (
        <p style={{ color: '#EF4444', marginTop: 16, fontSize: 13, textAlign: 'center' }}>
          {err}
        </p>
      )}
    </div>
  );
}
