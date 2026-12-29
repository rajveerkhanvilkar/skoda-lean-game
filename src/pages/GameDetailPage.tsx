import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { getGameBySlug } from '../data/games';
import { useApp } from '../context/AppContext';
import { formatNumber, pick } from '../i18n/translations';
import { DiagonalSkodaFooter, GameCardIcon, HeaderBrainGearWatermark } from '../components/BrandSvg';
import { JoinBannerCard } from '../components/JoinBannerCard';

export const GameDetailPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { player, lang, t, getLeaderboard, getMyRankForGame } = useApp();

  const [bestOpen, setBestOpen] = useState(false);
  const [methodOpen, setMethodOpen] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoSec, setVideoSec] = useState(0);

  const game = getGameBySlug(slug);

  const totalMethodSec = game
    ? (() => {
        const [m, s] = game.methodDuration.split(':').map(Number);
        return (m || 2) * 60 + (s || 0);
      })()
    : 135;

  useEffect(() => {
    if (!videoPlaying || !methodOpen) return;
    const id = window.setInterval(() => {
      setVideoSec((prev) => {
        if (prev + 1 >= totalMethodSec) {
          setVideoPlaying(false);
          return totalMethodSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [videoPlaying, methodOpen, totalMethodSec]);

  if (!player.nickname) {
    return <Navigate to="/onboarding" replace />;
  }

  if (!game) {
    return <Navigate to="/" replace />;
  }

  const stats = player.games[game.slug];
  const hasPlayed = stats && stats.playsCount > 0;
  const rank = getMyRankForGame(game.slug);
  const top3 = getLeaderboard(game.slug).slice(0, 3);

  const title = pick(game.name, lang);
  const subtitle = pick(game.subtitle, lang);
  const about = pick(game.about, lang);
  const methodTitle = pick(game.methodTitle, lang);
  const methodPoints = pick(game.methodSummary, lang);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const medalBadgeBg = (r: number) => {
    if (r === 1) return '#f5c24b';
    if (r === 2) return '#c7d0d6';
    return '#e8a06b';
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        backgroundColor: '#eaf1ec',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        {/* Dark Hero Header with Inverted Game Icon */}
        <header className="bg-hero" style={{ paddingTop: 18, paddingBottom: 20 }}>
          <HeaderBrainGearWatermark />
          <div
            className="arena-container"
            style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: 14 }}
          >
            <button
              type="button"
              aria-label={t('back')}
              onClick={() => navigate('/')}
              style={{
                width: 36,
                height: 36,
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.14)',
                border: 'none',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ChevronLeft size={18} />
            </button>

            <div style={{ width: 68, height: 51, flexShrink: 0, overflow: 'hidden' }}>
              <GameCardIcon slug={game.slug} inverted className="w-full h-full" />
            </div>

            <div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
                {title}
              </h1>
              <div style={{ fontSize: 13.5, color: '#9fc4b2', fontWeight: 500 }}>{subtitle}</div>
            </div>
          </div>
        </header>

        {/* Body Content */}
        <main className="arena-container" style={{ marginTop: 18, paddingBottom: 26, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <JoinBannerCard />

          {/* ABOUT THE GAME Card */}
          <section
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e6ece6',
              borderRadius: 20,
              padding: '18px 20px',
              boxShadow: '0 8px 18px -14px #0b2e2580',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.15em',
                color: '#7c8b83',
                textTransform: 'uppercase',
              }}
            >
              {t('aboutGameSection')}
            </h2>
            <p style={{ margin: '10px 0 16px', fontSize: 15, lineHeight: 1.5, color: '#0c201b' }}>
              {about}
            </p>
            <Link
              to={`/game/${game.slug}/onepager`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '9px 18px',
                borderRadius: 999,
                border: '1.5px solid #0e3a2f',
                color: '#0e3a2f',
                fontSize: 13.5,
                fontWeight: 700,
              }}
            >
              {t('moreAboutGame')}
            </Link>
          </section>

          {/* 3-Column Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e6ece6',
                borderRadius: 18,
                padding: '16px 10px',
                textAlign: 'center',
                boxShadow: '0 8px 18px -14px #0b2e2580',
              }}
            >
              <div className="tabular-nums" style={{ fontSize: 22, fontWeight: 800, color: '#0c201b' }}>
                {hasPlayed ? formatNumber(stats.bestScore ?? 0, lang) : '—'}
              </div>
              <div style={{ fontSize: 12.5, color: '#5e7068', marginTop: 4 }}>{t('bestScore')}</div>
            </div>

            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e6ece6',
                borderRadius: 18,
                padding: '16px 10px',
                textAlign: 'center',
                boxShadow: '0 8px 18px -14px #0b2e2580',
              }}
            >
              <div className="tabular-nums" style={{ fontSize: 22, fontWeight: 800, color: '#0c201b' }}>
                {stats.playsCount}
              </div>
              <div style={{ fontSize: 12.5, color: '#5e7068', marginTop: 4 }}>{t('playedLabel')}</div>
            </div>

            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e6ece6',
                borderRadius: 18,
                padding: '16px 10px',
                textAlign: 'center',
                boxShadow: '0 8px 18px -14px #0b2e2580',
              }}
            >
              <div className="tabular-nums" style={{ fontSize: 22, fontWeight: 800, color: '#0c201b' }}>
                {rank ? `#${rank}` : '—'}
              </div>
              <div style={{ fontSize: 12.5, color: '#5e7068', marginTop: 4 }}>{t('positionLabel')}</div>
            </div>
          </div>

          {/* Primary Play CTA */}
          <button
            type="button"
            onClick={() => navigate(`/play/${game.slug}`)}
            style={{
              marginTop: 4,
              width: '100%',
              height: 56,
              borderRadius: 18,
              border: 'none',
              backgroundColor: '#0e3a2f',
              color: '#ffffff',
              fontSize: 16,
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              boxShadow: '0 10px 24px -12px rgba(14, 58, 47, 0.7)',
            }}
          >
            <Play size={16} />
            <span>{t('letsGo')}</span>
          </button>

          {/* Accordion 1: Best in the game */}
          <div
            style={{
              marginTop: 6,
              backgroundColor: '#ffffff',
              border: '1px solid #e6ece6',
              borderRadius: 20,
              overflow: 'hidden',
              boxShadow: '0 8px 18px -14px #0b2e2580',
            }}
          >
            <button
              type="button"
              aria-expanded={bestOpen}
              onClick={() => setBestOpen((v) => !v)}
              style={{
                width: '100%',
                padding: '16px 20px',
                background: 'transparent',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 15.5,
                fontWeight: 800,
                color: '#0c201b',
              }}
            >
              <span>{t('bestInGame')}</span>
              {bestOpen ? <ChevronDown size={18} color="#7c8b83" /> : <ChevronRight size={18} color="#7c8b83" />}
            </button>

            {bestOpen && (
              <div style={{ padding: '0 20px 18px', borderTop: '1px solid #eef2ee' }}>
                {top3.length === 0 ? (
                  <p style={{ margin: '12px 0 0', fontSize: 13.5, color: '#5e7068', fontWeight: 600 }}>
                    {t('emptyLeaderboard')}
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 12 }}>
                    {top3.map((entry) => (
                      <div
                        key={entry.pid || entry.rank}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 8,
                              backgroundColor: medalBadgeBg(entry.rank),
                              color: '#3a2d12',
                              fontSize: 13,
                              fontWeight: 800,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {entry.rank}
                          </span>
                          <span style={{ fontSize: 14.5, fontWeight: 700, color: '#0c201b' }}>
                            {entry.nickname}
                          </span>
                        </div>
                        <span className="tabular-nums" style={{ fontSize: 14.5, fontWeight: 800, color: '#0c201b' }}>
                          {formatNumber(entry.totalValue, lang)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <Link
                  to={`/leaderboard/${game.id}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    marginTop: 14,
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: '#1e7a45',
                  }}
                >
                  <span>{t('fullLeaderboard')}</span>
                  <ChevronRight size={15} />
                </Link>
              </div>
            )}
          </div>

          {/* Accordion 2: More about the method */}
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e6ece6',
              borderRadius: 20,
              overflow: 'hidden',
              boxShadow: '0 8px 18px -14px #0b2e2580',
            }}
          >
            <button
              type="button"
              aria-expanded={methodOpen}
              onClick={() => setMethodOpen((v) => !v)}
              style={{
                width: '100%',
                padding: '16px 20px',
                background: 'transparent',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 15.5,
                fontWeight: 800,
                color: '#0c201b',
              }}
            >
              <span>{t('moreAboutMethod')}</span>
              {methodOpen ? <ChevronDown size={18} color="#7c8b83" /> : <ChevronRight size={18} color="#7c8b83" />}
            </button>

            {methodOpen && (
              <div style={{ padding: '12px 20px 20px', borderTop: '1px solid #eef2ee' }}>
                {/* Interactive Lean Method Briefing Video Player */}
                <div
                  style={{
                    position: 'relative',
                    borderRadius: 16,
                    overflow: 'hidden',
                    background: 'linear-gradient(155deg, #0e3a2f 0%, #06231b 100%)',
                    color: '#ffffff',
                    aspectRatio: '16 / 9',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: 16,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        letterSpacing: '0.12em',
                        color: '#78faae',
                        textTransform: 'uppercase',
                      }}
                    >
                      ŠKODA Production System 2.0
                    </span>
                    <span className="tabular-nums" style={{ fontSize: 12, color: '#9fc4b2', fontWeight: 700 }}>
                      {formatTimer(videoSec)} / {game.methodDuration}
                    </span>
                  </div>

                  <div style={{ textAlign: 'center', padding: '0 8px' }}>
                    <div style={{ fontSize: 17, fontWeight: 800, color: '#ffffff', marginBottom: 6 }}>
                      {methodTitle}
                    </div>
                    <p style={{ margin: 0, fontSize: 13, color: '#d8f6e4', lineHeight: 1.4 }}>
                      {videoSec < totalMethodSec / 2 ? methodPoints[0] : methodPoints[1] || methodPoints[0]}
                    </p>
                  </div>

                  {/* Player Controls Bar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button
                      type="button"
                      aria-label={videoPlaying ? 'pause' : 'play'}
                      onClick={() => setVideoPlaying((p) => !p)}
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '999px',
                        border: 'none',
                        backgroundColor: '#78faae',
                        color: '#06231b',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {videoPlaying ? <Pause size={15} /> : <Play size={15} />}
                    </button>

                    <input
                      type="range"
                      min={0}
                      max={totalMethodSec}
                      value={videoSec}
                      aria-label="video time scrubber"
                      onChange={(e) => setVideoSec(Number(e.target.value))}
                      style={{ flex: 1, accentColor: '#78faae' }}
                    />

                    <button
                      type="button"
                      aria-label={videoMuted ? 'unmute' : 'mute'}
                      onClick={() => setVideoMuted((m) => !m)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#ffffff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {videoMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      <DiagonalSkodaFooter />
    </div>
  );
};
