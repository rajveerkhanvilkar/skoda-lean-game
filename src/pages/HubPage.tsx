import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Check, ChevronRight, Volume2 } from 'lucide-react';
import { GAMES } from '../data/games';
import { useApp } from '../context/AppContext';
import { ROBOT_QUIPS, formatNumber, pick } from '../i18n/translations';
import { speakRobot, subscribeRobotSpeech } from '../utils/robotVoice';
import {
  CreatedByFooter,
  GameCardIcon,
  HeaderBrainGearWatermark,
  PixarRobotAvatar,
} from '../components/BrandSvg';
import { TopBar } from '../components/TopBar';
import { BottomNav } from '../components/BottomNav';

export const HubPage: React.FC = () => {
  const { player, lang, t, totalScore, playedGamesCount } = useApp();
  const [chatIdx, setChatIdx] = useState(-1);
  const [talking, setTalking] = useState(false);
  const muteTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const unsub = subscribeRobotSpeech((speaking) => setTalking(speaking));
    return () => {
      unsub();
      if (muteTimerRef.current !== undefined) window.clearTimeout(muteTimerRef.current);
    };
  }, []);

  if (!player.nickname) {
    return <Navigate to="/onboarding" replace />;
  }

  const hubChats = ROBOT_QUIPS[lang].hubChats;
  const bubbleText = chatIdx >= 0 ? hubChats[chatIdx % hubChats.length] : t('hubBubble');

  const handleRobotChat = () => {
    const next = chatIdx + 1;
    setChatIdx(next);
    const msg = hubChats[next % hubChats.length];
    if (muteTimerRef.current !== undefined) window.clearTimeout(muteTimerRef.current);
    setTalking(true);
    if (player.soundEnabled) {
      speakRobot(msg, lang, true, true);
    } else {
      muteTimerRef.current = window.setTimeout(
        () => setTalking(false),
        Math.min(5000, Math.max(2200, msg.length * 48)),
      );
    }
  };

  const getCompletedLabel = () => {
    if (playedGamesCount === 0) return t('completedNone');
    if (playedGamesCount === 1) return t('completedOne');
    if (playedGamesCount >= 2 && playedGamesCount <= 4) {
      return t('completedFew', { n: playedGamesCount });
    }
    return t('completedMany', { n: playedGamesCount });
  };

  // Ring geometry for X/7 circular progress
  const ringSize = 68;
  const strokeWidth = 6;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = playedGamesCount / GAMES.length;
  const strokeDashoffset = circumference * (1 - progressRatio);

  return (
    <div style={{ minHeight: '100dvh', backgroundColor: '#eaf1ec', paddingBottom: 96 }}>
      {/* Dark Emerald Hero Header */}
      <header className="bg-hero" style={{ paddingTop: 20, paddingBottom: 22 }}>
        <HeaderBrainGearWatermark />
        <div className="arena-container" style={{ position: 'relative', zIndex: 2 }}>
          <TopBar showInfo />

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 12,
              marginTop: 18,
            }}
          >
            <div style={{ paddingBottom: 6 }}>
              <p style={{ margin: 0, fontSize: 15, color: '#9fc4b2', fontWeight: 500 }}>
                {t('welcomeToArena')}
              </p>
              <p style={{ margin: '2px 0 0', fontSize: 24, fontWeight: 800, color: '#ffffff' }}>
                {player.nickname}
              </p>
            </div>

            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', maxWidth: '62%' }}>
              <button
                type="button"
                onClick={handleRobotChat}
                title={ROBOT_QUIPS[lang].tapToTalk}
                style={{
                  marginBottom: -10,
                  marginRight: 6,
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                }}
                className="mascot-glow"
              >
                <PixarRobotAvatar size={96} talking={talking} message={bubbleText} />
              </button>
              <button
                type="button"
                onClick={handleRobotChat}
                style={{
                  position: 'relative',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: '#ffffff',
                  color: '#0c201b',
                  padding: '8px 14px',
                  borderRadius: 18,
                  fontSize: 12.5,
                  fontWeight: 700,
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.28)',
                  border: '1.5px solid #78faae',
                  textAlign: 'left',
                  lineHeight: 1.3,
                }}
              >
                <span>{bubbleText}</span>
                <Volume2 size={13} color="#1e7a45" style={{ flexShrink: 0 }} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="arena-container" style={{ marginTop: 22 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#0c201b' }}>
            {t('chooseChallenge')}
          </h2>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: '#5e7068' }}>
            {playedGamesCount}/7 {t('playedCountSuffix')}
          </span>
        </div>

        {/* 7 Challenge Cards */}
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {GAMES.map((game) => {
            const stats = player.games[game.slug];
            const isPlayed = stats && stats.playsCount > 0;
            const title = pick(game.name, lang);
            const subtitle = pick(game.subtitle, lang);

            return (
              <li key={game.slug}>
                <Link
                  to={`/game/${game.slug}`}
                  className="rounded-skoda"
                  style={{
                    display: 'flex',
                    alignItems: 'stretch',
                    overflow: 'hidden',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e6ece6',
                    boxShadow: '0 8px 18px -14px #0b2e2580',
                    minHeight: 88,
                    transition: 'transform 0.14s ease, box-shadow 0.14s ease',
                  }}
                >
                  {/* Left Dark Green Signature Icon Square */}
                  <div
                    style={{
                      width: 118,
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <GameCardIcon slug={game.slug} className="w-full h-full" />
                  </div>

                  {/* Center Title & Subtitle */}
                  <div
                    style={{
                      flex: 1,
                      padding: '14px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: '#0c201b',
                        lineHeight: 1.25,
                      }}
                    >
                      {title}
                    </div>
                    <div
                      style={{
                        marginTop: 2,
                        fontSize: 13.5,
                        fontWeight: 500,
                        color: '#5e7068',
                        lineHeight: 1.35,
                      }}
                    >
                      {subtitle}
                    </div>
                  </div>

                  {/* Right Badge + Chevron */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      paddingRight: 16,
                    }}
                  >
                    {isPlayed ? (
                      <span
                        className="tabular-nums"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          padding: '6px 12px',
                          borderRadius: 999,
                          backgroundColor: '#e7f7ee',
                          color: '#1e7a45',
                          fontSize: 12.5,
                          fontWeight: 800,
                        }}
                      >
                        <Check size={13} strokeWidth={3} />
                        <span>{formatNumber(stats.bestScore ?? 0, lang)}</span>
                      </span>
                    ) : (
                      <span
                        style={{
                          padding: '7px 12px',
                          borderRadius: 999,
                          backgroundColor: '#78faae',
                          color: '#0b2e25',
                          fontSize: 12,
                          fontWeight: 800,
                        }}
                      >
                        {t('newBadge')}
                      </span>
                    )}
                    <ChevronRight size={17} color="#7c8b83" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Summary Score Card */}
        <section
          style={{
            marginTop: 22,
            backgroundColor: '#ffffff',
            border: '1px solid #e6ece6',
            borderRadius: 24,
            padding: 18,
            boxShadow: '0 8px 18px -14px #0b2e2580',
            display: 'flex',
            alignItems: 'center',
            gap: 18,
          }}
        >
          {/* Progress Ring */}
          <div style={{ position: 'relative', width: ringSize, height: ringSize, flexShrink: 0 }}>
            <svg width={ringSize} height={ringSize} style={{ transform: 'rotate(-90deg)' }}>
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke="#edf2ee"
                strokeWidth={strokeWidth}
              />
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke="#27c06d"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.35s ease' }}
              />
            </svg>
            <div
              className="tabular-nums"
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 800,
                color: '#0c201b',
              }}
            >
              {playedGamesCount}/7
            </div>
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#0c201b' }}>{t('yourScore')}</div>
            <div style={{ fontSize: 13.5, color: '#5e7068', marginTop: 2 }}>
              {getCompletedLabel()}
            </div>
            <div
              style={{
                marginTop: 12,
                backgroundColor: '#f2f6f2',
                borderRadius: 14,
                padding: '10px 14px',
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: '#7c8b83',
                  textTransform: 'uppercase',
                }}
              >
                {t('pointsLabel')}
              </div>
              <div
                className="tabular-nums"
                style={{ fontSize: 18, fontWeight: 800, color: '#0c201b', marginTop: 2 }}
              >
                {formatNumber(totalScore, lang)}
              </div>
            </div>
          </div>
        </section>

        <CreatedByFooter label={t('createdBy')} />
      </main>

      <BottomNav />
    </div>
  );
};
