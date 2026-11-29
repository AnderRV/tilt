import { describe, expect, it } from 'vitest';
import { addDays, dateFromQuery } from '../src/engine/daily';

describe('play any day', () => {
  const today = '2026-11-10';
  it('reads a valid past date', () => {
    expect(dateFromQuery('?date=2026-11-05', today)).toBe('2026-11-05');
    expect(dateFromQuery('?date=2026-11-01', today)).toBe('2026-11-01');
  });
  it('falls back to today before launch day (T-016)', () => {
    expect(dateFromQuery('?date=2026-10-31', today)).toBe(today);
    expect(dateFromQuery('?date=2025-01-01', today)).toBe(today);
    // Before launch, only today's preview is playable.
    expect(dateFromQuery('?date=2026-10-19', '2026-10-20')).toBe('2026-10-20');
  });
  it('falls back to today for invalid or future dates', () => {
    for (const q of ['', '?date=', '?date=abc', '?date=2026-02-30', '?date=2026-13-01', '?date=2027-01-01']) {
      expect(dateFromQuery(q, today)).toBe(today);
    }
  });
  it('adds days across month boundaries', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-12-01', -1)).toBe('2026-11-30');
  });
});
