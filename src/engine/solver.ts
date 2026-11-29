import { DIRECTIONS, serialize, tilt, type Board } from './board';

/**
 * Par: the true minimum number of tilts from `start` to `target`, by breadth-first
 * search over board states. Returns `null` if unreachable within `maxDepth` tilts.
 * Tilts preserve tile order per line, so the state space is small in practice.
 */
export function solve(start: Board, target: Board, maxDepth = 30): number | null {
  const goal = serialize(target);
  if (serialize(start) === goal) return 0;
  const seen = new Set<string>([serialize(start)]);
  let frontier: Board[] = [start];
  for (let depth = 1; depth <= maxDepth && frontier.length > 0; depth++) {
    const next: Board[] = [];
    for (const b of frontier) {
      for (const d of DIRECTIONS) {
        const nb = tilt(b, d);
        const key = serialize(nb);
        if (seen.has(key)) continue;
        if (key === goal) return depth;
        seen.add(key);
        next.push(nb);
      }
    }
    frontier = next;
  }
  return null;
}
