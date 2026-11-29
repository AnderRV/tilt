import { describe, expect, it } from 'vitest';
import { fromStrings, tilt } from '../src/engine/board';
import { isSolved, newGame, play } from '../src/engine/game';
import { SOLUTION, START, TARGET } from '../src/ui/start';

const E = '........';
const board = fromStrings(['R.......', E, '...G....', E, E, E, E, '.......B']);
const target = fromStrings(['RGB.....', E, E, E, E, E, E, E]);

describe('game', () => {
  it('a tilt that moves nothing returns the same moves, history and board', () => {
    const g = play(newGame(board, target), 'right');
    const again = play(g, 'right');
    expect(again.moves).toBe(g.moves);
    expect(again.history).toBe(g.history);
    expect(again.board).toBe(g.board);
  });

  it('detects the win on the last move and not before', () => {
    let g = newGame(board, target);
    expect(g.won).toBe(false);
    g = play(g, 'up');
    expect(g).toMatchObject({ moves: 1, won: false });
    g = play(g, 'left');
    expect(g).toMatchObject({ moves: 2, won: true });
  });

  it('requires exact colours, not just the shape', () => {
    const swapped = fromStrings(['BGR.....', E, E, E, E, E, E, E]);
    expect(isSolved(swapped, target)).toBe(false);
    const g = play(play(newGame(board, swapped), 'up'), 'left');
    expect(g.won).toBe(false);
  });

  it('ignores moves after the win', () => {
    const g = play(play(play(newGame(board, target), 'up'), 'left'), 'down');
    expect(g).toMatchObject({ moves: 2, won: true });
    expect(g.board).toEqual(target);
  });

  it('hard-coded puzzle: SOLUTION wins exactly on its last move', () => {
    let g = newGame(START, TARGET);
    SOLUTION.forEach((d, i) => {
      g = play(g, d);
      expect(g.won).toBe(i === SOLUTION.length - 1);
    });
    expect(g.moves).toBe(SOLUTION.length);
    expect(TARGET).toEqual(SOLUTION.reduce(tilt, START));
  });
});
