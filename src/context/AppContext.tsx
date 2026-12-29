import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { GAMES } from '../data/games';
import { TRANSLATIONS } from '../i18n/translations';
import { GameSlug, GameStats, LeaderboardEntry, Language, PlayerState } from '../types';
import {
  buildCompactRecord,
  derivePlayerRecordKey,
  fetchCompactPlayerRecord,
  FirebaseSyncStatus,
  RemoteLeaderboardPlayer,
  subscribeRealtimeLeaderboard,
  unpackGamesToLocal,
  upsertCompactPlayerRecord,
} from '../utils/firebaseSync';
import { sound } from '../utils/sound';

const STORAGE_KEY = 'skoda_lean_arena_state_v2';
const LEGACY_STORAGE_KEY = 'skoda_lean_arena_state_v1';
const MILESTONES_KEY = 'skoda_lean_milestones_v1';

export const SCORE_MILESTONES = [10000, 15000, 20000, 25000] as const;
export type ScoreMilestone = (typeof SCORE_MILESTONES)[number];

function loadCelebratedMilestones(pid: string): number[] {
  try {
    const raw = localStorage.getItem(MILESTONES_KEY);
    if (!raw) return [];
    const map = JSON.parse(raw) as Record<string, number[]>;
    return Array.isArray(map[pid]) ? map[pid] : [];
  } catch {
    return [];
  }
}

function saveCelebratedMilestones(pid: string, list: number[]): void {
  try {
    const raw = localStorage.getItem(MILESTONES_KEY);
    const map: Record<string, number[]> = raw ? (JSON.parse(raw) as Record<string, number[]>) : {};
    map[pid] = list;
    localStorage.setItem(MILESTONES_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

function createEmptyGames(): Record<GameSlug, GameStats> {
  return {
    udrzitelnost: { bestScore: null, playsCount: 0, lastPlayedAt: null },
    ergonomie: { bestScore: null, playsCount: 0, lastPlayedAt: null },
    standardizace: { bestScore: null, playsCount: 0, lastPlayedAt: null },
    tym: { bestScore: null, playsCount: 0, lastPlayedAt: null },
    vizualizace: { bestScore: null, playsCount: 0, lastPlayedAt: null },
    plytvani: { bestScore: null, playsCount: 0, lastPlayedAt: null },
    '5s': { bestScore: null, playsCount: 0, lastPlayedAt: null },
  };
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'player-' + Math.random().toString(36).slice(2, 11);
}

function loadInitialState(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlayerState>;
      const empty = createEmptyGames();
      const mergedGames: Record<GameSlug, GameStats> = { ...empty };
      if (parsed.games) {
        (Object.keys(empty) as GameSlug[]).forEach((slug) => {
          if (parsed.games && parsed.games[slug]) {
            mergedGames[slug] = parsed.games[slug];
          }
        });
      }
      const savedV2 = Boolean(localStorage.getItem(STORAGE_KEY));
      const langPref: Language =
        savedV2 && (parsed.language === 'hi' || parsed.language === 'mr') ? parsed.language : 'en';
      return {
        playerId: parsed.playerId || generateId(),
        nickname: parsed.nickname ?? null,
        employeeNumber: parsed.employeeNumber ?? null,
        isCompetitor: Boolean(parsed.employeeNumber),
        language: langPref,
        soundEnabled: parsed.soundEnabled ?? true,
        commentsEnabled: parsed.commentsEnabled ?? true,
        games: mergedGames,
        launches: parsed.launches ?? 0,
      };
    }
  } catch {
    // ignore corrupted local storage
  }
  return {
    playerId: generateId(),
    nickname: null,
    employeeNumber: null,
    isCompetitor: false,
    language: 'en',
    soundEnabled: true,
    commentsEnabled: true,
    games: createEmptyGames(),
    launches: 0,
  };
}

interface AppContextValue {
  player: PlayerState;
  myPid: string;
  lang: Language;
  syncStatus: FirebaseSyncStatus;
  t: (key: string, vars?: Record<string, string | number>) => string;
  setLanguage: (lang: Language) => void;
  setNickname: (nickname: string) => void;
  setIdentity: (nickname: string, employeeNumber?: string | null) => Promise<void>;
  checkNicknameTaken: (nickname: string) => boolean;
  setEmployeeNumber: (employeeNumber: string | null) => Promise<void>;
  toggleSound: () => void;
  toggleComments: () => void;
  logGameLaunch: (slug: GameSlug) => void;
  submitGameScore: (slug: GameSlug, score: number) => void;
  totalScore: number;
  playedGamesCount: number;
  getLeaderboard: (filter: 'overall' | GameSlug) => LeaderboardEntry[];
  getMyRankForGame: (slug: GameSlug) => number | null;
  activeMilestone: number | null;
  dismissMilestone: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [player, setPlayer] = useState<PlayerState>(loadInitialState);
  const [remotePlayers, setRemotePlayers] = useState<RemoteLeaderboardPlayer[]>([]);
  const [syncStatus, setSyncStatus] = useState<FirebaseSyncStatus>({
    mode: 'local',
    connected: false,
    playerCount: 0,
  });
  const [activeMilestone, setActiveMilestone] = useState<number | null>(null);

  const myPid = useMemo(
    () => derivePlayerRecordKey(player.playerId, player.employeeNumber),
    [player.playerId, player.employeeNumber],
  );

  useEffect(() => {
    sound.setEnabled(player.soundEnabled);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(player));
    } catch {
      // ignore storage quota
    }
  }, [player]);

  useEffect(() => {
    const unsub = subscribeRealtimeLeaderboard((list, status) => {
      setRemotePlayers(list);
      setSyncStatus(status);
    });
    return () => unsub();
  }, []);

  const syncStateToCloud = useCallback(
    async (nextState: PlayerState, oldGuestPid?: string | null) => {
      const rec = buildCompactRecord(nextState);
      if (!rec) return;
      const targetPid = derivePlayerRecordKey(nextState.playerId, nextState.employeeNumber);
      try {
        await upsertCompactPlayerRecord(targetPid, rec, oldGuestPid);
      } catch {
        // non-blocking network failure
      }
    },
    [],
  );

  // Pull & merge remote scores automatically once on startup / config change if player has EMP ID
  useEffect(() => {
    if (!player.nickname || !player.employeeNumber) return;
    let active = true;
    fetchCompactPlayerRecord(myPid).then((remote) => {
      if (!active || !remote) return;
      const remoteGames = unpackGamesToLocal(remote);
      setPlayer((prev) => {
        let changed = false;
        const merged = { ...prev.games };
        (Object.keys(remoteGames) as GameSlug[]).forEach((slug) => {
          const rg = remoteGames[slug];
          if (!rg) return;
          const localBest = merged[slug]?.bestScore ?? 0;
          if ((rg.bestScore ?? 0) > localBest) {
            merged[slug] = {
              bestScore: rg.bestScore,
              playsCount: Math.max(1, merged[slug]?.playsCount ?? 0),
              lastPlayedAt: rg.lastPlayedAt,
            };
            changed = true;
          }
        });
        if (!changed) return prev;
        return { ...prev, games: merged };
      });
    });
    return () => {
      active = false;
    };
  }, [myPid, player.nickname, player.employeeNumber]);

  const lang = player.language;

  const t = (key: string, vars?: Record<string, string | number>): string => {
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
    let text = dict[key] ?? TRANSLATIONS.en[key] ?? key;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        text = text.replace(`{${k}}`, String(v));
      });
    }
    return text;
  };

  const setLanguage = (newLang: Language) => {
    setPlayer((prev) => ({ ...prev, language: newLang }));
  };

  const checkNicknameTaken = (nickname: string): boolean => {
    const normalized = nickname.trim().toLowerCase();
    if (!normalized) return false;
    if (player.nickname && player.nickname.trim().toLowerCase() === normalized) {
      return false;
    }
    return remotePlayers.some(
      (p) => p.pid !== myPid && p.nickname.toLowerCase() === normalized,
    );
  };

  const setIdentity = async (nickname: string, employeeNumber?: string | null) => {
    const trimmedName = nickname.trim().slice(0, 28);
    const cleanedEmp = employeeNumber ? employeeNumber.trim().toUpperCase() : null;
    const prevGuestPid =
      cleanedEmp && !player.employeeNumber
        ? derivePlayerRecordKey(player.playerId, null)
        : null;

    let mergedGames = { ...player.games };
    const targetPid = derivePlayerRecordKey(player.playerId, cleanedEmp);

    // If EMP ID provided, restore any previously stored cloud scores for this employee first
    if (cleanedEmp) {
      const existing = await fetchCompactPlayerRecord(targetPid);
      if (existing) {
        const remoteGames = unpackGamesToLocal(existing);
        (Object.keys(remoteGames) as GameSlug[]).forEach((slug) => {
          const rg = remoteGames[slug];
          if (rg && (rg.bestScore ?? 0) > (mergedGames[slug]?.bestScore ?? 0)) {
            mergedGames[slug] = {
              bestScore: rg.bestScore,
              playsCount: Math.max(1, mergedGames[slug]?.playsCount ?? 0),
              lastPlayedAt: rg.lastPlayedAt,
            };
          }
        });
      }
    }

    const nextState: PlayerState = {
      ...player,
      nickname: trimmedName,
      employeeNumber: cleanedEmp || null,
      isCompetitor: Boolean(cleanedEmp),
      games: mergedGames,
    };
    setPlayer(nextState);
    await syncStateToCloud(nextState, prevGuestPid);
  };

  const setNickname = (nickname: string) => {
    void setIdentity(nickname, player.employeeNumber);
  };

  const setEmployeeNumber = async (employeeNumber: string | null) => {
    if (!player.nickname) {
      const cleaned = employeeNumber ? employeeNumber.trim().toUpperCase() : null;
      setPlayer((prev) => ({
        ...prev,
        employeeNumber: cleaned || null,
        isCompetitor: Boolean(cleaned),
      }));
      return;
    }
    await setIdentity(player.nickname, employeeNumber);
  };

  const toggleSound = () => {
    setPlayer((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const toggleComments = () => {
    setPlayer((prev) => ({ ...prev, commentsEnabled: !prev.commentsEnabled }));
  };

  const logGameLaunch = (_slug: GameSlug) => {
    setPlayer((prev) => ({ ...prev, launches: prev.launches + 1 }));
  };

  const submitGameScore = (slug: GameSlug, score: number) => {
    const safeScore = Math.max(0, Math.round(score));
    setPlayer((prev) => {
      const current = prev.games[slug] || { bestScore: null, playsCount: 0, lastPlayedAt: null };
      const best = current.bestScore === null ? safeScore : Math.max(current.bestScore, safeScore);
      const nextState: PlayerState = {
        ...prev,
        games: {
          ...prev.games,
          [slug]: {
            bestScore: best,
            playsCount: current.playsCount + 1,
            lastPlayedAt: new Date().toISOString(),
          },
        },
      };
      void syncStateToCloud(nextState);
      return nextState;
    });
  };

  const { totalScore, playedGamesCount } = useMemo(() => {
    let sum = 0;
    let count = 0;
    GAMES.forEach((g) => {
      const stat = player.games[g.slug];
      if (stat && stat.playsCount > 0) {
        count += 1;
        sum += stat.bestScore ?? 0;
      }
    });
    return { totalScore: sum, playedGamesCount: count };
  }, [player.games]);

  // Detect overall score milestones: 10k, 15k, 20k, 25k!
  useEffect(() => {
    if (!player.nickname || totalScore < SCORE_MILESTONES[0]) return;
    const celebrated = loadCelebratedMilestones(myPid);
    const newlyUnlocked = SCORE_MILESTONES.filter(
      (m) => totalScore >= m && !celebrated.includes(m),
    );
    if (newlyUnlocked.length > 0) {
      const highest = newlyUnlocked[newlyUnlocked.length - 1];
      const merged = Array.from(new Set([...celebrated, ...newlyUnlocked]));
      saveCelebratedMilestones(myPid, merged);
      setActiveMilestone(highest);
    }
  }, [myPid, player.nickname, totalScore]);

  const dismissMilestone = useCallback(() => {
    setActiveMilestone(null);
  }, []);

  const getLeaderboard = (filter: 'overall' | GameSlug): LeaderboardEntry[] => {
    // Only real Firebase/synced players — ZERO fake seed names!
    const byPid = new Map<string, Omit<LeaderboardEntry, 'rank'>>();

    remotePlayers.forEach((rp) => {
      const total = filter === 'overall' ? rp.totalScore : rp.scoresByGame[filter];
      if (filter !== 'overall' && total <= 0 && rp.pid !== myPid) return;
      byPid.set(rp.pid, {
        pid: rp.pid,
        nickname: rp.nickname,
        isCompetitor: rp.pid.startsWith('e_'),
        totalValue: total,
        gamesPlayed: rp.gamesPlayed,
        scoresByGame: rp.scoresByGame,
        isMe: rp.pid === myPid,
      });
    });

    if (player.nickname) {
      const myScores: Record<GameSlug, number> = {
        udrzitelnost: player.games.udrzitelnost.bestScore ?? 0,
        ergonomie: player.games.ergonomie.bestScore ?? 0,
        standardizace: player.games.standardizace.bestScore ?? 0,
        tym: player.games.tym.bestScore ?? 0,
        vizualizace: player.games.vizualizace.bestScore ?? 0,
        plytvani: player.games.plytvani.bestScore ?? 0,
        '5s': player.games['5s'].bestScore ?? 0,
      };
      const myTotal =
        filter === 'overall'
          ? Object.values(myScores).reduce((a, b) => a + b, 0)
          : myScores[filter];

      if (filter === 'overall' || myTotal > 0 || player.games[filter].playsCount > 0) {
        byPid.set(myPid, {
          pid: myPid,
          nickname: player.nickname,
          isCompetitor: player.isCompetitor,
          totalValue: myTotal,
          gamesPlayed: playedGamesCount,
          scoresByGame: myScores,
          isMe: true,
        });
      }
    }

    const entries = Array.from(byPid.values());
    entries.sort((a, b) => b.totalValue - a.totalValue || (b.isMe ? 1 : 0) - (a.isMe ? 1 : 0));
    return entries.map((e, i) => ({
      ...e,
      rank: i + 1,
    }));
  };

  const getMyRankForGame = (slug: GameSlug): number | null => {
    const stat = player.games[slug];
    if (!stat || stat.playsCount === 0) return null;
    const rows = getLeaderboard(slug);
    const mine = rows.find((r) => r.isMe);
    return mine ? mine.rank : null;
  };

  return (
    <AppContext.Provider
      value={{
        player,
        myPid,
        lang,
        syncStatus,
        t,
        setLanguage,
        setNickname,
        setIdentity,
        checkNicknameTaken,
        setEmployeeNumber,
        toggleSound,
        toggleComments,
        logGameLaunch,
        submitGameScore,
        totalScore,
        playedGamesCount,
        getLeaderboard,
        getMyRankForGame,
        activeMilestone,
        dismissMilestone,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
