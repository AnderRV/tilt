import { fromStrings, tilt, type Board, type Direction } from '../engine/board';

/** Hard-coded starting board until daily generation exists. */
export const START: Board = fromStrings([
  'R..G....',
  '..B...Y.',
  '.P......',
  '....O..R',
  'G.......',
  '...Y..B.',
  '.C....W.',
  'B..R...G',
]);

/** Hard-coded solution until generation exists; the target is reachable by construction. */
export const SOLUTION: readonly Direction[] = ['left', 'up', 'right'];

export const TARGET: Board = SOLUTION.reduce(tilt, START);
