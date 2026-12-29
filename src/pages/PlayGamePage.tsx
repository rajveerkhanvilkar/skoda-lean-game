import React from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getGameBySlug } from '../data/games';
import { SustainabilityGame } from '../games/SustainabilityGame';
import { ErgonomicsGame } from '../games/ErgonomicsGame';
import { StandardizedWorkGame } from '../games/StandardizedWorkGame';
import { TeamEvolutionGame } from '../games/TeamEvolutionGame';
import { VisualizationGame } from '../games/VisualizationGame';
import { NineWastesGame } from '../games/NineWastesGame';
import { FiveSGame } from '../games/FiveSGame';

export const PlayGamePage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { player } = useApp();

  if (!player.nickname) {
    return <Navigate to="/onboarding" replace />;
  }

  const game = getGameBySlug(slug);
  if (!game) {
    return <Navigate to="/" replace />;
  }

  const handleExit = () => navigate(`/game/${game.slug}`);

  switch (game.slug) {
    case 'udrzitelnost':
      return <SustainabilityGame onExit={handleExit} />;
    case 'ergonomie':
      return <ErgonomicsGame onExit={handleExit} />;
    case 'standardizace':
      return <StandardizedWorkGame onExit={handleExit} />;
    case 'tym':
      return <TeamEvolutionGame onExit={handleExit} />;
    case 'vizualizace':
      return <VisualizationGame onExit={handleExit} />;
    case 'plytvani':
      return <NineWastesGame onExit={handleExit} />;
    case '5s':
      return <FiveSGame onExit={handleExit} />;
    default:
      return <Navigate to="/" replace />;
  }
};
