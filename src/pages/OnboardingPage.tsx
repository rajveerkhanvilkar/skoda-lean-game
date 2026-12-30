import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronLeft, Lock, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROBOT_QUIPS } from '../i18n/translations';
import { speakRobot, subscribeRobotSpeech } from '../utils/robotVoice';
import { DiagonalSkodaFooter, PixarRobotAvatar } from '../components/BrandSvg';
import { TopBar } from '../components/TopBar';

export const OnboardingPage: React.FC = () => {
  const { player, lang, t, setIdentity, checkNicknameTaken } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const isEditMode = searchParams.get('edit') === '1' && Boolean(player.nickname);
  const [inputVal, setInputVal] = useState(isEditMode ? player.nickname || '' : '');
  const [empInput, setEmpInput] = useState(player.employeeNumber || '');
  const [emptyError, setEmptyError] = useState(false);
  const [empError, setEmpError] = useState(false);
  const [duplicateConfirmed, setDuplicateConfirmed] = useState(false);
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

  const chats = ROBOT_QUIPS[lang].onboardingChats;
  const activeBubble = isEditMode
    ? t('editBubble')
    : chatIdx >= 0
      ? chats[chatIdx % chats.length]
      : t('onboardingBubble');

  const handleRobotChat = () => {
    const next = chatIdx + 1;
    setChatIdx(next);
    const msg = isEditMode ? t('editBubble') : chats[next % chats.length];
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputVal.trim();
    const trimmedEmp = empInput.trim();
    if (!trimmed) {
      setEmptyError(true);
      setDuplicateConfirmed(false);
      return;
    }
    if (trimmedEmp && !/^[A-Za-z0-9_-]{2,20}$/.test(trimmedEmp)) {
      setEmpError(true);
      return;
    }
    setEmptyError(false);
    setEmpError(false);

    if (!duplicateConfirmed && checkNicknameTaken(trimmed)) {
      setDuplicateConfirmed(true);
      return;
    }

    await setIdentity(trimmed, trimmedEmp || null);
    navigate(isEditMode ? '/profile' : '/', { replace: true });
  };

  return (
    <div
      className="bg-dot-canvas"
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        color: '#ffffff',
      }}
    >
      <div className="arena-container" style={{ paddingTop: 22, paddingBottom: 24, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <TopBar
          showInfo={false}
          leftAction={
            isEditMode ? (
              <button
                type="button"
                onClick={() => navigate('/profile')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: 'transparent',
                  border: 'none',
                  color: '#9fc4b2',
                  fontSize: 15,
                  fontWeight: 700,
                  padding: '4px 0',
                }}
              >
                <ChevronLeft size={18} />
                <span>{t('back')}</span>
              </button>
            ) : undefined
          }
        />

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: 18,
            paddingBottom: 20,
          }}
        >
          {/* Interactive Speech Bubble + Talking Mascot */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 14 }}>
            <button
              type="button"
              onClick={handleRobotChat}
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 16px',
                borderRadius: 999,
                background: '#ffffff',
                color: '#0c201b',
                fontSize: 13.5,
                fontWeight: 700,
                boxShadow: '0 10px 26px rgba(0, 0, 0, 0.35)',
                marginBottom: -4,
                zIndex: 2,
                border: '2px solid #78faae',
                maxWidth: 340,
                textAlign: 'center',
              }}
            >
              <span>{activeBubble}</span>
              <Volume2 size={14} color="#1e7a45" style={{ flexShrink: 0 }} />
              <span
                style={{
                  position: 'absolute',
                  bottom: -6,
                  left: '50%',
                  transform: 'translateX(-50%) rotate(45deg)',
                  width: 12,
                  height: 12,
                  background: '#ffffff',
                }}
              />
            </button>

            <button
              type="button"
              onClick={handleRobotChat}
              title={ROBOT_QUIPS[lang].tapToTalk}
              aria-label={ROBOT_QUIPS[lang].tapToTalk}
              className="mascot-glow"
              style={{
                background: 'transparent',
                border: 'none',
                padding: 4,
                marginTop: 4,
              }}
            >
              <PixarRobotAvatar size={156} talking={talking} message={activeBubble} />
            </button>
          </div>

          {/* Headings & Form */}
          <div style={{ width: '100%', maxWidth: 460 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 30,
                lineHeight: 1.25,
                fontWeight: 800,
                color: '#ffffff',
              }}
            >
              {isEditMode ? t('editTitle') : t('onboardingTitle')}
            </h1>
            <p
              style={{
                margin: '10px 0 26px',
                fontSize: 15.5,
                lineHeight: 1.5,
                color: '#9fc4b2',
              }}
            >
              {isEditMode ? t('editSubtitle') : t('onboardingSubtitle')}
            </p>

            <form onSubmit={handleSubmit} noValidate>
              <label
                htmlFor="nickname-input"
                style={{
                  display: 'block',
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  color: '#78faae',
                  marginBottom: 10,
                }}
              >
                {t('yourNickname')}
              </label>

              <input
                id="nickname-input"
                type="text"
                value={inputVal}
                maxLength={28}
                autoFocus
                placeholder={t('nicknamePlaceholder')}
                onChange={(e) => {
                  setInputVal(e.target.value);
                  if (emptyError) setEmptyError(false);
                  if (duplicateConfirmed) setDuplicateConfirmed(false);
                }}
                style={{
                  width: '100%',
                  height: 58,
                  padding: '0 18px',
                  borderRadius: 18,
                  backgroundColor: '#0f3d2e',
                  border: `1.5px solid ${emptyError ? '#e2231a' : '#1c5a43'}`,
                  color: '#ffffff',
                  fontSize: 16,
                  fontWeight: 500,
                  outline: 'none',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#78faae';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = emptyError ? '#e2231a' : '#1c5a43';
                }}
              />

              {emptyError && (
                <p style={{ margin: '8px 0 0', fontSize: 14, fontWeight: 600, color: '#e2231a' }}>
                  {t('enterNicknameError')}
                </p>
              )}

              <div style={{ marginTop: 18 }}>
                <label
                  htmlFor="onboard-emp-input"
                  style={{
                    display: 'block',
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    color: '#78faae',
                    marginBottom: 8,
                  }}
                >
                  {t('yourEmpIdOptional')}
                </label>

                <input
                  id="onboard-emp-input"
                  type="text"
                  value={empInput}
                  maxLength={20}
                  placeholder={t('employeeIdPlaceholder')}
                  onChange={(e) => {
                    setEmpInput(e.target.value);
                    if (empError) setEmpError(false);
                  }}
                  style={{
                    width: '100%',
                    height: 54,
                    padding: '0 18px',
                    borderRadius: 18,
                    backgroundColor: '#0f3d2e',
                    border: `1.5px solid ${empError ? '#e2231a' : '#1c5a43'}`,
                    color: '#ffffff',
                    fontSize: 16,
                    fontWeight: 500,
                    outline: 'none',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#78faae';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = empError ? '#e2231a' : '#1c5a43';
                  }}
                />

                {empError && (
                  <p style={{ margin: '6px 0 0', fontSize: 13.5, fontWeight: 600, color: '#e2231a' }}>
                    {t('employeeIdInvalid')}
                  </p>
                )}

                <p
                  style={{
                    margin: '7px 0 0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12,
                    color: '#9fc4b2',
                  }}
                >
                  <Lock size={13} color="#78faae" style={{ flexShrink: 0 }} />
                  <span>{t('empIdPrivateHint')}</span>
                </p>
              </div>

              {duplicateConfirmed && (
                <div
                  role="status"
                  style={{
                    marginTop: 12,
                    padding: '12px 16px',
                    borderRadius: 14,
                    background: 'rgba(15, 61, 46, 0.78)',
                    border: '1px solid #1c5a43',
                    color: '#d8f6e4',
                    fontSize: 13.5,
                    lineHeight: 1.45,
                  }}
                >
                  {t('duplicateWarning')}
                </div>
              )}

              <button
                type="submit"
                style={{
                  marginTop: 18,
                  width: '100%',
                  height: 56,
                  borderRadius: 18,
                  border: 'none',
                  backgroundColor: '#78faae',
                  color: '#06231b',
                  fontSize: 16,
                  fontWeight: 800,
                  boxShadow: '0 0 36px -6px #78faae73',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  transition: 'background-color 0.15s ease, transform 0.1s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#72e3a1';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#78faae';
                }}
              >
                <span>
                  {duplicateConfirmed
                    ? t('continueWithThis')
                    : isEditMode
                      ? t('save')
                      : t('letsPlay')}
                </span>
                {(!isEditMode || duplicateConfirmed) && <ArrowRight size={18} strokeWidth={2.5} />}
              </button>

              {!isEditMode && (
                <p
                  style={{
                    margin: '16px 0 0',
                    textAlign: 'center',
                    fontSize: 12,
                    color: '#6e907f',
                  }}
                >
                  {t('anonymousDisclaimer')}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>

      <DiagonalSkodaFooter />
    </div>
  );
};
