import { describe, expect, it } from 'vitest';
import { SWEEP_FIRST, SWEEP_LAST, formatSummary, spreadSample, sweep } from './sweep/check';

// T-054: fast sample of the long-range sweep. The full sweep is `npm run sweep`.
describe('long-range puzzle sweep (sample)', () => {
  it('60 dates spread across 2026-11-01..2031-12-31 are valid, par 4–7, fast', () => {
    const dates = spreadSample(SWEEP_FIRST, SWEEP_LAST, 60);
    expect(dates).toHaveLength(60);
    expect(dates[0]).toBe(SWEEP_FIRST);
    expect(dates[59]).toBe(SWEEP_LAST);
    const s = sweep(dates);
    console.log(formatSummary(s));
    expect(s.failing.map((f) => `${f.date}: ${f.problems.join('; ')}`)).toEqual([]);
  });
});
