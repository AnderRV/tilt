import { solve } from './solver';
import { DIRECTIONS, SIZE, equals, tilt, type Board, type Cell, type Direction } from './board';

/** Launch day (decision T-050, replacing T-005): 2026-11-01 UTC is "Tilt #1". */
export const LAUNCH_DATE = '2026-11-01';

const DAY_MS = 86_400_000;
const COLOURS = 6;

export interface Puzzle {
  /** UTC date key, YYYY-MM-DD. */
  readonly date: string;
  /** 1 on launch day; ≤ 0 before launch. */
  readonly number: number;
  readonly start: Board;
  readonly target: Board;
  /** The random tilts used to build the target from the start (not necessarily optimal). */
  readonly scramble: readonly Direction[];
  /** Exact minimum tilts (T-006 solver); always within PAR_MIN..PAR_MAX. */
  readonly par: number;
}

/** Decision T-007 (option A): every daily puzzle has par 4–7. */
export const PAR_MIN = 4;
export const PAR_MAX = 7;

/** UTC calendar date of an instant, as YYYY-MM-DD. Local timezone is irrelevant. */
export function utcDateKey(when: Date): string {
  return when.toISOString().slice(0, 10);
}

/** Days since launch + 1, so launch day is #1. */
export function puzzleNumber(dateKey: string): number {
  return Math.round((Date.parse(dateKey) - Date.parse(LAUNCH_DATE)) / DAY_MS) + 1;
}

/** "Tilt #N", or a pre-launch label before launch day. */
export function puzzleLabel(p: Puzzle): string {
  return p.number >= 1 ? `Tilt #${p.number}` : `Tilt preview (launches ${LAUNCH_DATE})`;
}

/**
 * Short day + month for a UTC date key in the given locale, e.g. "10 Dec" (en-GB),
 * "Dec 10" (en-US), "10 dic" (es-ES). Formatted in UTC so no timezone off-by-one.
 */
export function shortDate(dateKey: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' })
    .format(new Date(Date.parse(dateKey)))
    .replace(/\.$/, '');
}

/**
 * On-screen label (T-032): "Tilt #10 · 10 Nov", or "Preview · launches 1 Nov" before launch.
 * The share text keeps using puzzleLabel().
 */
export function displayLabel(p: Puzzle, locale?: string): string {
  return p.number >= 1
    ? `Tilt #${p.number} · ${shortDate(p.date, locale)}`
    : `Preview · launches ${shortDate(LAUNCH_DATE, locale)}`;
}

/** mulberry32: small, fast, deterministic 32-bit PRNG. Returns floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a hash of a string to a 32-bit seed. */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Puzzle for a UTC date key (YYYY-MM-DD). Pure and deterministic. */
export function puzzleForDate(dateKey: string): Puzzle {
  const rand = mulberry32(hash(`tilt:${dateKey}`));
  const int = (n: number): number => Math.floor(rand() * n);

  // Decision T-007 (A): same tiles/colours, longer scramble (6–13 tilts), and a seeded
  // re-roll until the solver's exact par lands in PAR_MIN..PAR_MAX. Reachable by construction.
  for (;;) {
    // Start: 10–16 tiles of random colours on random distinct cells.
    const cells: Cell[][] = Array.from({ length: SIZE }, () => Array<Cell>(SIZE).fill(null));
    const tiles = 10 + int(7);
    for (let placed = 0; placed < tiles; ) {
      const r = int(SIZE);
      const c = int(SIZE);
      if (cells[r][c] !== null) continue;
      cells[r][c] = int(COLOURS);
      placed++;
    }
    const start: Board = cells;

    for (let attempt = 0; attempt < 20; attempt++) {
      const want = 6 + int(8);
      const scramble: Direction[] = [];
      let board = start;
      let guard = 0;
      while (scramble.length < want && guard++ < 200) {
        const d = DIRECTIONS[int(4)];
        const next = tilt(board, d);
        if (equals(next, board)) continue;
        scramble.push(d);
        board = next;
      }
      // solve() with maxDepth PAR_MAX returns null when par > PAR_MAX.
      const par = solve(start, board, PAR_MAX);
      if (par !== null && par >= PAR_MIN) {
        return { date: dateKey, number: puzzleNumber(dateKey), start, target: board, scramble, par };
      }
    }
  }
}

/** Shift a YYYY-MM-DD key by whole days (UTC). */
export function addDays(dateKey: string, days: number): string {
  return utcDateKey(new Date(Date.parse(dateKey) + days * DAY_MS));
}

/**
 * Earliest playable day: launch day, or today while today is still before launch
 * (the pre-launch preview of today's puzzle).
 */
export function firstPlayableDate(today: string): string {
  return today < LAUNCH_DATE ? today : LAUNCH_DATE;
}

/**
 * The day to play from a `?date=` query string. Anything that is not a real
 * YYYY-MM-DD calendar date, is after today (unreleased) or before the first
 * playable day, falls back to today.
 */
export function dateFromQuery(search: string, today: string): string {
  const raw = new URLSearchParams(search).get('date');
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return today;
  const t = Date.parse(raw);
  if (Number.isNaN(t) || utcDateKey(new Date(t)) !== raw) return today;
  return raw > today || raw < firstPlayableDate(today) ? today : raw;
}

/**
 * Test-mode "today" from a `?today=` query string (T-029), or null when absent or
 * not a real YYYY-MM-DD calendar date.
 */
export function todayFromQuery(search: string): string | null {
  const raw = new URLSearchParams(search).get('today');
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const t = Date.parse(raw);
  return Number.isNaN(t) || utcDateKey(new Date(t)) !== raw ? null : raw;
}

/** Today's puzzle, by UTC date. */
export function dailyPuzzle(now: Date = new Date()): Puzzle {
  return puzzleForDate(utcDateKey(now));
}
