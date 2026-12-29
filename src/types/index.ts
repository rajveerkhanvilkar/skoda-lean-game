export type Language = 'en' | 'hi' | 'mr';

export type Localized<T = string> = Record<Language, T>;

export type GameSlug =
  | 'udrzitelnost'
  | 'ergonomie'
  | 'standardizace'
  | 'tym'
  | 'vizualizace'
  | 'plytvani'
  | '5s';

export interface GameMeta {
  id: number;
  slug: GameSlug;
  name: Localized;
  subtitle: Localized;
  about: Localized;
  onepagerLead: Localized;
  onepagerBody: Localized<string[]>;
  onepagerTip: Localized;
  methodTitle: Localized;
  methodSummary: Localized<string[]>;
  methodDuration: string;
}

export interface GameStats {
  bestScore: number | null;
  playsCount: number;
  lastPlayedAt: string | null;
}

export interface PlayerState {
  playerId: string;
  nickname: string | null;
  employeeNumber: string | null;
  isCompetitor: boolean;
  language: Language;
  soundEnabled: boolean;
  commentsEnabled: boolean;
  games: Record<GameSlug, GameStats>;
  launches: number;
}

export interface LeaderboardEntry {
  rank: number;
  pid?: string;
  nickname: string;
  isCompetitor: boolean;
  totalValue: number;
  gamesPlayed: number;
  scoresByGame: Record<GameSlug, number>;
  isMe?: boolean;
}

export interface EndScreenMetric {
  label: string;
  value?: string | number;
}

export interface GameResult {
  score: number;
  durationSeconds: number;
  metrics: string[];
  voiceover: string;
}
