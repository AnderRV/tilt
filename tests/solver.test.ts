import { describe, expect, test } from 'vitest';
import { DIRECTIONS, equals, fromStrings, tilt, type Board } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';
import { solve } from '../src/engine/solver';

const E = '........';

/** Independent brute force: try every tilt sequence of length ≤ max. */
function bruteMin(start: Board, target: Board, max: number): number | null {
  let level: Board[] = [start];
  for (let d = 0; d <= max; d++) {
    if (level.some((b) => equals(b, target))) return d;
    level = level.flatMap((b) => DIRECTIONS.map((dir) => tilt(b, dir)));
  }
  return null;
}

describe('solve (par)', () => {
  test('0 when already solved', () => {
    const b = fromStrings(['R.......', E, E, E, E, E, E, E]);
    expect(solve(b, b)).toBe(0);
  });

  test('1 move: single tile slides right', () => {
    const s = fromStrings(['R.......', E, E, E, E, E, E, E]);
    const t = fromStrings(['.......R', E, E, E, E, E, E, E]);
    expect(solve(s, t)).toBe(1);
    expect(bruteMin(s, t, 1)).toBe(1);
  });

  test('2 moves: single tile to the opposite corner', () => {
    const s = fromStrings(['R.......', E, E, E, E, E, E, E]);
    const t = fromStrings([E, E, E, E, E, E, E, '.......R']);
    expect(solve(s, t)).toBe(2);
    expect(bruteMin(s, t, 2)).toBe(2);
  });

  test('5 moves: rotating three tiles around the corners', () => {
    // Reached by down, right, up, left, down; no shorter sequence exists.
    const s = fromStrings(['RG......', 'B.......', E, E, E, E, E, E]);
    const t = fromStrings([E, E, E, E, E, E, 'B.......', 'GR......']);
    expect(solve(s, t)).toBe(5);
    expect(bruteMin(s, t, 5)).toBe(5);
  });

  test('null when unreachable (tile count differs)', () => {
    const s = fromStrings(['R.......', E, E, E, E, E, E, E]);
    const t = fromStrings(['RR......', E, E, E, E, E, E, E]);
    expect(solve(s, t)).toBeNull();
  });

  test('par never exceeds the scramble length for generated days', () => {
    for (const d of ['2026-12-01', '2027-01-15', '2027-06-30']) {
      const p = puzzleForDate(d);
      const par = solve(p.start, p.target);
      expect(par).not.toBeNull();
      expect(par!).toBeLessThanOrEqual(p.scramble.length);
      expect(par).toBe(bruteMin(p.start, p.target, p.scramble.length));
    }
  });
});

test('benchmark: 365 generated days each solve well under 200 ms', () => {
  const t0 = Date.parse('2026-12-01');
  let max = 0;
  let maxDay = '';
  let total = 0;
  const pars: Record<number, number> = {};
  for (let i = 0; i < 365; i++) {
    const day = new Date(t0 + i * 86_400_000).toISOString().slice(0, 10);
    const p = puzzleForDate(day);
    const a = performance.now();
    const par = solve(p.start, p.target);
    const ms = performance.now() - a;
    expect(par).not.toBeNull();
    pars[par!] = (pars[par!] ?? 0) + 1;
    total += ms;
    if (ms > max) {
      max = ms;
      maxDay = day;
    }
  }
  console.log(
    `[bench] 365 days: max ${max.toFixed(3)} ms (${maxDay}), mean ${(total / 365).toFixed(3)} ms, par distribution ${JSON.stringify(pars)}`,
  );
  expect(max).toBeLessThan(200);
});
