import { equals, tilt } from '../../src/engine/board';
import { solve } from '../../src/engine/solver';
import { PAR_MAX, PAR_MIN, addDays, puzzleForDate } from '../../src/engine/daily';

/** T-054: the sweep range — launch day through the end of 2031. */
export const SWEEP_FIRST = '2026-11-01';
export const SWEEP_LAST = '2031-12-31';
/** Per-day budget for generation + exact solve (the T-007 solver bound is 200 ms). */
export const SLOW_MS = 200;

export interface DayResult {
  readonly date: string;
  readonly par: number;
  readonly genMs: number;
  readonly solveMs: number;
  /** Empty when the day is fine. */
  readonly problems: readonly string[];
}

export interface SweepSummary {
  readonly days: number;
  readonly first: string;
  readonly last: string;
  readonly parDistribution: Record<number, number>;
  readonly slowest: DayResult;
  readonly failing: readonly DayResult[];
  readonly totalMs: number;
}

/** Every date key from `first` to `last`, inclusive. */
export function dateRange(first: string, last: string): string[] {
  const out: string[] = [];
  for (let d = first; d <= last; d = addDays(d, 1)) out.push(d);
  return out;
}

/** `n` dates spread evenly across the range, always including both ends. */
export function spreadSample(first: string, last: string, n: number): string[] {
  const all = dateRange(first, last);
  const picks = new Set<string>();
  for (let i = 0; i < n; i++) picks.add(all[Math.round((i * (all.length - 1)) / (n - 1))]);
  return [...picks];
}

/** Generate, verify and time one day's puzzle. Reports puzzle faults instead of throwing. */
export function checkDay(date: string): DayResult {
  const problems: string[] = [];
  const g = performance.now();
  const p = puzzleForDate(date);
  const genMs = performance.now() - g;
  const s = performance.now();
  const solved = solve(p.start, p.target);
  const solveMs = performance.now() - s;

  if (p.date !== date) problems.push(`date mismatch ${p.date}`);
  if (equals(p.start, p.target)) problems.push('already solved at start');
  if (!equals(p.scramble.reduce(tilt, p.start), p.target)) problems.push('scramble does not reach target');
  if (solved === null) problems.push('solver found no solution');
  else if (solved !== p.par) problems.push(`par ${p.par} but solver says ${solved}`);
  if (p.par < PAR_MIN || p.par > PAR_MAX) problems.push(`par ${p.par} outside ${PAR_MIN}–${PAR_MAX}`);
  if (genMs + solveMs > SLOW_MS) problems.push(`slow: ${(genMs + solveMs).toFixed(1)} ms`);

  return { date, par: p.par, genMs, solveMs, problems };
}

export function sweep(dates: readonly string[]): SweepSummary {
  const t0 = performance.now();
  const parDistribution: Record<number, number> = {};
  const failing: DayResult[] = [];
  let slowest: DayResult | undefined;
  for (const date of dates) {
    const r = checkDay(date);
    parDistribution[r.par] = (parDistribution[r.par] ?? 0) + 1;
    if (r.problems.length) failing.push(r);
    if (!slowest || r.genMs + r.solveMs > slowest.genMs + slowest.solveMs) slowest = r;
  }
  if (!slowest) throw new Error('empty sweep');
  return {
    days: dates.length,
    first: dates[0],
    last: dates[dates.length - 1],
    parDistribution,
    slowest,
    failing,
    totalMs: performance.now() - t0,
  };
}

const ms = (n: number): string => `${n.toFixed(1)} ms`;

export function formatSummary(s: SweepSummary): string {
  const pct = (n: number) => `${((100 * n) / s.days).toFixed(1)}%`;
  const slow = s.slowest;
  return [
    `Sweep ${s.first} → ${s.last}`,
    `Days checked: ${s.days}`,
    'Par distribution:',
    // Integer-like keys enumerate in ascending numeric order, so no sort is needed.
    ...Object.keys(s.parDistribution)
      .map(Number)
      .map((k) => `  par ${k}: ${s.parDistribution[k]} (${pct(s.parDistribution[k])})`),
    `Slowest day: ${slow.date} — generate ${ms(slow.genMs)} + solve ${ms(slow.solveMs)} = ${ms(slow.genMs + slow.solveMs)}`,
    `Failing dates: ${s.failing.length === 0 ? 'none' : s.failing.length}`,
    ...s.failing.map((f) => `  ${f.date}: ${f.problems.join('; ')}`),
    `Sweep time: ${(s.totalMs / 1000).toFixed(1)} s`,
  ].join('\n');
}
