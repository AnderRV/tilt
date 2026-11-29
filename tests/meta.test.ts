import { describe, expect, it } from 'vitest';
import { shareText } from '../src/meta/share';
import { EMPTY, currentStreak, loadStats, recordWin, saveStats } from '../src/meta/stats';

describe('shareText', () => {
  it('formats tilts over par', () => {
    expect(shareText('Tilt #12', 6, 5)).toBe('Tilt #12 — 6 tilts (par 5)\n🟩🟩🟩🟩🟩🟧');
  });
  it('formats a win under par', () => {
    expect(shareText('Tilt #3', 4, 5)).toBe('Tilt #3 — 4 tilts (par 5)\n🟩🟩🟩🟩');
  });
  it('uses singular for one tilt', () => {
    expect(shareText('Tilt #1', 1, 4).split('\n')[0]).toBe('Tilt #1 — 1 tilt (par 4)');
  });
});

const fail = (): never => {
  throw new Error('blocked');
};

describe('stats', () => {
  it('counts played and wins at par', () => {
    let s = recordWin(EMPTY, '2026-12-01', 5, 5);
    s = recordWin(s, '2026-12-02', 7, 5);
    expect(s).toMatchObject({ played: 2, winsAtPar: 1, streak: 2 });
  });
  it('is idempotent within a day', () => {
    const s = recordWin(EMPTY, '2026-12-01', 4, 5);
    expect(recordWin(s, '2026-12-01', 4, 5)).toBe(s);
  });
  it('extends the streak on consecutive days, across a year boundary', () => {
    let s = recordWin(EMPTY, '2026-12-30', 4, 4);
    s = recordWin(s, '2026-12-31', 4, 4);
    s = recordWin(s, '2027-01-01', 4, 4);
    expect(s.streak).toBe(3);
    expect(currentStreak(s, '2027-01-01')).toBe(3);
    expect(currentStreak(s, '2027-01-02')).toBe(3); // today not played yet: still alive
  });
  it('resets after a missed day', () => {
    let s = recordWin(EMPTY, '2026-12-01', 4, 4);
    s = recordWin(s, '2026-12-02', 4, 4);
    expect(currentStreak(s, '2026-12-04')).toBe(0);
    s = recordWin(s, '2026-12-04', 4, 4);
    expect(s.streak).toBe(1);
    expect(s.played).toBe(3);
  });
  it('survives unavailable or corrupt storage', () => {
    const throwing = { getItem: fail, setItem: fail } as unknown as Storage;
    expect(loadStats(throwing)).toEqual(EMPTY);
    expect(() => saveStats(EMPTY, throwing)).not.toThrow();
    const corrupt = { getItem: () => '{nope' } as unknown as Storage;
    expect(loadStats(corrupt)).toEqual(EMPTY);
    expect(loadStats(null)).toEqual(EMPTY);
  });
});
