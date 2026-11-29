import './style.css';
import type { Board, Direction } from './engine/board';
import { newGame, play, restart, undo } from './engine/game';
import { keyToDirection, swipeToDirection } from './ui/input';
import { renderBoard } from './ui/render';
import { addDays, dateFromQuery, displayLabel, firstPlayableDate, puzzleForDate, puzzleLabel, todayFromQuery, utcDateKey } from './engine/daily';
import { shareText } from './meta/share';
import { helpSeen, markHelpSeen } from './meta/help';
import { currentStreak, loadStats, recordWin, saveStats } from './meta/stats';

export const APP_NAME = 'Tilt';

const byId = (id: string): HTMLElement | null =>
  typeof document === 'undefined' ? null : document.getElementById(id);
const el = byId('board');
const targetEl = byId('target');
const movesEl = byId('moves');
const statusEl = byId('status');
if (el && targetEl && movesEl && statusEl) {
  // Test mode (T-029): ?today= pretends today is another date and never reads or writes stats.
  const testToday = todayFromQuery(location.search);
  const testMode = testToday !== null;
  const today = testToday ?? utcDateKey(new Date());
  if (testMode) {
    const banner = document.createElement('p');
    banner.id = 'test-banner';
    banner.textContent = `Test mode · pretending today is ${today}`;
    document.body.prepend(banner);
    document.body.classList.add('test-mode');
  }
  let puzzle = puzzleForDate(dateFromQuery(location.search, today));
  let game = newGame(puzzle.start, puzzle.target);
  // Restore today's solved state after a reload (T-017). The board shows the solved (target) layout.
  const stored = loadStats();
  if (!testMode && puzzle.date === today && stored.lastDate === today && stored.lastMoves !== null) {
    game = { board: puzzle.target, target: puzzle.target, moves: stored.lastMoves, won: true, history: [] };
  }
  const showPuzzle = (): void => {
    const noEl = byId('puzzle-no');
    const practice = puzzle.date !== today;
    if (noEl) noEl.textContent = displayLabel(puzzle) + (practice ? ' · practice' : '');
    const parEl = byId('par');
    if (parEl) parEl.textContent = String(puzzle.par);
    const next = byId('next-day');
    if (next instanceof HTMLButtonElement) next.disabled = !practice;
    const prev = byId('prev-day');
    if (prev instanceof HTMLButtonElement) prev.disabled = puzzle.date <= firstPlayableDate(today);
    renderBoard(targetEl, puzzle.target);
  };
  // In-memory progress per day for this session, so switching day never discards a game (T-015).
  const saved = new Map<string, typeof game>();
  const goToDay = (dateKey: string): void => {
    saved.set(puzzle.date, game);
    puzzle = puzzleForDate(dateKey);
    game = saved.get(dateKey) ?? newGame(puzzle.start, puzzle.target);
    const url = new URL(location.href);
    if (dateKey === today) url.searchParams.delete('date');
    else url.searchParams.set('date', dateKey);
    history.replaceState(null, '', url);
    showPuzzle();
    render();
    if (game.won) showWin(game.moves);
    announce(`${puzzleLabel(puzzle)}, ${dateKey}${dateKey === today ? ' (today)' : ' (practice)'}. Par ${puzzle.par}.`);
  };
  byId('prev-day')?.addEventListener('click', () => {
    if (puzzle.date > firstPlayableDate(today)) goToDay(addDays(puzzle.date, -1));
  });
  byId('next-day')?.addEventListener('click', () => {
    if (puzzle.date < today) goToDay(addDays(puzzle.date, 1));
  });
  const render = (from?: { prev: Board; dir: Direction }): void => {
    renderBoard(el, game.board, from);
    movesEl.textContent = String(game.moves);
    statusEl.textContent = game.won ? solvedText(game.moves) : '';
    document.body.classList.toggle('won', game.won);
    const winEl = byId('win');
    if (winEl && !game.won) winEl.hidden = true;
    const u = byId('undo');
    const r = byId('restart');
    // history is empty at the start and for a day restored as solved: nothing to undo or restart.
    if (u instanceof HTMLButtonElement) u.disabled = game.history.length === 0;
    if (r instanceof HTMLButtonElement) r.disabled = game.history.length === 0;
  };
  const announce = (text: string): void => {
    const a = byId('announce');
    if (a) a.textContent = text;
  };
  const doUndo = (): void => {
    if (game.history.length === 0) return;
    game = undo(game);
    render();
    announce(`Undid last tilt. ${tiltsText(game.moves)}`);
  };
  const doRestart = (): void => {
    if (game.history.length === 0) return;
    game = restart(game);
    render();
    announce('Restarted. 0 tilts.');
  };
  byId('undo')?.addEventListener('click', doUndo);
  byId('restart')?.addEventListener('click', doRestart);
  const wireShare = (btn: HTMLElement | null, msg: HTMLElement | null, moves: number): void => {
    if (!btn) return;
    btn.onclick = async () => {
      const text = shareText(puzzleLabel(puzzle), moves, puzzle.par);
      try {
        await navigator.clipboard.writeText(text);
        if (msg) msg.textContent = 'Copied!';
      } catch {
        if (msg) msg.textContent = text;
      }
    };
  };
  const fillStats = (prefix: string, stats: ReturnType<typeof loadStats>): void => {
    const set = (id: string, v: number): void => {
      const n = byId(prefix + id);
      if (n) n.textContent = String(v);
    };
    set('played', stats.played);
    set('par', stats.winsAtPar);
    set('streak', currentStreak(stats, today));
  };
  // Stats dialog, reachable on any day (decision T-017, option C).
  const statsDialog = byId('stats-dialog');
  byId('stats-open')?.addEventListener('click', () => {
    if (!(statsDialog instanceof HTMLDialogElement)) return;
    const stats = loadStats();
    fillStats('dlg-', stats);
    // Decision T-040 (B): once today is solved, the dialog also shows today's result + Share.
    const lastMoves = stats.lastMoves;
    const solvedToday = !testMode && puzzle.date === today && stats.lastDate === today && lastMoves !== null;
    const todayEl = byId('dlg-today');
    if (todayEl) todayEl.hidden = !solvedToday;
    if (solvedToday) {
      const res = byId('dlg-result');
      if (res) res.textContent = `Today: solved in ${lastMoves} ${lastMoves === 1 ? 'tilt' : 'tilts'}, par ${puzzle.par}.`;
      const msg = byId('dlg-share-msg');
      if (msg) msg.textContent = '';
      wireShare(byId('dlg-share'), msg, lastMoves);
    }
    statsDialog.showModal();
  });
  byId('stats-close')?.addEventListener('click', () => {
    if (statsDialog instanceof HTMLDialogElement) statsDialog.close();
  });
  // How to play (T-030): shown on the first visit, reopenable from "?".
  const helpDialog = byId('help-dialog');
  const openHelp = (): void => {
    if (helpDialog instanceof HTMLDialogElement && !helpDialog.open) helpDialog.showModal();
  };
  byId('help-open')?.addEventListener('click', openHelp);
  byId('help-close')?.addEventListener('click', () => {
    if (helpDialog instanceof HTMLDialogElement) helpDialog.close();
  });
  const anyDialogOpen = (): boolean =>
    [statsDialog, helpDialog].some((d) => d instanceof HTMLDialogElement && d.open);
  const move = (d: Direction): void => {
    const prev = game.board;
    const wasWon = game.won;
    const before = game;
    game = play(game, d);
    if (game === before && !wasWon) {
      // No tile moved (decision T-028): no move counted; bump the board and say so.
      el.classList.remove('bump');
      void el.offsetWidth; // restart the animation on repeated presses
      el.classList.add('bump');
      // T-053: player-facing copy says "tilts"/"slides", never "moves" (owner decision).
      announce('Nothing slides');
      return;
    }
    render({ prev, dir: d });
    if (game.won && !wasWon) showWin(game.moves);
    const announceEl = byId('announce');
    if (announceEl) {
      const n = game.moves;
      announceEl.textContent = game.won
        ? `Tilted ${d}. ${solvedText(n)}`
        : `Tilted ${d}. ${n} ${n === 1 ? 'tilt' : 'tilts'}.`;
    }
  };
  const showWin = (moves: number): void => {
    // recordWin ignores repeat wins on the same date, so undo-then-rewin is not counted twice.
    // Only today's puzzle counts; any other day is practice and never touches stored stats.
    let stats = loadStats();
    if (puzzle.date === today && !testMode) {
      stats = recordWin(stats, puzzle.date, moves, puzzle.par);
      saveStats(stats);
    }
    fillStats('stat-', stats);
    const winEl = byId('win');
    if (winEl) winEl.hidden = false;
    wireShare(byId('share'), byId('share-msg'), moves);
  };
  el.focus();
  showPuzzle();
  render();
  if (game.won) showWin(game.moves);

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (anyDialogOpen()) return;
    const k = e.key.toLowerCase();
    if (k === 'z' || k === 'backspace') {
      e.preventDefault();
      doUndo();
      return;
    }
    if (k === 'r') {
      e.preventDefault();
      doRestart();
      return;
    }
    const d = keyToDirection(e.key);
    // Decision T-022 (C): arrows do nothing while a button has focus, so a following Enter can't misfire.
    if (d && e.target instanceof HTMLButtonElement) return;
    if (d) {
      e.preventDefault();
      move(d);
    }
  });

  // Decision T-022 (C): after a mouse/touch click on a button, hand focus back to the board.
  // Keyboard activation (detail === 0) keeps focus where the Tab user put it.
  document.addEventListener('click', (e) => {
    if (e.detail === 0) return;
    if (!(e.target instanceof Element) || !e.target.closest('button')) return;
    if (anyDialogOpen()) return;
    el.focus();
  });
  statsDialog?.addEventListener('close', () => el.focus());
  helpDialog?.addEventListener('close', () => {
    markHelpSeen();
    el.focus();
  });
  if (!helpSeen()) openHelp();

  // Decision T-058 (B): when the UTC day changes in an open tab, keep the current game (it still counts
  // for its own day) and show a notice whose button loads the new day's puzzle.
  // A timer covers a visible tab; visibilitychange/focus cover a tab whose timers were suspended while hidden.
  if (!testMode) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const checkDay = (): void => {
      clearTimeout(timer);
      const now = new Date();
      if (utcDateKey(now) !== today) {
        document.removeEventListener('visibilitychange', checkDay);
        window.removeEventListener('focus', checkDay);
        const notice = byId('new-day');
        if (notice && notice.hidden) {
          notice.hidden = false;
          document.body.classList.add('new-day');
        }
        return;
      }
      const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
      timer = setTimeout(checkDay, midnight - now.getTime() + 1000);
    };
    byId('new-day-go')?.addEventListener('click', () => {
      const url = new URL(location.href);
      url.searchParams.delete('date');
      location.assign(url);
    });
    document.addEventListener('visibilitychange', checkDay);
    window.addEventListener('focus', checkDay);
    checkDay();
  }

  let start: { x: number; y: number } | null = null;
  el.addEventListener('pointerdown', (e) => {
    start = { x: e.clientX, y: e.clientY };
  });
  el.addEventListener('pointerup', (e) => {
    if (!start) return;
    const d = swipeToDirection(e.clientX - start.x, e.clientY - start.y);
    start = null;
    if (d) move(d);
  });
  el.addEventListener('pointercancel', () => {
    start = null;
  });
}

function tiltsText(n: number): string {
  return `${n} ${n === 1 ? 'tilt' : 'tilts'}.`;
}

function solvedText(n: number): string {
  return `Solved in ${n} ${n === 1 ? 'tilt' : 'tilts'}!`;
}
