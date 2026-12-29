import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DiagonalSkodaFooter, HeaderBrainGearWatermark, PixarRobotAvatar } from '../components/BrandSvg';

export const JoinPage: React.FC = () => {
  const { player, t, setEmployeeNumber } = useApp();
  const navigate = useNavigate();

  const [empId, setEmpId] = useState(player.employeeNumber || '');
  const [error, setError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = empId.trim();
    if (!/^[A-Za-z0-9_-]{2,20}$/.test(trimmed)) {
      setError(true);
      return;
    }
    setError(false);
    await setEmployeeNumber(trimmed);
    navigate(-1);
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
        {/* Dark Hero Header */}
        <header className="bg-hero" style={{ paddingTop: 18, paddingBottom: 22 }}>
          <HeaderBrainGearWatermark />
          <div
            className="arena-container"
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div style={{ flex: 1 }}>
              <button
                type="button"
                aria-label={t('back')}
                onClick={() => navigate(-1)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '999px',
                  background: 'rgba(255, 255, 255, 0.14)',
                  border: 'none',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                }}
              >
                <ChevronLeft size={18} />
              </button>

              <h1 style={{ margin: 0, fontSize: 25, fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
                {t('joinCompetitionTitle')}
              </h1>
              <p style={{ margin: '8px 0 0', fontSize: 14, color: '#9fc4b2', lineHeight: 1.45, maxWidth: 420 }}>
                {t('joinSubtitle')}
              </p>
            </div>

            <div className="mascot-glow" style={{ flexShrink: 0 }}>
              <PixarRobotAvatar size={102} mood="coach" />
            </div>
          </div>
        </header>

        {/* Form Body */}
        <main className="arena-container" style={{ paddingTop: 28, paddingBottom: 28 }}>
          <form onSubmit={handleSubmit} noValidate>
            <label
              htmlFor="employee-id-input"
              style={{
                display: 'block',
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: '#5e7068',
                marginBottom: 10,
              }}
            >
              {t('employeeIdLabel')}
            </label>

            <input
              id="employee-id-input"
              type="text"
              maxLength={20}
              value={empId}
              placeholder={t('employeeIdPlaceholder')}
              onChange={(e) => {
                setEmpId(e.target.value);
                if (error) setError(false);
              }}
              style={{
                width: '100%',
                height: 58,
                padding: '0 18px',
                borderRadius: 18,
                backgroundColor: '#ffffff',
                border: `2px solid ${error ? '#e2231a' : '#78faae'}`,
                color: '#0c201b',
                fontSize: 16,
                fontWeight: 600,
                outline: 'none',
              }}
            />

            {error && (
              <p style={{ margin: '8px 0 0', fontSize: 13.5, fontWeight: 700, color: '#e2231a' }}>
                {t('employeeIdInvalid')}
              </p>
            )}

            {/* 2 Green Checkmark Bullets */}
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: '18px 0 0',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              {[t('joinBullet1'), t('joinBullet2')].map((text, idx) => (
                <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, color: '#455950' }}>
                  <Check size={17} color="#27c06d" strokeWidth={2.8} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{text}</span>
                </li>
              ))}
            </ul>

            <button
              type="submit"
              style={{
                marginTop: 32,
                width: '100%',
                height: 54,
                borderRadius: 16,
                border: 'none',
                backgroundColor: '#0e3a2f',
                color: '#ffffff',
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              {t('saveAndCompete')}
            </button>

            <div style={{ marginTop: 14, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                onClick={() => navigate(-1)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#5e7068',
                  fontSize: 14,
                  fontWeight: 600,
                  padding: '6px 12px',
                }}
              >
                {t('maybeLater')}
              </button>

              {player.employeeNumber && (
                <button
                  type="button"
                  onClick={() => {
                    setEmployeeNumber(null);
                    navigate(-1);
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#e2231a',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {t('removeEmployeeId')}
                </button>
              )}
            </div>
          </form>
        </main>
      </div>

      <DiagonalSkodaFooter />
    </div>
  );
};
