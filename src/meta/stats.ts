export interface Stats {
  played: number;
  winsAtPar: number;
  streak: number;
  /** UTC date key (YYYY-MM-DD) of the last recorded win, or null. */
  lastDate: string | null;
  /** Tilts used for the win on `lastDate`, so a reload can show that day as solved. */
  lastMoves: number | null;
}

export const EMPTY: Stats = { played: 0, winsAtPar: 0, streak: 0, lastDate: null, lastMoves: null };
const KEY = 'tilt.stats.v1';
const DAY_MS = 86_400_000;

const prevDay = (date: string): string =>
  new Date(Date.parse(date) - DAY_MS).toISOString().slice(0, 10);

/** Record a win on `date`. Idempotent per day: a second win the same day changes nothing. */
export function recordWin(s: Stats, date: string, moves: number, par: number): Stats {
  if (s.lastDate === date) return s;
  return {
    played: s.played + 1,
    winsAtPar: s.winsAtPar + (moves <= par ? 1 : 0),
    streak: s.lastDate === prevDay(date) ? s.streak + 1 : 1,
    lastDate: date,
    lastMoves: moves,
  };
}

/** Streak as of `today`: broken once a full day has been missed. */
export function currentStreak(s: Stats, today: string): number {
  return s.lastDate === today || s.lastDate === prevDay(today) ? s.streak : 0;
}

/** Storage-safe load: any failure (blocked, corrupt, missing) yields empty stats. */
export function loadStats(storage: Storage | null = safeStorage()): Stats {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return EMPTY;
    const v = JSON.parse(raw) as Partial<Stats>;
    return {
      played: Number(v.played) || 0,
      winsAtPar: Number(v.winsAtPar) || 0,
      streak: Number(v.streak) || 0,
      lastDate: typeof v.lastDate === 'string' ? v.lastDate : null,
      lastMoves: Number.isInteger(v.lastMoves) && Number(v.lastMoves) >= 0 ? Number(v.lastMoves) : null,
    };
  } catch {
    return EMPTY;
  }
}

export function saveStats(s: Stats, storage: Storage | null = safeStorage()): void {
  try {
    storage?.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: stats just won't persist */
  }
}

function safeStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
