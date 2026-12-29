import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Trophy, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const JoinBannerCard: React.FC = () => {
  const { player, t } = useApp();

  return (
    <Link
      to="/join"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        backgroundColor: '#0e3a2f',
        borderRadius: 18,
        padding: '14px 16px',
        color: '#ffffff',
        boxShadow: '0 8px 20px -14px rgba(11, 46, 37, 0.6)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '999px',
            backgroundColor: '#78faae',
            color: '#06231b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {player.isCompetitor ? <CheckCircle2 size={20} strokeWidth={2.4} /> : <Trophy size={19} strokeWidth={2.4} />}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: '#ffffff', lineHeight: 1.25 }}>
            {player.isCompetitor ? t('competitionJoinedTitle') : t('joinCompetitionTitle')}
          </div>
          <div style={{ fontSize: 12.5, color: '#9fc4b2', marginTop: 2, lineHeight: 1.3 }}>
            {player.isCompetitor
              ? t('competitionJoinedSubtitle')
              : t('joinCompetitionSubtitle')}
          </div>
        </div>
      </div>

      <ChevronRight size={18} color="#9fc4b2" style={{ flexShrink: 0 }} />
    </Link>
  );
};
