import { SIZE, type Board, type Direction } from '../engine/board';

/**
 * For each tile in `next`, how many cells it travelled from `prev` when tilted in `dir`
 * (positive = came from a higher row/column index). Tilting keeps tile order within each
 * row/column, so the k-th tile of a line in `next` is the k-th tile of that line in `prev`.
 */
export function slideOffsets(prev: Board, next: Board, dir: Direction): number[][] {
  const out = Array.from({ length: SIZE }, () => Array<number>(SIZE).fill(0));
  const horizontal = dir === 'left' || dir === 'right';
  const reversed = dir === 'right' || dir === 'down';
  const idx = Array.from({ length: SIZE }, (_, i) => (reversed ? SIZE - 1 - i : i));
  for (let line = 0; line < SIZE; line++) {
    const at = (b: Board, i: number) => (horizontal ? b[line][i] : b[i][line]);
    const from = idx.filter((i) => at(prev, i) !== null);
    const to = idx.filter((i) => at(next, i) !== null);
    to.forEach((i, k) => {
      const d = from[k] === undefined ? 0 : from[k] - i;
      if (horizontal) out[line][i] = d;
      else out[i][line] = d;
    });
  }
  return out;
}

/** One distinct symbol per tile colour, so tiles never rely on colour alone. */
export const SYMBOLS = ['●', '▲', '■', '◆', '★', '✚', '♥', '○'] as const;

export function renderBoard(
  el: HTMLElement,
  board: Board,
  from?: { prev: Board; dir: Direction },
): void {
  const off = from ? slideOffsets(from.prev, board, from.dir) : null;
  const horizontal = from?.dir === 'left' || from?.dir === 'right';
  el.replaceChildren();
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const cell = document.createElement('div');
      const v = board[r][c];
      cell.className = v === null ? 'cell' : `cell tile c${v}`;
      if (v !== null) {
        cell.dataset.color = String(v);
        const sym = document.createElement('span');
        sym.className = 'sym';
        sym.setAttribute('aria-hidden', 'true');
        sym.textContent = SYMBOLS[v] ?? '';
        cell.append(sym);
        const d = off ? off[r][c] : 0;
        if (d !== 0) {
          cell.classList.add('slide');
          cell.style.setProperty('--dx', String(horizontal ? d : 0));
          cell.style.setProperty('--dy', String(horizontal ? 0 : d));
        }
      }
      el.append(cell);
    }
  }
}
