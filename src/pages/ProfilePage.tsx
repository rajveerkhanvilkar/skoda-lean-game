import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { GAMES } from '../data/games';
import { useApp } from '../context/AppContext';
import { formatNumber, pick } from '../i18n/translations';
import { CreatedByFooter, GameCardIcon, HeaderBrainGearWatermark } from '../components/BrandSvg';
import { TopBar } from '../components/TopBar';
import { BottomNav } from '../components/BottomNav';
import { JoinBannerCard } from '../components/JoinBannerCard';

export const ProfilePage: React.FC = () => {
  const { player, lang, t, totalScore, playedGamesCount } = useApp();
  const [showEmp, setShowEmp] = useState(false);

  if (!player.nickname) {
    return <Navigate to="/onboarding" replace />;
  }

  const initial = player.nickname.charAt(0).toUpperCase();

  const sectionHeaderStyle: React.CSSProperties = {
    margin: '22px 0 10px',
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: '0.15em',
    textTransform: 'uppercase',
    color: '#7c8b83',
  };

  return (
    <div style={{ minHeight: '100dvh', backgroundColor: '#eaf1ec', paddingBottom: 96 }}>
      {/* Hero Header */}
      <header className="bg-hero" style={{ paddingTop: 20, paddingBottom: 24 }}>
        <HeaderBrainGearWatermark />
        <div className="arena-container" style={{ position: 'relative', zIndex: 2 }}>
          <TopBar showInfo />

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 18 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '999px',
                backgroundColor: '#78faae',
                color: '#06231b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                fontWeight: 900,
                flexShrink: 0,
              }}
            >
              {initial}
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#ffffff' }}>{player.nickname}</div>
          </div>
        </div>
      </header>

      <main className="arena-container">
        {/* NICKNAME */}
        <h2 style={sectionHeaderStyle}>{t('nicknameSection')}</h2>
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e6ece6',
            borderRadius: 18,
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            boxShadow: '0 8px 18px -14px #0b2e2580',
          }}
        >
          <span style={{ fontSize: 15.5, fontWeight: 700, color: '#0c201b' }}>
            {player.nickname}
          </span>
          <Link
            to="/onboarding?edit=1"
            style={{
              padding: '9px 18px',
              borderRadius: 999,
              backgroundColor: '#0e3a2f',
              color: '#ffffff',
              fontSize: 13.5,
              fontWeight: 700,
            }}
          >
            {t('changeNickname')}
          </Link>
        </div>

        {/* EMPLOYEE ID */}
        <h2 style={sectionHeaderStyle}>{t('employeeIdSection')}</h2>
        {player.employeeNumber ? (
          <div
            style={{
              backgroundColor: '#0e3a2f',
              color: '#ffffff',
              border: '1.5px solid #78faae',
              borderRadius: 18,
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              boxShadow: '0 8px 18px -14px #0b2e2580',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#78faae', fontWeight: 800 }}>
                <Lock size={13} />
                <span>{t('privateEmpVisibleOnlyToYou')}</span>
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, fontFamily: 'monospace', marginTop: 4 }}>
                {showEmp
                  ? player.employeeNumber
                  : `${player.employeeNumber.slice(0, 1)}${'*'.repeat(Math.max(3, player.employeeNumber.length - 2))}${player.employeeNumber.length > 2 ? player.employeeNumber.slice(-1) : ''}`}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => setShowEmp((v) => !v)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: 12.5,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {showEmp ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>{showEmp ? t('hideLabel') : t('showLabel')}</span>
              </button>
              <Link
                to="/join"
                style={{
                  padding: '9px 14px',
                  borderRadius: 999,
                  backgroundColor: '#78faae',
                  color: '#06231b',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                {t('changeEmployeeId')}
              </Link>
            </div>
          </div>
        ) : (
          <JoinBannerCard />
        )}

        {/* STATISTICS */}
        <h2 style={sectionHeaderStyle}>{t('statisticsSection')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e6ece6',
              borderRadius: 18,
              padding: '16px 18px',
              boxShadow: '0 8px 18px -14px #0b2e2580',
            }}
          >
            <div className="tabular-nums" style={{ fontSize: 22, fontWeight: 800, color: '#0c201b' }}>
              {formatNumber(totalScore, lang)}
            </div>
            <div style={{ fontSize: 13, color: '#5e7068', marginTop: 2 }}>{t('totalPoints')}</div>
          </div>

          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e6ece6',
              borderRadius: 18,
              padding: '16px 18px',
              boxShadow: '0 8px 18px -14px #0b2e2580',
            }}
          >
            <div className="tabular-nums" style={{ fontSize: 22, fontWeight: 800, color: '#0c201b' }}>
              {playedGamesCount}/7
            </div>
            <div style={{ fontSize: 13, color: '#5e7068', marginTop: 2 }}>{t('gamesPlayedLabel')}</div>
          </div>
        </div>

        {/* GAME RESULTS */}
        <h2 style={sectionHeaderStyle}>{t('gameResultsSection')}</h2>
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e6ece6',
            borderRadius: 20,
            overflow: 'hidden',
            boxShadow: '0 8px 18px -14px #0b2e2580',
          }}
        >
          {GAMES.map((game, idx) => {
            const stat = player.games[game.slug];
            const isPlayed = stat && stat.playsCount > 0;
            return (
              <Link
                key={game.slug}
                to={`/game/${game.slug}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 18px',
                  borderBottom: idx < GAMES.length - 1 ? '1px solid #eef2ee' : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                  <div style={{ width: 54, height: 42, flexShrink: 0, overflow: 'hidden' }}>
                    <GameCardIcon slug={game.slug} className="w-full h-full" />
                  </div>
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#0c201b' }}>
                    {pick(game.name, lang)}
                  </span>
                </div>

                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 14,
                    fontWeight: isPlayed ? 800 : 500,
                    color: isPlayed ? '#0c201b' : '#7c8b83',
                  }}
                >
                  {isPlayed ? formatNumber(stat.bestScore ?? 0, lang) : t('notPlayed')}
                </span>
              </Link>
            );
          })}
        </div>

        <CreatedByFooter label={t('createdBy')} />
      </main>

      <BottomNav />
    </div>
  );
};
