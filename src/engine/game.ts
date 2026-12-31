import type { Puzzle } from './generate.ts';
import { DIGITS, type Grid, PEERS } from './grid.ts';
import { nextStep } from './solve.ts';

/** Plain data, so it can be saved as JSON after every move. */
export type Game = {
  puzzle: Puzzle;
  board: Grid;
  /** What each move replaced, oldest first. */
  moves: readonly { cell: number; before: number }[];
};

export const startGame = (puzzle: Puzzle): Game => ({ puzzle, board: puzzle.givens, moves: [] });

export const isGiven = (game: Game, cell: number) => game.puzzle.givens[cell] !== 0;

/** Writes a digit, or empties the cell with 0. A given never changes. */
export function place(game: Game, cell: number, digit: number): Game {
  if (isGiven(game, cell) || game.board[cell] === digit) return game;
  return {
    ...game,
    board: game.board.map((old, i) => (i === cell ? digit : old)),
    moves: [...game.moves, { cell, before: game.board[cell] }],
  };
}

export function undo(game: Game): Game {
  const last = game.moves.at(-1);
  if (!last) return game;
  return {
    ...game,
    board: game.board.map((old, i) => (i === last.cell ? last.before : old)),
    moves: game.moves.slice(0, -1),
  };
}

/**
 * The cell a hint fills: the selected one if it isn't right yet, otherwise the easiest to deduce,
 * otherwise a wrong one. Null when the board is finished.
 */
export function hintCell(game: Game, selected: number | null): number | null {
  const { board, puzzle } = game;
  const isRight = (cell: number) => board[cell] === puzzle.solution[cell];
  if (selected !== null && !isRight(selected)) return selected;
  const wrong = board.findIndex((digit, cell) => digit !== 0 && !isRight(cell));
  if (wrong !== -1 && !board.includes(0)) return wrong;
  const rightOnly = board.map((digit, cell) => (isRight(cell) ? digit : 0));
  return nextStep(rightOnly)?.cell ?? null;
}

export function hint(game: Game, selected: number | null): Game {
  const cell = hintCell(game, selected);
  return cell === null ? game : place(game, cell, game.puzzle.solution[cell]);
}

/** Every cell whose digit is repeated in its row, column or box. */
export const conflicts = (board: Grid): number[] =>
  board.flatMap((digit, cell) =>
    digit !== 0 && PEERS[cell].some((peer) => board[peer] === digit) ? [cell] : [],
  );

/** The digits whose nine cells are right. A wrong one doesn't count. */
export const finishedDigits = ({ board, puzzle }: Game): number[] =>
  DIGITS.filter((digit) => puzzle.solution.every((s, cell) => s !== digit || board[cell] === s));

export const isFinished = (game: Game) =>
  game.board.every((digit, cell) => digit === game.puzzle.solution[cell]);
