import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Language } from '../types';
import { LeanArenaWordmark } from './BrandSvg';

interface TopBarProps {
  showInfo?: boolean;
  leftAction?: React.ReactNode;
}

const LANG_OPTIONS: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'mr', label: 'मराठी' },
];

export const TopBar: React.FC<TopBarProps> = ({ showInfo = true, leftAction }) => {
  const { lang, setLanguage, t } = useApp();

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        position: 'relative',
        zIndex: 2,
      }}
    >
      <div>{leftAction ?? <LeanArenaWordmark />}</div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {showInfo && (
          <Link
            to="/onepager"
            aria-label={t('aboutLeanGame')}
            title={t('aboutLeanGame')}
            style={{
              width: 30,
              height: 30,
              borderRadius: '999px',
              border: '1.5px solid rgba(159, 196, 178, 0.55)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#9fc4b2',
              fontSize: 13,
              fontWeight: 700,
              transition: 'border-color 0.15s, color 0.15s',
            }}
          >
            i
          </Link>
        )}

        <div
          role="group"
          aria-label="Language"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: 3,
            borderRadius: '999px',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          {LANG_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              aria-pressed={lang === opt.code}
              onClick={() => setLanguage(opt.code)}
              style={{
                padding: '4px 10px',
                borderRadius: '999px',
                border: 'none',
                fontSize: 11.5,
                fontWeight: 700,
                background: lang === opt.code ? '#78faae' : 'transparent',
                color: lang === opt.code ? '#06231b' : '#9fc4b2',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
