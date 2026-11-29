import { describe, expect, it } from 'vitest';
import {
  DIRECTIONS,
  SIZE,
  deserialize,
  emptyBoard,
  equals,
  fromStrings,
  serialize,
  tilt,
  toStrings,
  type Board,
} from '../src/engine/board';

const B = (rows: string[]) => fromStrings(rows);
const E = '........';
const column = (b: Board, c: number) => toStrings(b).map((r) => r[c]).join('');

describe('tilt', () => {
  const start = B([E, '..R.....', E, '.....G..', E, E, E, E]);

  it('left', () => expect(toStrings(tilt(start, 'left'))).toEqual([E, 'R.......', E, 'G.......', E, E, E, E]));
  it('right', () => expect(toStrings(tilt(start, 'right'))).toEqual([E, '.......R', E, '.......G', E, E, E, E]));
  it('up', () => expect(toStrings(tilt(start, 'up'))).toEqual(['..R..G..', E, E, E, E, E, E, E]));
  it('down', () => expect(toStrings(tilt(start, 'down'))).toEqual([E, E, E, E, E, E, E, '..R..G..']));

  it('stacks tiles against each other, preserving order', () => {
    const b = B(['R..G.B..', E, E, E, E, E, E, E]);
    expect(toStrings(tilt(b, 'right'))[0]).toBe('.....RGB');
    expect(toStrings(tilt(b, 'left'))[0]).toBe('RGB.....');
    const col = B(['R.......', E, 'G.......', E, E, 'B.......', E, E]);
    expect(column(tilt(col, 'down'), 0)).toBe('.....RGB');
    expect(column(tilt(col, 'up'), 0)).toBe('RGB.....');
  });

  it('a tilt that changes nothing', () => {
    const b = B(['RG......', 'B.......', E, E, E, E, E, E]);
    expect(equals(tilt(b, 'left'), b)).toBe(true);
    expect(equals(tilt(b, 'up'), b)).toBe(true);
    expect(equals(tilt(emptyBoard(), 'down'), emptyBoard())).toBe(true);
  });

  it('full row and full column do not move along their axis', () => {
    const row = B([E, E, 'RGBYPOCW', E, E, E, E, E]);
    expect(equals(tilt(row, 'left'), row)).toBe(true);
    expect(equals(tilt(row, 'right'), row)).toBe(true);
    expect(toStrings(tilt(row, 'down'))[7]).toBe('RGBYPOCW');
    const col = B(Array.from({ length: 8 }, (_, i) => '...' + 'RGBYPOCW'[i] + '....'));
    expect(equals(tilt(col, 'up'), col)).toBe(true);
    expect(equals(tilt(col, 'down'), col)).toBe(true);
    expect(column(tilt(col, 'right'), 7)).toBe('RGBYPOCW');
  });

  it('does not mutate its input', () => {
    const before = serialize(start);
    tilt(start, 'right');
    expect(serialize(start)).toBe(before);
  });
});

describe('serialisation', () => {
  it('round-trips through serialize/deserialize and JSON', () => {
    const b = B(['R.G.....', E, '.......W', E, E, 'BY......', E, E]);
    expect(deserialize(serialize(b))).toEqual(b);
    expect(JSON.parse(JSON.stringify(b))).toEqual(b);
  });
});

// Deterministic PRNG (mulberry32) so failures are reproducible.
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomBoard(r: () => number): Board {
  const density = r();
  return Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => (r() < density ? Math.floor(r() * 6) : null)),
  );
}

function colourCounts(b: Board): Map<number, number> {
  const m = new Map<number, number>();
  for (const row of b) for (const c of row) if (c !== null) m.set(c, (m.get(c) ?? 0) + 1);
  return m;
}

describe('property: tilt preserves tiles', () => {
  it('never changes number or colours of tiles (1,000 random boards)', () => {
    const r = rng(20261110);
    for (let i = 0; i < 1000; i++) {
      const b = randomBoard(r);
      const d = DIRECTIONS[i % 4];
      const t = tilt(b, d);
      expect(colourCounts(t), `${serialize(b)} ${d}`).toEqual(colourCounts(b));
      expect(equals(tilt(t, d), t)).toBe(true); // idempotent
    }
  });
});
