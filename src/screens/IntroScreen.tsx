import { login } from '../lib/auth';

export function IntroScreen() {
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
        onClick={login}
        style={{
          marginTop: 32,
          background: '#FF6B9D',
          color: '#fff',
          padding: '16px 48px',
          borderRadius: 14,
          fontSize: 16,
          fontWeight: 700,
          border: 'none',
          boxShadow: '0 6px 16px rgba(255,107,157,0.4)',
        }}
      >
        시작하기
      </button>
    </div>
  );
}
