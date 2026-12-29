import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { OnboardingPage } from './pages/OnboardingPage';
import { HubPage } from './pages/HubPage';
import { OnepagerPage } from './pages/OnepagerPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { JoinPage } from './pages/JoinPage';
import { ProfilePage } from './pages/ProfilePage';
import { GameDetailPage } from './pages/GameDetailPage';
import { PlayGamePage } from './pages/PlayGamePage';
import { MilestoneCelebrationOverlay } from './components/MilestoneCelebrationOverlay';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/" element={<HubPage />} />
          <Route path="/onepager" element={<OnepagerPage />} />
          <Route path="/leaderboard" element={<Navigate to="/leaderboard/overall" replace />} />
          <Route path="/leaderboard/:filter" element={<LeaderboardPage />} />
          <Route path="/join" element={<JoinPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/game/:slug" element={<GameDetailPage />} />
          <Route path="/game/:slug/onepager" element={<OnepagerPage />} />
          <Route path="/play/:slug" element={<PlayGamePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <MilestoneCelebrationOverlay />
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
