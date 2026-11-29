/** Board size (8×8). */
export const SIZE = 8;

/** A tile colour, as a small integer (0..n). `null` is an empty cell. */
export type Cell = number | null;

/** Row-major, `cells[row][col]`, row 0 is the top. Plain JSON-serialisable data. */
export type Board = readonly (readonly Cell[])[];

export type Direction = 'up' | 'down' | 'left' | 'right';
export const DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'];

const PALETTE = 'RGBYPOCW';

export function emptyBoard(): Board {
  return Array.from({ length: SIZE }, () => Array<Cell>(SIZE).fill(null));
}

/** Parse rows like "R..G....": '.' is empty, other chars map via `palette` (index = colour). */
export function fromStrings(rows: readonly string[], palette = PALETTE): Board {
  if (rows.length !== SIZE) throw new Error(`expected ${SIZE} rows`);
  return rows.map((r) => {
    if (r.length !== SIZE) throw new Error(`expected ${SIZE} cols: ${r}`);
    return [...r].map((ch) => {
      if (ch === '.') return null;
      const i = palette.indexOf(ch);
      if (i < 0) throw new Error(`unknown tile ${ch}`);
      return i;
    });
  });
}

export function toStrings(board: Board, palette = PALETTE): string[] {
  return board.map((r) => r.map((c) => (c === null ? '.' : palette[c])).join(''));
}

/** Compact, stable key for hashing/dedup (e.g. by the solver). Colours 0..35. */
export function serialize(board: Board): string {
  return board.map((r) => r.map((c) => (c === null ? '.' : c.toString(36))).join('')).join('/');
}

export function deserialize(key: string): Board {
  return key.split('/').map((r) => [...r].map((ch) => (ch === '.' ? null : parseInt(ch, 36))));
}

export function equals(a: Board, b: Board): boolean {
  return serialize(a) === serialize(b);
}

/** Slide every tile in `direction` until it hits a wall or another tile. Pure. */
export function tilt(board: Board, direction: Direction): Board {
  const out: Cell[][] = Array.from({ length: SIZE }, () => Array<Cell>(SIZE).fill(null));
  for (let line = 0; line < SIZE; line++) {
    let next = 0;
    for (let k = 0; k < SIZE; k++) {
      const [r, c] = coord(direction, line, k);
      const v = board[r][c];
      if (v === null) continue;
      const [tr, tc] = coord(direction, line, next++);
      out[tr][tc] = v;
    }
  }
  return out;
}

/** k-th cell of `line`, counting from the wall tiles slide toward. */
function coord(d: Direction, line: number, k: number): [number, number] {
  switch (d) {
    case 'left':
      return [line, k];
    case 'right':
      return [line, SIZE - 1 - k];
    case 'up':
      return [k, line];
    case 'down':
      return [SIZE - 1 - k, line];
  }
}
