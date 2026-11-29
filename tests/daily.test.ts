import { describe, expect, it } from 'vitest';
import { equals, serialize, tilt } from '../src/engine/board';
import { solve } from '../src/engine/solver';
import { dailyPuzzle, puzzleForDate, puzzleLabel, puzzleNumber, todayFromQuery, utcDateKey } from '../src/engine/daily';

const key = (p: { start: unknown; target: unknown }) => JSON.stringify(p);

describe('daily puzzle', () => {
  it('same date → same puzzle', () => {
    expect(key(puzzleForDate('2026-11-01'))).toBe(key(puzzleForDate('2026-11-01')));
    expect(key(dailyPuzzle(new Date('2026-11-01T00:00:00Z')))).toBe(
      key(dailyPuzzle(new Date('2026-11-01T23:59:59Z'))),
    );
  });

  it('different dates → different puzzles', () => {
    expect(key(puzzleForDate('2026-11-01'))).not.toBe(key(puzzleForDate('2026-11-02')));
  });

  it('23:30 UTC−5 and 04:30 UTC next day are the same puzzle', () => {
    const a = dailyPuzzle(new Date('2026-11-01T23:30:00-05:00'));
    const b = dailyPuzzle(new Date('2026-11-02T04:30:00Z'));
    expect(a.date).toBe('2026-11-02');
    expect(key(a)).toBe(key(b));
    expect(a.number).toBe(b.number);
  });

  it('365 consecutive days: none solved at start, target reachable via scramble, all distinct', () => {
    const seen = new Set<string>();
    const t0 = Date.parse('2026-11-01T12:00:00Z');
    for (let i = 0; i < 365; i++) {
      const p = puzzleForDate(utcDateKey(new Date(t0 + i * 86_400_000)));
      expect(equals(p.start, p.target)).toBe(false);
      expect(equals(p.scramble.reduce(tilt, p.start), p.target)).toBe(true);
      seen.add(serialize(p.start));
    }
    expect(seen.size).toBe(365);
  });

  it('T-007: 365 days, par exact and 4–7 every day (≥70% required); solver < 200 ms', () => {
    const dist: Record<number, number> = {};
    let maxSolveMs = 0;
    let maxGenMs = 0;
    const t0 = Date.parse('2026-11-01T12:00:00Z');
    for (let i = 0; i < 365; i++) {
      const g = performance.now();
      const p = puzzleForDate(utcDateKey(new Date(t0 + i * 86_400_000)));
      maxGenMs = Math.max(maxGenMs, performance.now() - g);
      const s = performance.now();
      const par = solve(p.start, p.target);
      maxSolveMs = Math.max(maxSolveMs, performance.now() - s);
      expect(par).toBe(p.par);
      dist[p.par] = (dist[p.par] ?? 0) + 1;
    }
    const inBand = [4, 5, 6, 7].reduce((a, k) => a + (dist[k] ?? 0), 0);
    console.log(
      `T-007 par distribution ${JSON.stringify(dist)}; 4–7: ${inBand}/365; ` +
        `max solve ${maxSolveMs.toFixed(1)} ms; max generate ${maxGenMs.toFixed(1)} ms`,
    );
    expect(inBand / 365).toBeGreaterThanOrEqual(0.7);
    expect(inBand).toBe(365);
    expect(maxSolveMs).toBeLessThan(200);
  });

  it('numbering: launch day is #1, pre-launch shows a preview label', () => {
    expect(puzzleNumber('2026-11-01')).toBe(1);
    expect(puzzleNumber('2026-11-02')).toBe(2);
    expect(puzzleNumber('2027-11-01')).toBe(366);
    expect(puzzleLabel(puzzleForDate('2026-11-05'))).toBe('Tilt #5');
    expect(puzzleLabel(puzzleForDate('2026-10-10'))).toMatch(/preview/);
  });
});

describe('todayFromQuery', () => {
  it('accepts real dates and ignores invalid ones', () => {
    expect(todayFromQuery('?today=2026-11-10')).toBe('2026-11-10');
    expect(todayFromQuery('?today=2026-02-30')).toBeNull();
    expect(todayFromQuery('?today=nope')).toBeNull();
    expect(todayFromQuery('')).toBeNull();
  });
});
