import type { Game } from '../engine/game.ts';
import { LEVELS } from '../engine/generate.ts';
import { canPlace, CELLS } from '../engine/grid.ts';

/** The part of a synchronous key-value store that saving needs. */
export type Store = {
  getItemSync(key: string): string | null;
  setItemSync(key: string, value: string): void;
};

const KEY = 'game';
/** Raise it when the saved shape changes: an older save then counts as none. */
const VERSION = 1;

export const serializeGame = (game: Game) => JSON.stringify({ version: VERSION, game });

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isInRange = (value: unknown, min: number, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

const isGrid = (value: unknown, min: number): value is number[] =>
  Array.isArray(value) && value.length === CELLS && value.every((d) => isInRange(d, min, 9));

function isGame(value: unknown): value is Game {
  if (!isObject(value) || !isObject(value.puzzle) || !Array.isArray(value.moves)) return false;
  const { level, givens, solution } = value.puzzle;
  const { board, moves } = value;
  if (!LEVELS.some((known) => known === level)) return false;
  if (!isGrid(givens, 0) || !isGrid(solution, 1) || !isGrid(board, 0)) return false;
  const coherent = solution.every(
    (digit, cell) =>
      canPlace(solution, cell, digit) &&
      (givens[cell] === 0 || (givens[cell] === digit && board[cell] === digit)),
  );
  return (
    coherent &&
    moves.every(
      (move) =>
        isObject(move) &&
        isInRange(move.cell, 0, CELLS - 1) &&
        givens[move.cell] === 0 &&
        isInRange(move.before, 0, 9),
    )
  );
}

/** Null for anything that isn't a sound saved game of this version. Never throws. */
export function parseGame(text: string | null): Game | null {
  if (text === null) return null;
  try {
    const saved: unknown = JSON.parse(text);
    return isObject(saved) && saved.version === VERSION && isGame(saved.game) ? saved.game : null;
  } catch {
    return null;
  }
}

export function loadGame(store: Store): Game | null {
  try {
    return parseGame(store.getItemSync(KEY));
  } catch (error) {
    console.warn('Could not read the saved game', error);
    return null;
  }
}

/** A failure is swallowed so play goes on; the next save writes the whole game again. */
export function saveGame(store: Store, game: Game): void {
  try {
    store.setItemSync(KEY, serializeGame(game));
  } catch (error) {
    console.warn('Could not save the game', error);
  }
}
