import { finishedDigits, type Game, isFinished, isGiven } from '../engine/game.ts';
import { boxOf, columnOf, PEERS, rowOf } from '../engine/grid.ts';
import { strings } from '../strings.ts';

/** `related` shares row, column or box with the chosen cell; `same` holds its digit. */
export type Mark = 'none' | 'related' | 'same' | 'selected';
export type CellView = { digit: number; given: boolean; wrong: boolean; mark: Mark };
/** What the last tap did, when the board alone doesn't say it. */
export type Note = 'fixed' | 'hint' | { finishedDigit: number } | null;

const isWrong = (game: Game, cell: number) =>
  game.board[cell] !== 0 && game.board[cell] !== game.puzzle.solution[cell];

function markOf(game: Game, selected: number | null, cell: number): Mark {
  // A finished board has nothing chosen: every other box is tinted instead.
  if (isFinished(game)) return boxOf(cell) % 2 === 1 ? 'related' : 'none';
  if (selected === null) return 'none';
  if (cell === selected) return 'selected';
  if (game.board[cell] !== 0 && game.board[cell] === game.board[selected]) return 'same';
  return PEERS[selected].includes(cell) ? 'related' : 'none';
}

export const viewCells = (game: Game, selected: number | null): CellView[] =>
  game.board.map((digit, cell) => ({
    digit,
    given: isGiven(game, cell),
    wrong: isWrong(game, cell),
    mark: markOf(game, selected, cell),
  }));

/**
 * Why a key writes nothing in the chosen cell, or null if it does. That its digit is finished comes
 * first, whatever is chosen: it is about the key she has just tapped. Erasing is digit 0.
 */
export function refusal(game: Game, selected: number | null, digit: number): Note {
  if (finishedDigits(game).includes(digit)) return { finishedDigit: digit };
  return selected !== null && isGiven(game, selected) ? 'fixed' : null;
}

/** The line above the board, or null when there is nothing to say. */
export function messageFor(game: Game, selected: number | null, note: Note): string | null {
  if (isFinished(game)) return null;
  if (note === 'fixed') return strings.fixedDigit;
  if (note !== null && note !== 'hint') return strings.finishedDigit(note.finishedDigit);
  if (selected !== null && note === 'hint') return strings.hinted(game.board[selected]);
  if (selected !== null && isWrong(game, selected)) return strings.wrongDigit(game.board[selected]);
  if (!game.board.includes(0)) {
    return strings.wrongLeft(game.board.filter((_, cell) => isWrong(game, cell)).length);
  }
  return selected === null ? strings.pickCell : null;
}

/** What a screen reader says for a cell. */
export function cellLabel(cell: number, { digit, given, wrong }: Omit<CellView, 'mark'>): string {
  const parts = [strings.cell(rowOf(cell) + 1, columnOf(cell) + 1)];
  parts.push(digit === 0 ? strings.cellEmpty : String(digit));
  if (given) parts.push(strings.cellFixed);
  if (wrong) parts.push(strings.cellWrong);
  return parts.join(', ');
}
