import { Link, useLocation } from 'react-router-dom';

const TABS = [
  { to: '/home', icon: '🏠', label: '홈' },
  { to: '/ranking', icon: '🏆', label: '랭킹' },
  { to: '/rooms', icon: '👥', label: '친구방' },
  { to: '/profile', icon: '👤', label: '프로필' },
];

export function BottomTabBar() {
  const { pathname } = useLocation();
  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: '#fff',
        padding: '12px 0 20px',
        display: 'flex',
        justifyContent: 'space-around',
        borderTop: '1px solid #F3F4F6',
      }}
    >
      {TABS.map((t) => {
        const active = pathname.startsWith(t.to);
        return (
          <Link
            key={t.to}
            to={t.to}
            style={{
              textAlign: 'center',
              textDecoration: 'none',
              color: active ? '#FF6B9D' : '#9CA3AF',
              fontSize: 10,
              fontWeight: active ? 700 : 400,
            }}
          >
            <div style={{ fontSize: 18 }}>{t.icon}</div>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
