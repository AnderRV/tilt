import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { LAUNCH_DATE, puzzleForDate, puzzleNumber } from '../src/engine/daily';

// T-050: launch moved to 1 Nov 2026. Only the number may change, never a date's puzzle.
describe('launch day 2026-11-01 (T-050)', () => {
  it('numbers days from 1 Nov', () => {
    expect(LAUNCH_DATE).toBe('2026-11-01');
    expect(puzzleNumber('2026-11-01')).toBe(1);
    expect(puzzleNumber('2026-11-12')).toBe(12);
    expect(puzzleNumber('2026-10-31')).toBe(0);
  });

  it('boards are byte-identical to the pre-T-050 snapshot', () => {
    const before = JSON.parse(readFileSync('tests/fixtures/boards-pre-T050.json', 'utf8')) as Record<string, unknown>;
    expect(Object.keys(before)).toHaveLength(3);
    for (const [date, snap] of Object.entries(before)) {
      const p = puzzleForDate(date);
      const now = { start: p.start, target: p.target, scramble: p.scramble, par: p.par };
      expect(JSON.stringify(now)).toBe(JSON.stringify(snap));
    }
  });
});
