import { describe, expect, it } from 'vitest';
import { fromStrings, tilt } from '../src/engine/board';
import { newGame, play, restart, undo } from '../src/engine/game';

const E = '........';
const board = fromStrings(['R.......', E, '...G....', E, E, E, E, '.......B']);
const target = fromStrings(['RGB.....', E, E, E, E, E, E, E]);
const dirs = ['right', 'down', 'left', 'up', 'right'] as const;

describe('undo and restart', () => {
  it('undo after N moves returns the exact previous board', () => {
    let g = newGame(board, target);
    const boards = [g.board];
    for (const d of dirs) {
      g = play(g, d);
      boards.push(g.board);
    }
    for (let i = dirs.length - 1; i >= 0; i--) {
      g = undo(g);
      expect(g.board).toEqual(boards[i]);
      expect(g.moves).toBe(i);
    }
  });
  it('undo at the start does nothing', () => {
    const g = newGame(board, target);
    expect(undo(g)).toBe(g);
  });
  it('restart returns the start board and 0 moves', () => {
    let g = newGame(board, target);
    for (const d of dirs) g = play(g, d);
    g = restart(g);
    expect(g.board).toEqual(board);
    expect(g.moves).toBe(0);
    expect(g.history).toEqual([]);
  });
  it('undo after a win clears the win', () => {
    const w = play(newGame(tilt(target, 'down'), target), 'up');
    expect(w.won).toBe(true);
    expect(undo(w).won).toBe(false);
  });
});
