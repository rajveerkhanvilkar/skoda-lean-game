import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pick } from '../i18n/translations';
import { speakRobot, stopRobotSpeech, subscribeRobotSpeech } from '../utils/robotVoice';
import { getGameBySlug } from '../data/games';
import { BrainGearSymbol, GameCardIcon, MascotSvg, PixarRobotAvatar } from '../components/BrandSvg';

export const OnepagerPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { player, lang, t } = useApp();
  const [talking, setTalking] = useState(false);
  const muteTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const unsub = subscribeRobotSpeech((speaking) => setTalking(speaking));
    return () => {
      unsub();
      if (muteTimerRef.current !== undefined) window.clearTimeout(muteTimerRef.current);
    };
  }, []);

  const game = getGameBySlug(slug);
  const title = game ? pick(game.name, lang) : t('onepagerTitle');
  const posterTitle = game ? pick(game.name, lang).toUpperCase() : 'LEAN GAME';

  const lead = game ? pick(game.onepagerLead, lang) : t('onepagerMainLead');
  const paragraphs = game ? pick(game.onepagerBody, lang) : [t('onepagerMainP1'), t('onepagerMainP2')];
  const bubble = game ? pick(game.onepagerTip, lang) : t('onepagerMainBubble');

  const handleSpeak = () => {
    if (muteTimerRef.current !== undefined) window.clearTimeout(muteTimerRef.current);
    setTalking(true);
    if (player.soundEnabled) {
      speakRobot(bubble, lang, true, true);
    } else {
      muteTimerRef.current = window.setTimeout(
        () => setTalking(false),
        Math.min(5000, Math.max(2200, bubble.length * 48)),
      );
    }
  };

  return (
    <div style={{ minHeight: '100dvh', backgroundColor: '#eaf1ec', display: 'flex', flexDirection: 'column' }}>
      {/* Top Dark Header */}
      <header className="bg-hero" style={{ paddingTop: 14, paddingBottom: 14, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <div className="arena-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <button
            type="button"
            aria-label={t('back')}
            onClick={() => navigate(game ? `/game/${game.slug}` : '/')}
            style={{
              position: 'absolute',
              left: 20,
              width: 34,
              height: 34,
              borderRadius: '999px',
              background: 'rgba(255, 255, 255, 0.14)',
              border: 'none',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronLeft size={18} />
          </button>

          <div style={{ textAlign: 'left', marginLeft: 44, marginRight: 'auto' }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
              {title}
            </div>
            <div style={{ fontSize: 12, color: '#9fc4b2', fontWeight: 500 }}>
              {t('onepagerSubtitle')}
            </div>
          </div>
        </div>
      </header>

      {/* Vertical Mint Onepager Poster matching Adobe InDesign HTML5 layout */}
      <main
        className="arena-container"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 18,
          paddingTop: 22,
          paddingBottom: 32,
        }}
      >
        <article
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: 440,
            borderRadius: 16,
            backgroundColor: '#78faae',
            color: '#0c201b',
            padding: '28px 26px 26px',
            boxShadow: '0 16px 40px -18px rgba(14, 58, 47, 0.4)',
            overflow: 'hidden',
          }}
        >
          {/* Subtle Giant Watermark Hand/Mascot Silhouette Behind Copy */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              right: -30,
              top: 60,
              width: 280,
              height: 280,
              opacity: 0.09,
              pointerEvents: 'none',
            }}
          >
            <MascotSvg pose="peace" className="w-full h-full" />
          </div>

          {/* Poster Header: Dark Green Rounded-bl-none Badge + Uppercase Title */}
          <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
            <div
              className="rounded-skoda-sm"
              style={{
                width: 72,
                height: 54,
                backgroundColor: '#0e3a2f',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              {game ? (
                <GameCardIcon slug={game.slug} className="w-full h-full" />
              ) : (
                <BrainGearSymbol color="#ffffff" className="w-9 h-9" />
              )}
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: '0.02em',
                color: '#0e3a2f',
              }}
            >
              {posterTitle}
            </h1>
          </div>

          {/* Lead Paragraph (italic) */}
          <p
            style={{
              position: 'relative',
              zIndex: 2,
              margin: '0 0 16px',
              fontSize: 15,
              lineHeight: 1.5,
              fontStyle: 'italic',
              fontWeight: 500,
              color: '#0c201b',
            }}
          >
            {lead}
          </p>

          {/* Body Paragraphs */}
          <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {paragraphs.map((p, idx) => (
              <p
                key={idx}
                style={{
                  margin: 0,
                  fontSize: 14.5,
                  lineHeight: 1.52,
                  fontWeight: 500,
                  color: '#0c201b',
                }}
              >
                {p}
              </p>
            ))}
          </div>

          {/* Bottom Mascot + Orange Speech Bubble */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              marginTop: 26,
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <button
              type="button"
              onClick={handleSpeak}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                flexShrink: 0,
              }}
            >
              <PixarRobotAvatar size={156} talking={talking} ringColor="#f6b143" message={bubble} />
            </button>

            <button
              type="button"
              onClick={handleSpeak}
              style={{
                position: 'relative',
                backgroundColor: '#f6b143',
                color: '#0c201b',
                borderRadius: 16,
                padding: '12px 16px',
                fontSize: 14,
                fontStyle: 'italic',
                fontWeight: 600,
                lineHeight: 1.35,
                marginTop: 6,
                maxWidth: 185,
                border: 'none',
                textAlign: 'left',
              }}
            >
              {bubble}
              <span
                style={{
                  position: 'absolute',
                  left: -6,
                  top: 22,
                  width: 12,
                  height: 12,
                  background: '#f6b143',
                  transform: 'rotate(45deg)',
                }}
              />
            </button>
          </div>
        </article>

        {game && (
          <section
            style={{
              width: '100%',
              maxWidth: 440,
              backgroundColor: '#ffffff',
              border: '1px solid #d5e5dc',
              borderRadius: 16,
              padding: '16px 18px 18px',
              boxShadow: '0 12px 28px -16px rgba(14, 58, 47, 0.35)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.12em', color: '#1e7a45', textTransform: 'uppercase' }}>
                  {pick({ en: 'Method Briefing Video', hi: 'मेथड वीडियो गाइड', mr: 'मेथड व्हिडिओ मार्गदर्शन' }, lang)}
                </div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#0c201b', marginTop: 2 }}>
                  {pick(game.methodTitle, lang)}
                </div>
              </div>
              <span className="tabular-nums" style={{ fontSize: 12, fontWeight: 700, color: '#5e7068' }}>
                {game.methodDuration}
              </span>
            </div>
            <video
              controls
              playsInline
              preload="metadata"
              src={`/videos/${game.slug}.mp4`}
              onPlay={() => stopRobotSpeech()}
              style={{
                width: '100%',
                aspectRatio: '16 / 9',
                borderRadius: 12,
                backgroundColor: '#06231b',
                display: 'block',
              }}
            />
          </section>
        )}
      </main>
    </div>
  );
};
