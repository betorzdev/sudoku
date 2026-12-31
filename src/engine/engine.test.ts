import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  conflicts,
  finishedDigits,
  hint,
  hintCell,
  isFinished,
  place,
  startGame,
  undo,
} from './game.ts';
import { generatePuzzle, LEVEL_RULES, LEVELS } from './generate.ts';
import { parseGrid, PEERS } from './grid.ts';
import { seededRandom } from './random.ts';
import { findSolutions, hasOneSolution, solvableBySteps } from './solve.ts';

const KNOWN = parseGrid(
  '530070000600195000098000060800060003400803001700020006060000280000419005000080079',
);
const KNOWN_SOLUTION = parseGrid(
  '534678912672195348198342567859761423426853791713924856961537284287419635345286179',
);

const puzzle = generatePuzzle('easy', seededRandom(1));
const empties = puzzle.givens.flatMap((digit, cell) => (digit === 0 ? [cell] : []));

test('every cell has 20 peers', () => {
  assert.ok(PEERS.every((peers) => peers.length === 20));
});

test('solves a known puzzle', () => {
  assert.deepEqual(findSolutions(KNOWN, 2), [KNOWN_SOLUTION]);
});

test('tells apart none, one and several solutions', () => {
  assert.equal(hasOneSolution(KNOWN), true);
  assert.equal(hasOneSolution(parseGrid('.'.repeat(81))), false);
  assert.equal(hasOneSolution(parseGrid('55' + '.'.repeat(79))), false);
});

for (const level of LEVELS) {
  test(`${level}: 100 puzzles with exactly one solution, no notes or guesses needed`, () => {
    const { givens: target, hardest } = LEVEL_RULES[level];
    for (let seed = 0; seed < 100; seed++) {
      const { givens, solution } = generatePuzzle(level, seededRandom(seed));
      // The brute-force solver checks the generator, which relies on deduction alone.
      assert.deepEqual(findSolutions(givens, 2), [solution], `seed ${seed}`);
      assert.ok(solvableBySteps(givens, hardest), `seed ${seed}`);
      const count = givens.filter((digit) => digit !== 0).length;
      assert.ok(count === target || count === target + 1, `seed ${seed}: ${count} givens`);
    }
  });
}

test('the same seed gives the same puzzle', () => {
  assert.deepEqual(generatePuzzle('easy', seededRandom(1)), puzzle);
});

test('a given cannot be changed', () => {
  const game = startGame(puzzle);
  const given = puzzle.givens.findIndex((digit) => digit !== 0);
  assert.equal(place(game, given, 0), game);
});

test('undo walks back every move, erasing included', () => {
  const start = startGame(puzzle);
  const written = place(start, empties[0], 5);
  const erased = place(written, empties[0], 0);
  assert.deepEqual(undo(erased), written);
  assert.deepEqual(undo(undo(erased)), start);
  assert.equal(undo(start), start);
});

test('a repeated digit marks both cells', () => {
  const [cell] = empties;
  const peer = PEERS[cell].find((other) => puzzle.givens[other] !== 0)!;
  const marked = conflicts(place(startGame(puzzle), cell, puzzle.givens[peer]).board);
  assert.ok(marked.includes(cell) && marked.includes(peer));
  assert.deepEqual(conflicts(puzzle.solution), []);
});

test('a hint corrects the selected cell', () => {
  const [cell] = empties;
  const wrong = (puzzle.solution[cell] % 9) + 1;
  const game = hint(place(startGame(puzzle), cell, wrong), cell);
  assert.equal(game.board[cell], puzzle.solution[cell]);
});

test('hints alone finish any board, even one full of mistakes', () => {
  let game = startGame(puzzle);
  for (const cell of empties) game = place(game, cell, (puzzle.solution[cell] % 9) + 1);
  for (let i = 0; i < empties.length; i++) game = hint(game, null);
  assert.ok(isFinished(game));
  assert.equal(hintCell(game, null), null);
});

test('a digit is finished with its nine right, and only then', () => {
  const digit = puzzle.solution[empties[0]];
  const isDone = (game: Parameters<typeof finishedDigits>[0]) =>
    finishedDigits(game).includes(digit);
  const [last, ...rest] = empties.filter((cell) => puzzle.solution[cell] === digit);
  const eight = rest.reduce((game, cell) => place(game, cell, digit), startGame(puzzle));
  assert.equal(isDone(eight), false);

  const elsewhere = empties.find((cell) => puzzle.solution[cell] !== digit)!;
  const eightAndWrong = place(eight, elsewhere, digit);
  assert.equal(eightAndWrong.board.filter((d) => d === digit).length, 9);
  assert.equal(isDone(eightAndWrong), false);

  const nine = place(eight, last, digit);
  assert.equal(isDone(nine), true);
  assert.equal(isDone(hint(eight, last)), true, 'a hint finishes it too');
  assert.equal(isDone(undo(nine)), false);
  assert.equal(isDone(place(nine, last, 0)), false, 'erased');
  assert.equal(isDone(place(eightAndWrong, last, digit)), true, 'nine right, one more wrong');
});

test('a finished board has its nine digits finished', () => {
  const done = empties.reduce((g, cell) => place(g, cell, puzzle.solution[cell]), startGame(puzzle));
  assert.deepEqual(finishedDigits(done), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
});

test('a game survives being saved', () => {
  const game = place(startGame(puzzle), empties[0], 5);
  assert.deepEqual(JSON.parse(JSON.stringify(game)), game);
});
