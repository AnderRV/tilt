/** Share text for a solved puzzle, e.g. "Tilt #12 — 6 tilts (par 5)" + an emoji row. */
export function shareText(label: string, moves: number, par: number): string {
  const head = `${label} — ${moves} ${moves === 1 ? 'tilt' : 'tilts'} (par ${par})`;
  // One square per move: green up to par, orange for each move over par.
  const row = '🟩'.repeat(Math.min(moves, par)) + '🟧'.repeat(Math.max(0, moves - par));
  return `${head}\n${row}`;
}
