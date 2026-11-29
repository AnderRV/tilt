import { equals, tilt, type Board, type Direction } from './board';

/** Game state. Win rule (decision T-004, option A): exact colours in every cell. */
export interface Game {
  readonly board: Board;
  readonly target: Board;
  readonly moves: number;
  readonly won: boolean;
  /** Boards before each tilt of the current line of play; history.length === moves. */
  readonly history: readonly Board[];
}

export function isSolved(board: Board, target: Board): boolean {
  return equals(board, target);
}

export function newGame(board: Board, target: Board): Game {
  return { board, target, moves: 0, won: isSolved(board, target), history: [] };
}

/**
 * Apply one tilt. A tilt that moves no tile is a no-op (decision T-028): it returns the same
 * game, adding no move and no undo step. No moves are accepted once won.
 */
export function play(game: Game, direction: Direction): Game {
  if (game.won) return game;
  const board = tilt(game.board, direction);
  if (equals(board, game.board)) return game;
  return {
    ...game,
    board,
    moves: game.moves + 1,
    won: isSolved(board, game.target),
    history: [...game.history, game.board],
  };
}

/** Revert the last tilt. At the start position this returns the game unchanged. */
export function undo(game: Game): Game {
  const prev = game.history[game.history.length - 1];
  if (!prev) return game;
  return {
    ...game,
    board: prev,
    moves: game.moves - 1,
    won: isSolved(prev, game.target),
    history: game.history.slice(0, -1),
  };
}

/** Return to the start position with 0 moves. */
export function restart(game: Game): Game {
  return newGame(game.history[0] ?? game.board, game.target);
}
