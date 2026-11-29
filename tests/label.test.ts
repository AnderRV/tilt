import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { dailyPuzzle, displayLabel, puzzleForDate, puzzleLabel } from '../src/engine/daily';

describe('displayLabel (T-032)', () => {
  // date, en-GB, en-US, es-ES
  const cases: [string, string, string, string][] = [
    ['2026-10-11', 'Preview · launches 1 Nov', 'Preview · launches Nov 1', 'Preview · launches 1 nov'],
    ['2026-10-31', 'Preview · launches 1 Nov', 'Preview · launches Nov 1', 'Preview · launches 1 nov'],
    ['2026-11-01', 'Tilt #1 · 1 Nov', 'Tilt #1 · Nov 1', 'Tilt #1 · 1 nov'],
    ['2026-11-10', 'Tilt #10 · 10 Nov', 'Tilt #10 · Nov 10', 'Tilt #10 · 10 nov'],
    ['2027-01-01', 'Tilt #62 · 1 Jan', 'Tilt #62 · Jan 1', 'Tilt #62 · 1 ene'],
  ];
  for (const [date, gb, us, es] of cases) {
    it(`labels ${date} in en-GB, en-US and es-ES`, () => {
      const p = puzzleForDate(date);
      expect(displayLabel(p, 'en-GB')).toBe(gb);
      expect(displayLabel(p, 'en-US')).toBe(us);
      expect(displayLabel(p, 'es-ES')).toBe(es);
    });
  }

  it('share label is unchanged', () => {
    expect(puzzleLabel(puzzleForDate('2026-11-10'))).toBe('Tilt #10');
  });
});

// Guardrail: no off-by-one. Runs under real non-UTC process timezones with instants near
// UTC midnight, where the local date and the UTC date differ.
describe('displayLabel across process timezones (T-032)', () => {
  const zones = ['America/Los_Angeles', 'America/Sao_Paulo', 'Pacific/Kiritimati', 'Asia/Tokyo'];
  let saved: string | undefined;
  beforeEach(() => {
    saved = process.env.TZ;
  });
  afterEach(() => {
    if (saved === undefined) delete process.env.TZ;
    else process.env.TZ = saved;
  });
  for (const tz of zones) {
    it(`is UTC-correct with TZ=${tz}`, () => {
      process.env.TZ = tz;
      // The zone is really active.
      expect(new Date('2026-10-31T23:30:00Z').getTimezoneOffset()).not.toBe(0);
      // Day before launch, 23:30 UTC: locally already 1 Nov in Kiritimati/Tokyo.
      const eve = dailyPuzzle(new Date('2026-10-31T23:30:00Z'));
      expect(displayLabel(eve, 'en-GB')).toBe('Preview · launches 1 Nov');
      expect(displayLabel(eve, 'en-US')).toBe('Preview · launches Nov 1');
      expect(displayLabel(eve, 'es-ES')).toBe('Preview · launches 1 nov');
      // Launch day, 00:30 UTC: still 31 Oct locally in UTC-minus zones.
      const launch = dailyPuzzle(new Date('2026-11-01T00:30:00Z'));
      expect(displayLabel(launch, 'en-GB')).toBe('Tilt #1 · 1 Nov');
      expect(displayLabel(launch, 'en-US')).toBe('Tilt #1 · Nov 1');
      expect(displayLabel(launch, 'es-ES')).toBe('Tilt #1 · 1 nov');
      // After launch, one minute before UTC midnight.
      const late = dailyPuzzle(new Date('2026-11-10T23:59:00Z'));
      expect(displayLabel(late, 'en-GB')).toBe('Tilt #10 · 10 Nov');
      expect(displayLabel(late, 'en-US')).toBe('Tilt #10 · Nov 10');
    });
  }
});
