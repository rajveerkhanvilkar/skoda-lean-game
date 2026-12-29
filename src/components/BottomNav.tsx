import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Trophy, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const BottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const { t } = useApp();

  const isMenu = pathname === '/';
  const isHall = pathname.startsWith('/leaderboard');
  const isProfile = pathname === '/profile';

  const itemStyle = (active: boolean): React.CSSProperties => ({
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    color: active ? '#27c06d' : '#7c8b83',
    fontSize: 12,
    fontWeight: 700,
    padding: '8px 4px',
    transition: 'color 0.15s ease',
  });

  return (
    <nav
      aria-label="Bottom Navigation"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        height: 73,
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        borderTop: '1px solid #e6ece6',
        zIndex: 30,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <div
        className="arena-container"
        style={{
          display: 'flex',
          alignItems: 'center',
          height: '100%',
        }}
      >
        <Link to="/" style={itemStyle(isMenu)}>
          <Home size={20} strokeWidth={2.1} />
          <span>{t('navMenu')}</span>
        </Link>
        <Link to="/leaderboard/overall" style={itemStyle(isHall)}>
          <Trophy size={20} strokeWidth={2.1} />
          <span>{t('navHallOfFame')}</span>
        </Link>
        <Link to="/profile" style={itemStyle(isProfile)}>
          <User size={20} strokeWidth={2.1} />
          <span>{t('navProfile')}</span>
        </Link>
      </div>
    </nav>
  );
};
