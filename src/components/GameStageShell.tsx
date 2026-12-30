import React, { useEffect, useState } from 'react';
import { MessageSquare, Volume2, VolumeX, Play, ChevronLeft, SkipForward, HelpCircle, X, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PixarRobotAvatar, SideRobotArm } from './BrandSvg';
import { ROBOT_QUIPS, formatNumber } from '../i18n/translations';
import { speakRobot, stopRobotSpeech, subscribeRobotSpeech } from '../utils/robotVoice';
import { GameResult } from '../types';

export type GamePhase = 'splash' | 'tutorial' | 'playing' | 'ended';

export interface StartGuideHint {
  active: boolean;
  stepText: string;
  what: string;
  where: string;
  onDismiss?: () => void;
}

interface GameStageShellProps {
  phase: GamePhase;
  hudCenter?: React.ReactNode;
  voiceover?: string | null;
  guide?: StartGuideHint | null;
  onReplayGuide?: () => void;
  onBack: () => void;
  onStartPlay: () => void;
  onStartTutorial: () => void;
  onSkipTutorial?: () => void;
  onPlayAgain: () => void;
  result?: GameResult | null;
  children: React.ReactNode;
}

export const GameStageShell: React.FC<GameStageShellProps> = ({
  phase,
  hudCenter,
  voiceover,
  guide,
  onReplayGuide,
  onBack,
  onStartPlay,
  onStartTutorial,
  onSkipTutorial,
  onPlayAgain,
  result,
  children,
}) => {
  const { player, lang, t, toggleComments, toggleSound } = useApp();
  const [showBubble, setShowBubble] = useState(true);
  const [isTalking, setIsTalking] = useState(false);

  const speechActive = Boolean(player.commentsEnabled && player.soundEnabled);
  const robotMeta = ROBOT_QUIPS[lang];
  const guideCardShown = Boolean(
    player.commentsEnabled && guide?.active && (phase === 'playing' || phase === 'tutorial'),
  );

  // Auto-animate talking & speak aloud when voiceover or active guide changes
  const activeSpeech =
    guide?.active && (phase === 'playing' || phase === 'tutorial')
      ? `${guide.what} ${guide.where}`
      : voiceover || '';

  useEffect(() => {
    if (!activeSpeech || !player.commentsEnabled) {
      setShowBubble(false);
      setIsTalking(false);
      return;
    }

    setShowBubble(true);
    setIsTalking(true);

    let unsubSpeech: (() => void) | undefined;
    let fallbackTalkTimer: number | undefined;

    if (speechActive && (phase === 'playing' || phase === 'tutorial' || phase === 'ended')) {
      unsubSpeech = subscribeRobotSpeech((speaking) => {
        setIsTalking(speaking);
      });
      speakRobot(activeSpeech, lang, true);
    } else {
      fallbackTalkTimer = window.setTimeout(
        () => setIsTalking(false),
        Math.min(4800, Math.max(2200, activeSpeech.length * 48)),
      );
    }

    let hideTimer: number | undefined;
    if (phase === 'playing' && !guide?.active) {
      hideTimer = window.setTimeout(() => setShowBubble(false), Math.min(6200, Math.max(3600, activeSpeech.length * 55)));
    }
    return () => {
      if (unsubSpeech) unsubSpeech();
      if (fallbackTalkTimer !== undefined) window.clearTimeout(fallbackTalkTimer);
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
    };
  }, [activeSpeech, guide?.active, lang, phase, player.commentsEnabled, speechActive]);

  useEffect(() => {
    return () => {
      stopRobotSpeech();
    };
  }, []);

  const handleRobotTap = () => {
    const say = activeSpeech || voiceover || robotMeta.tapToTalk;
    setShowBubble(true);
    setIsTalking(true);
    if (player.soundEnabled) {
      speakRobot(say, lang, true, true);
    } else {
      window.setTimeout(() => setIsTalking(false), 2600);
    }
    if (onReplayGuide && !guide?.active && (phase === 'playing' || phase === 'tutorial')) {
      onReplayGuide();
    }
  };

  return (
    <div className="game-stage">
      {/* Floating Back pill top-left */}
      <button
        type="button"
        className="hud-back-btn"
        onClick={() => {
          stopRobotSpeech();
          onBack();
        }}
      >
        <span>←</span>
        <span>{t('back')}</span>
      </button>

      {/* Desktop Left Flanking Robot Arm */}
      <div className="game-stage-side" style={{ justifyContent: 'flex-end' }}>
        <SideRobotArm side="left" />
      </div>

      {/* Main Game Viewport Column */}
      <div className="game-stage-host">
        {/* Top HUD Bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            padding: '14px 12px 8px 86px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            zIndex: 25,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              pointerEvents: 'auto',
            }}
          >
            {phase === 'tutorial' && onSkipTutorial ? (
              <button
                type="button"
                onClick={onSkipTutorial}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 14px',
                  borderRadius: 999,
                  border: '2px solid #9cf7c0',
                  background: 'rgba(6, 35, 27, 0.85)',
                  color: '#ffffff',
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                <span>{t('skipTutorial')}</span>
                <SkipForward size={14} />
              </button>
            ) : (
              hudCenter
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              pointerEvents: 'auto',
            }}
          >
            {onReplayGuide && (phase === 'playing' || phase === 'tutorial') && (
              <button
                type="button"
                className="hud-icon-btn"
                title={robotMeta.showGuide}
                aria-label={robotMeta.showGuide}
                onClick={handleRobotTap}
              >
                <HelpCircle size={18} />
              </button>
            )}
            <button
              type="button"
              className={`hud-icon-btn ${player.commentsEnabled ? '' : 'off'}`}
              aria-label={t('transformersComments')}
              aria-pressed={player.commentsEnabled}
              title={t('transformersComments')}
              onClick={() => {
                if (player.commentsEnabled) stopRobotSpeech();
                toggleComments();
              }}
            >
              <MessageSquare size={18} />
            </button>
            <button
              type="button"
              className={`hud-icon-btn ${player.soundEnabled ? '' : 'off'}`}
              aria-label={t('sound')}
              aria-pressed={player.soundEnabled}
              title={t('sound')}
              onClick={() => {
                if (player.soundEnabled) stopRobotSpeech();
                toggleSound();
              }}
            >
              {player.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
          </div>
        </div>

        {/* Starting "Right Way" Guided Robot Coach Card IN FLOW (never overlaps game below) */}
        {guideCardShown && guide && (
          <div
            style={{
              width: '100%',
              padding: '52px 10px 4px',
              display: 'flex',
              justifyContent: 'center',
              flexShrink: 0,
              zIndex: 35,
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: 440,
                background: 'rgba(255, 255, 255, 0.96)',
                border: '2.5px solid #78faae',
                borderRadius: 18,
                padding: '7px 11px',
                boxShadow: '0 10px 24px rgba(0, 0, 0, 0.32)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                color: '#0c201b',
                animation: 'popIn 0.22s ease-out',
              }}
            >
              <button
                type="button"
                onClick={handleRobotTap}
                title={robotMeta.tapToTalk}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  flexShrink: 0,
                }}
              >
                <PixarRobotAvatar size={46} talking={isTalking} ringColor="#0e3a2f" message={activeSpeech} />
              </button>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 9.5,
                    fontWeight: 900,
                    letterSpacing: '0.08em',
                    color: '#1e7a45',
                    textTransform: 'uppercase',
                    marginBottom: 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <span>{robotMeta.guidePrefix} · {guide.stepText}</span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 800, lineHeight: 1.25, color: '#0c201b' }}>
                  {guide.what}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    lineHeight: 1.25,
                    color: '#0e3a2f',
                    marginTop: 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <ArrowRight size={12} color="#1e7a45" strokeWidth={3} style={{ flexShrink: 0 }} />
                  <span>{guide.where}</span>
                </div>
              </div>

              {guide.onDismiss && (
                <button
                  type="button"
                  onClick={guide.onDismiss}
                  aria-label={robotMeta.gotIt}
                  title={robotMeta.gotIt}
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: '999px',
                    border: 'none',
                    backgroundColor: '#e7f7ee',
                    color: '#0e3a2f',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <X size={14} strokeWidth={3} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Auto-Dismiss Voice Bubble when guide isn't pinned */}
        {player.commentsEnabled && !guideCardShown && voiceover && showBubble && (phase === 'playing' || phase === 'tutorial' || phase === 'ended') && (
          <div
            style={{
              position: 'absolute',
              top: 56,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              padding: '0 12px',
              zIndex: 35,
              pointerEvents: 'none',
            }}
          >
            <button
              type="button"
              onClick={handleRobotTap}
              className="voice-bubble"
              style={{
                pointerEvents: 'auto',
                border: '2px solid #78faae',
                alignItems: 'center',
                cursor: 'pointer',
              }}
            >
              <PixarRobotAvatar size={32} talking={isTalking} ringColor="#78faae" message={voiceover} />
              <span>{voiceover}</span>
            </button>
          </div>
        )}

        {/* Underlying Game Board / Canvas */}
        <div
          className={guideCardShown ? 'guide-stage-open' : undefined}
          style={{
            position: 'relative',
            width: '100%',
            flex: 1,
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {children}
        </div>

        {/* Splash Overlay */}
        {phase === 'splash' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(6, 35, 27, 0.56)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 30,
              padding: 16,
            }}
          >
            <div className="game-splash-wrap">
              <div className="game-splash-circle">
                <PixarRobotAvatar size="100%" talking ringColor="transparent" mood="proud" message={voiceover || t('play')} />
              </div>
              <div className="game-splash-card">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <button type="button" className="btn-card-primary" onClick={onStartPlay}>
                    <Play size={15} />
                    <span>{t('play')}</span>
                  </button>
                  <button type="button" className="btn-card-outline" onClick={onStartTutorial}>
                    <Play size={15} />
                    <span>{t('tutorial')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* End / Outro Screen */}
        {phase === 'ended' && result && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(6, 35, 27, 0.72)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 32,
              padding: 16,
            }}
          >
            <div className="game-splash-wrap">
              <div className="game-splash-circle">
                <PixarRobotAvatar
                  size="100%"
                  talking={isTalking}
                  ringColor="transparent"
                  message={voiceover || `${t('shiftOver')} ${result.score}`}
                  mood={result.score >= 2500 ? 'celebrate' : result.score > 0 ? 'proud' : 'warn'}
                />
              </div>
              <div className="game-splash-card">
                <h1 style={{ margin: 0, fontSize: 27, fontWeight: 900, lineHeight: 1.15 }}>
                  {t('shiftOver')}
                </h1>
                <div
                  className="tabular-nums"
                  style={{ marginTop: 8, fontSize: 38, fontWeight: 900, lineHeight: 1 }}
                >
                  {formatNumber(result.score, lang)}
                </div>
                <div
                  style={{
                    marginTop: 2,
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    opacity: 0.78,
                  }}
                >
                  {t('scoreLabel')}
                </div>

                <div
                  style={{
                    marginTop: 14,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    fontSize: 13.5,
                    fontWeight: 600,
                    lineHeight: 1.35,
                  }}
                >
                  {result.metrics.map((line, idx) => (
                    <div key={idx}>{line}</div>
                  ))}
                </div>

                <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <button type="button" className="btn-card-primary" onClick={onPlayAgain}>
                    <Play size={15} />
                    <span>{t('playAgain')}</span>
                  </button>
                  <button type="button" className="btn-card-outline" onClick={onBack}>
                    <ChevronLeft size={16} />
                    <span>{t('backToMenu')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Right Flanking Robot Arm */}
      <div className="game-stage-side" style={{ justifyContent: 'flex-start' }}>
        <SideRobotArm side="right" />
      </div>
    </div>
  );
};
