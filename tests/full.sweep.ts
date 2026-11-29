import { expect, it } from 'vitest';
import { SWEEP_FIRST, SWEEP_LAST, dateRange, formatSummary, sweep } from './sweep/check';

// T-054: every day from launch through 2031. Run with `npm run sweep` (not part of `npm run check`).
it(`full sweep ${SWEEP_FIRST}..${SWEEP_LAST}`, () => {
  const s = sweep(dateRange(SWEEP_FIRST, SWEEP_LAST));
  console.log(`\n${formatSummary(s)}\n`);
  expect(s.failing.map((f) => `${f.date}: ${f.problems.join('; ')}`)).toEqual([]);
});
