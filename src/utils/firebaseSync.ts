import {
  getDatabase,
  ref,
  onValue,
  set,
  get,
  remove,
  Unsubscribe,
} from 'firebase/database';
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  setDoc,
  getDoc,
  deleteDoc,
} from 'firebase/firestore';
import { getFirebaseAppInstance, resolveFirebaseConfig } from '../config/firebase';
import { GameSlug, GameStats, PlayerState } from '../types';

export type ShortGameKey = 'u' | 'e' | 'w' | 't' | 'v' | 'p' | '5';

export const SLUG_TO_SHORT: Record<GameSlug, ShortGameKey> = {
  udrzitelnost: 'u',
  ergonomie: 'e',
  standardizace: 'w',
  tym: 't',
  vizualizace: 'v',
  plytvani: 'p',
  '5s': '5',
};

export const SHORT_TO_SLUG: Record<ShortGameKey, GameSlug> = {
  u: 'udrzitelnost',
  e: 'ergonomie',
  w: 'standardizace',
  t: 'tym',
  v: 'vizualizace',
  p: 'plytvani',
  '5': '5s',
};

/**
 * Ultra-compact leaderboard record (~90-145 bytes per user).
 * Notice: NEVER contains raw employeeNumber / EMP ID so public leaderboard reads stay 100% private.
 */
export interface CompactLbRecord {
  n: string;
  s: number;
  g?: Partial<Record<ShortGameKey, number>>;
  u: number;
}

export interface RemoteLeaderboardPlayer {
  pid: string;
  nickname: string;
  totalScore: number;
  scoresByGame: Record<GameSlug, number>;
  gamesPlayed: number;
  updatedAtSec: number;
}

export interface FirebaseSyncStatus {
  mode: 'rtdb' | 'firestore' | 'local';
  connected: boolean;
  playerCount: number;
  error?: string;
}

const LOCAL_MIRROR_KEY = 'skoda_lean_rt_mirror_v2';
const BROADCAST_CH = 'skoda_lean_lb_v2';

/** Deterministic cross-browser 64-bit x 2 digest -> 14-char key (never reveals raw EMP ID) */
function compactHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ch + (i * 17);
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return (h1.toString(36).padStart(7, '0') + h2.toString(36).padStart(7, '0')).slice(0, 14);
}

export function derivePlayerRecordKey(playerId: string, employeeNumber?: string | null): string {
  const emp = (employeeNumber || '').trim().toUpperCase();
  if (emp) {
    return `e_${compactHash(`skoda_psi_emp_v2|${emp}`)}`;
  }
  const cleanGuest = playerId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 14) || 'anon';
  return `g_${cleanGuest}`;
}

export function buildCompactRecord(player: PlayerState): CompactLbRecord | null {
  const name = (player.nickname || '').trim().slice(0, 28);
  if (!name) return null;

  const g: Partial<Record<ShortGameKey, number>> = {};
  let sum = 0;
  (Object.keys(SLUG_TO_SHORT) as GameSlug[]).forEach((slug) => {
    const st = player.games[slug];
    if (st && st.playsCount > 0) {
      const sc = Math.max(0, Math.round(st.bestScore ?? 0));
      g[SLUG_TO_SHORT[slug]] = sc;
      sum += sc;
    }
  });

  const rec: CompactLbRecord = {
    n: name,
    s: sum,
    u: Math.floor(Date.now() / 1000),
  };
  if (Object.keys(g).length > 0) {
    rec.g = g;
  }
  return rec;
}

export function unpackCompactRecord(pid: string, raw: unknown): RemoteLeaderboardPlayer | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<CompactLbRecord>;
  const nickname = typeof r.n === 'string' ? r.n.trim() : '';
  if (!nickname) return null;

  const scoresByGame: Record<GameSlug, number> = {
    udrzitelnost: 0,
    ergonomie: 0,
    standardizace: 0,
    tym: 0,
    vizualizace: 0,
    plytvani: 0,
    '5s': 0,
  };

  let gamesPlayed = 0;
  if (r.g && typeof r.g === 'object') {
    (Object.keys(SHORT_TO_SLUG) as ShortGameKey[]).forEach((shortKey) => {
      const val = r.g![shortKey];
      if (typeof val === 'number' && Number.isFinite(val)) {
        const slug = SHORT_TO_SLUG[shortKey];
        scoresByGame[slug] = Math.max(0, Math.round(val));
        gamesPlayed += 1;
      }
    });
  }

  const computedSum = Object.values(scoresByGame).reduce((a, b) => a + b, 0);
  const totalScore = typeof r.s === 'number' && Number.isFinite(r.s) ? Math.max(computedSum, Math.round(r.s)) : computedSum;

  return {
    pid,
    nickname,
    totalScore,
    scoresByGame,
    gamesPlayed,
    updatedAtSec: typeof r.u === 'number' ? r.u : 0,
  };
}

export function unpackGamesToLocal(rec: RemoteLeaderboardPlayer): Partial<Record<GameSlug, GameStats>> {
  const out: Partial<Record<GameSlug, GameStats>> = {};
  (Object.keys(rec.scoresByGame) as GameSlug[]).forEach((slug) => {
    const val = rec.scoresByGame[slug];
    if (val > 0 || (rec.gamesPlayed > 0 && val === 0)) {
      // Only overwrite/mark played if remote actually has a non-zero or recorded score
      if (val > 0) {
        out[slug] = {
          bestScore: val,
          playsCount: 1,
          lastPlayedAt: rec.updatedAtSec ? new Date(rec.updatedAtSec * 1000).toISOString() : new Date().toISOString(),
        };
      }
    }
  });
  return out;
}

function readLocalMirror(): Record<string, CompactLbRecord> {
  try {
    const raw = localStorage.getItem(LOCAL_MIRROR_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, CompactLbRecord>;
  } catch {
    return {};
  }
}

function writeLocalMirror(map: Record<string, CompactLbRecord>): void {
  try {
    localStorage.setItem(LOCAL_MIRROR_KEY, JSON.stringify(map));
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(BROADCAST_CH);
      ch.postMessage({ type: 'sync' });
      ch.close();
    }
  } catch {
    // ignore
  }
}

export async function fetchCompactPlayerRecord(pid: string): Promise<RemoteLeaderboardPlayer | null> {
  const cfg = resolveFirebaseConfig();
  const app = getFirebaseAppInstance();

  if (app && cfg?.databaseURL) {
    try {
      const db = getDatabase(app);
      const snap = await get(ref(db, `lb/${pid}`));
      if (snap.exists()) {
        return unpackCompactRecord(pid, snap.val());
      }
    } catch {
      // fall through to local mirror check
    }
  } else if (app && cfg?.projectId) {
    try {
      const fs = getFirestore(app);
      const snap = await getDoc(doc(fs, 'lb', pid));
      if (snap.exists()) {
        return unpackCompactRecord(pid, snap.data());
      }
    } catch {
      // fall through
    }
  }

  const mirror = readLocalMirror();
  return mirror[pid] ? unpackCompactRecord(pid, mirror[pid]) : null;
}

export async function upsertCompactPlayerRecord(
  pid: string,
  record: CompactLbRecord,
  removeOldGuestPid?: string | null,
): Promise<void> {
  const cfg = resolveFirebaseConfig();
  const app = getFirebaseAppInstance();

  // Always update local multi-tab mirror too
  const mirror = readLocalMirror();
  mirror[pid] = record;
  if (removeOldGuestPid && removeOldGuestPid !== pid) {
    delete mirror[removeOldGuestPid];
  }
  writeLocalMirror(mirror);

  if (!app || !cfg) return;

  if (cfg.databaseURL) {
    const db = getDatabase(app);
    await set(ref(db, `lb/${pid}`), record);
    if (removeOldGuestPid && removeOldGuestPid !== pid && removeOldGuestPid.startsWith('g_')) {
      await remove(ref(db, `lb/${removeOldGuestPid}`)).catch(() => {});
    }
    return;
  }

  if (cfg.projectId) {
    const fs = getFirestore(app);
    await setDoc(doc(fs, 'lb', pid), record, { merge: false });
    if (removeOldGuestPid && removeOldGuestPid !== pid && removeOldGuestPid.startsWith('g_')) {
      await deleteDoc(doc(fs, 'lb', removeOldGuestPid)).catch(() => {});
    }
  }
}

export function subscribeRealtimeLeaderboard(
  onUpdate: (players: RemoteLeaderboardPlayer[], status: FirebaseSyncStatus) => void,
): () => void {
  const cfg = resolveFirebaseConfig();
  const app = getFirebaseAppInstance();

  if (app && cfg?.databaseURL) {
    const db = getDatabase(app);
    const lbRef = ref(db, 'lb');
    const unsub: Unsubscribe = onValue(
      lbRef,
      (snap) => {
        const val = snap.val() as Record<string, CompactLbRecord> | null;
        const list: RemoteLeaderboardPlayer[] = [];
        if (val && typeof val === 'object') {
          Object.entries(val).forEach(([pid, raw]) => {
            const parsed = unpackCompactRecord(pid, raw);
            if (parsed) list.push(parsed);
          });
        }
        onUpdate(list, { mode: 'rtdb', connected: true, playerCount: list.length });
      },
      (err) => {
        onUpdate([], {
          mode: 'rtdb',
          connected: false,
          playerCount: 0,
          error: err.message,
        });
      },
    );
    return () => unsub();
  }

  if (app && cfg?.projectId) {
    const fs = getFirestore(app);
    const unsub = onSnapshot(
      collection(fs, 'lb'),
      (snap) => {
        const list: RemoteLeaderboardPlayer[] = [];
        snap.forEach((d) => {
          const parsed = unpackCompactRecord(d.id, d.data());
          if (parsed) list.push(parsed);
        });
        onUpdate(list, { mode: 'firestore', connected: true, playerCount: list.length });
      },
      (err) => {
        onUpdate([], {
          mode: 'firestore',
          connected: false,
          playerCount: 0,
          error: err.message,
        });
      },
    );
    return () => unsub();
  }

  // Fallback real-time multi-tab mirror (zero fake players)
  const emitLocal = () => {
    const mirror = readLocalMirror();
    const list: RemoteLeaderboardPlayer[] = [];
    Object.entries(mirror).forEach(([pid, raw]) => {
      const parsed = unpackCompactRecord(pid, raw);
      if (parsed) list.push(parsed);
    });
    onUpdate(list, { mode: 'local', connected: false, playerCount: list.length });
  };

  emitLocal();

  const onStorage = (e: StorageEvent) => {
    if (e.key === LOCAL_MIRROR_KEY) emitLocal();
  };
  window.addEventListener('storage', onStorage);

  let bc: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== 'undefined') {
    bc = new BroadcastChannel(BROADCAST_CH);
    bc.onmessage = () => emitLocal();
  }

  return () => {
    window.removeEventListener('storage', onStorage);
    if (bc) bc.close();
  };
}
