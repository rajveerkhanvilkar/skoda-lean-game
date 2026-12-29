import React, { useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, MapPin, Search, Trophy, X } from 'lucide-react';
import { GAMES, getGameById } from '../data/games';
import { getAvatarColor } from '../data/leaderboardSeed';
import { useApp } from '../context/AppContext';
import { formatNumber, pick } from '../i18n/translations';
import { CreatedByFooter, HeaderBrainGearWatermark } from '../components/BrandSvg';
import { TopBar } from '../components/TopBar';
import { BottomNav } from '../components/BottomNav';
import { JoinBannerCard } from '../components/JoinBannerCard';
import { GameSlug } from '../types';

export const LeaderboardPage: React.FC = () => {
  const { filter } = useParams();
  const { player, lang, t, getLeaderboard } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showMyEmp, setShowMyEmp] = useState(false);

  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});

  if (!player.nickname) {
    return <Navigate to="/onboarding" replace />;
  }

  let activeFilter: 'overall' | GameSlug = 'overall';
  if (filter && filter !== 'overall') {
    const numId = Number(filter);
    const byId = Number.isFinite(numId) ? getGameById(numId) : undefined;
    const bySlug = GAMES.find((g) => g.slug === filter);
    const matched = byId || bySlug;
    if (matched) {
      activeFilter = matched.slug;
    }
  }

  const rows = getLeaderboard(activeFilter);
  const myRow = rows.find((r) => r.isMe) || null;
  const aboveRow = myRow && myRow.rank > 1 ? rows[myRow.rank - 2] : null;
  const gapToNext = aboveRow && myRow ? Math.max(1, aboveRow.totalValue - myRow.totalValue + 1) : 0;

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchedRows = useMemo(() => {
    if (!trimmedQuery) return [];
    return rows.filter((r) => r.nickname.toLowerCase().includes(trimmedQuery));
  }, [rows, trimmedQuery]);

  const firstMatch = matchedRows[0] || null;

  const scrollToRow = (key: string) => {
    const el = rowRefs.current[key];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const getMedalRing = (rank: number): string => {
    if (rank === 1) return '3px solid #f5c24b';
    if (rank === 2) return '3px solid #c7d0d6';
    if (rank === 3) return '3px solid #e8a06b';
    return 'none';
  };

  const maskedEmp = player.employeeNumber
    ? showMyEmp
      ? player.employeeNumber
      : `${player.employeeNumber.slice(0, 1)}${'*'.repeat(Math.max(3, player.employeeNumber.length - 2))}${player.employeeNumber.length > 2 ? player.employeeNumber.slice(-1) : ''}`
    : null;

  return (
    <div style={{ minHeight: '100dvh', backgroundColor: '#eaf1ec', paddingBottom: 96 }}>
      {/* Hero Header */}
      <header className="bg-hero" style={{ paddingTop: 20, paddingBottom: 24 }}>
        <HeaderBrainGearWatermark />
        <div className="arena-container" style={{ position: 'relative', zIndex: 2 }}>
          <TopBar showInfo />
          <h1
            style={{
              margin: '18px 0 0',
              fontSize: 26,
              fontWeight: 800,
              color: '#ffffff',
              lineHeight: 1.2,
            }}
          >
            {t('hallOfFameTitle')}
          </h1>
        </div>
      </header>

      <main className="arena-container" style={{ marginTop: 16 }}>
        {/* Top Spotlight Card: YOUR Position + Private EMP ID (Visible ONLY to you!) */}
        <section
          style={{
            marginBottom: 14,
            background: 'linear-gradient(155deg, #104235, #08231b)',
            borderRadius: 20,
            padding: '14px 16px',
            border: '2px solid #78faae',
            color: '#ffffff',
            boxShadow: '0 10px 24px -14px rgba(11, 46, 37, 0.7)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: '#78faae' }}>
              {t('yourPositionCard')}
            </div>
            {myRow && (
              <button
                type="button"
                onClick={() => scrollToRow(`row-${myRow.rank}`)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  backgroundColor: 'rgba(120, 250, 174, 0.16)',
                  border: '1px solid rgba(120, 250, 174, 0.45)',
                  borderRadius: 999,
                  color: '#78faae',
                  fontSize: 11,
                  fontWeight: 800,
                  padding: '3px 10px',
                }}
              >
                <MapPin size={12} />
                <span>#{myRow.rank}</span>
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 8 }}>
            <div>
              <div style={{ fontSize: 17, fontWeight: 900, color: '#ffffff' }}>
                {myRow
                  ? t('rankSummaryLine', {
                      rank: myRow.rank,
                      total: rows.length,
                      score: formatNumber(myRow.totalValue, lang),
                    })
                  : t('rankNotOnBoardYet')}
              </div>
              {myRow && (
                <div style={{ fontSize: 12, color: '#9fc4b2', marginTop: 3, fontWeight: 600 }}>
                  {myRow.rank === 1 ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#ffe66d' }}>
                      <Trophy size={13} /> {t('topLeaderBadge')}
                    </span>
                  ) : (
                    t('pointsAheadGap', {
                      pts: formatNumber(gapToNext, lang),
                      nextRank: myRow.rank - 1,
                    })
                  )}
                </div>
              )}
            </div>
          </div>

          {player.employeeNumber && (
            <div
              style={{
                marginTop: 10,
                paddingTop: 10,
                borderTop: '1px solid rgba(120, 250, 174, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#d8f6e4' }}>
                <Lock size={13} color="#78faae" />
                <span>{t('privateEmpVisibleOnlyToYou')}</span>
                <strong style={{ color: '#78faae', fontFamily: 'monospace', fontSize: 13 }}>{maskedEmp}</strong>
              </div>
              <button
                type="button"
                onClick={() => setShowMyEmp((v) => !v)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: 999,
                  color: '#ffffff',
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '3px 10px',
                }}
              >
                {showMyEmp ? <EyeOff size={12} /> : <Eye size={12} />}
                <span>{showMyEmp ? t('hideLabel') : t('showLabel')}</span>
              </button>
            </div>
          )}
        </section>

        {!player.employeeNumber && <JoinBannerCard />}

        {/* Search / Find Any Name Position on Leaderboard */}
        <div style={{ marginTop: 14 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              backgroundColor: '#ffffff',
              borderRadius: 16,
              border: '1.5px solid #d5e2db',
              padding: '0 14px',
              height: 46,
              boxShadow: '0 6px 16px -14px rgba(11, 46, 37, 0.45)',
            }}
          >
            <Search size={17} color="#5e7068" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && firstMatch) {
                  scrollToRow(`row-${firstMatch.rank}`);
                }
              }}
              placeholder={t('searchPlayerPlaceholder')}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontSize: 14,
                fontWeight: 600,
                color: '#0c201b',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ background: 'transparent', border: 'none', color: '#7c8b83', padding: 2 }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          {trimmedQuery && (
            <div
              onClick={() => firstMatch && scrollToRow(`row-${firstMatch.rank}`)}
              style={{
                marginTop: 8,
                padding: '9px 14px',
                borderRadius: 12,
                backgroundColor: firstMatch ? '#d8fce6' : '#fff1f0',
                border: `1.5px solid ${firstMatch ? '#27c06d' : '#f28b82'}`,
                color: firstMatch ? '#06231b' : '#8a1c14',
                fontSize: 13,
                fontWeight: 700,
                cursor: firstMatch ? 'pointer' : 'default',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <MapPin size={14} />
              <span>
                {firstMatch
                  ? t('searchFoundPosition', {
                      name: firstMatch.nickname,
                      rank: firstMatch.rank,
                      total: rows.length,
                      score: formatNumber(firstMatch.totalValue, lang),
                    })
                  : t('searchNotFound', { q: searchQuery.trim() })}
              </span>
            </div>
          )}
        </div>

        {/* Horizontal Scrollable Pill Tabs */}
        <div
          className="no-scrollbar"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            overflowX: 'auto',
            paddingTop: 14,
            paddingBottom: 14,
          }}
        >
          <Link
            to="/leaderboard/overall"
            style={{
              flexShrink: 0,
              padding: '8px 16px',
              borderRadius: 999,
              fontSize: 13.5,
              fontWeight: 700,
              backgroundColor: activeFilter === 'overall' ? '#0e3a2f' : '#ffffff',
              color: activeFilter === 'overall' ? '#ffffff' : '#0c201b',
              border: '1px solid #e6ece6',
              boxShadow: '0 4px 10px -8px rgba(11, 46, 37, 0.35)',
            }}
          >
            {t('overallTab')}
          </Link>

          {GAMES.map((g) => {
            const isActive = activeFilter === g.slug;
            return (
              <Link
                key={g.id}
                to={`/leaderboard/${g.id}`}
                style={{
                  flexShrink: 0,
                  padding: '8px 16px',
                  borderRadius: 999,
                  fontSize: 13.5,
                  fontWeight: 700,
                  backgroundColor: isActive ? '#0e3a2f' : '#ffffff',
                  color: isActive ? '#ffffff' : '#0c201b',
                  border: '1px solid #e6ece6',
                  boxShadow: '0 4px 10px -8px rgba(11, 46, 37, 0.35)',
                }}
              >
                {pick(g.name, lang)}
              </Link>
            );
          })}
        </div>

        {/* Real-Time Ranked Leaderboard Card (Zero fake users, Zero public EMP IDs!) */}
        <section
          style={{
            backgroundColor: '#ffffff',
            borderRadius: 24,
            border: '1px solid #e6ece6',
            boxShadow: '0 8px 18px -14px #0b2e2580',
            overflow: 'hidden',
          }}
        >
          {rows.length === 0 ? (
            <div style={{ padding: '28px 18px', textAlign: 'center', color: '#5e7068', fontSize: 14, fontWeight: 600 }}>
              {t('emptyLeaderboard')}
            </div>
          ) : (
            rows.map((row, idx) => {
              const initial = row.nickname.charAt(0).toUpperCase();
              const bgColor = getAvatarColor(row.nickname);
              const isMatched = Boolean(trimmedQuery && row.nickname.toLowerCase().includes(trimmedQuery));

              return (
                <div
                  key={row.pid || `${row.nickname}-${row.rank}`}
                  ref={(el) => {
                    rowRefs.current[`row-${row.rank}`] = el;
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                    padding: '13px 18px',
                    borderBottom: idx < rows.length - 1 ? '1px solid #eef2ee' : 'none',
                    backgroundColor: isMatched
                      ? '#fff8db'
                      : row.isMe
                        ? '#f2fbf6'
                        : 'transparent',
                    boxShadow: isMatched ? 'inset 4px 0 0 #eab308' : undefined,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                    <span
                      className="tabular-nums"
                      style={{
                        width: 24,
                        textAlign: 'center',
                        fontSize: 14,
                        fontWeight: 800,
                        color: row.rank <= 3 ? '#0e3a2f' : '#5e7068',
                        flexShrink: 0,
                      }}
                    >
                      #{row.rank}
                    </span>

                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: '999px',
                        backgroundColor: bgColor,
                        border: getMedalRing(row.rank),
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 15,
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      {initial}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span
                        style={{
                          fontSize: 15,
                          fontWeight: 700,
                          color: '#0c201b',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {row.nickname}
                      </span>
                      {row.isMe && (
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 800,
                            padding: '2px 8px',
                            borderRadius: 999,
                            backgroundColor: '#78faae',
                            color: '#06231b',
                          }}
                        >
                          {t('youBadge')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className="tabular-nums"
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: '#0c201b',
                      flexShrink: 0,
                    }}
                  >
                    {formatNumber(row.totalValue, lang)}
                  </div>
                </div>
              );
            })
          )}
        </section>

        <CreatedByFooter label={t('createdBy')} />
      </main>

      <BottomNav />
    </div>
  );
};
