const KEY = 'tilt.help.seen.v1';

/** True once the player has closed the How to play dialog. Without storage, always false. */
export function helpSeen(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function markHelpSeen(): void {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    // No storage (private mode, blocked): the dialog just shows again next visit.
  }
}
