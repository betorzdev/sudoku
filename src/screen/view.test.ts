import assert from 'node:assert/strict';
import { test } from 'node:test';

import { place, startGame } from '../engine/game.ts';
import { generatePuzzle } from '../engine/generate.ts';
import { boxOf, columnOf, rowOf } from '../engine/grid.ts';
import { seededRandom } from '../engine/random.ts';
import { cellLabel, messageFor, refusal, viewCells } from './view.ts';

const puzzle = generatePuzzle('easy', seededRandom(1));
const { givens, solution } = puzzle;
const fresh = startGame(puzzle);
const empties = givens.flatMap((digit, cell) => (digit === 0 ? [cell] : []));
const [empty] = empties;
const given = givens.findIndex((digit) => digit !== 0);
const wrongDigit = (cell: number) => (solution[cell] % 9) + 1;
const fill = (cells: number[]) =>
  cells.reduce((game, cell) => place(game, cell, solution[cell]), fresh);

test('with nothing chosen no cell is marked', () => {
  assert.ok(viewCells(fresh, null).every(({ mark }) => mark === 'none'));
});

test('the chosen cell marks its row, column and box, and the equal digits', () => {
  viewCells(fresh, given).forEach(({ mark }, cell) => {
    const shares =
      rowOf(cell) === rowOf(given) ||
      columnOf(cell) === columnOf(given) ||
      boxOf(cell) === boxOf(given);
    const expected =
      cell === given
        ? 'selected'
        : givens[cell] === givens[given]
          ? 'same'
          : shares
            ? 'related'
            : 'none';
    assert.equal(mark, expected, `cell ${cell}`);
  });
});

test('an empty chosen cell does not match the other empty ones', () => {
  assert.ok(viewCells(fresh, empty).every(({ mark }) => mark !== 'same'));
});

test('a digit is wrong when it is not the solution, repeated or not', () => {
  const game = place(place(fresh, empty, wrongDigit(empty)), empties[1], solution[empties[1]]);
  const wrong = viewCells(game, null).flatMap((view, cell) => (view.wrong ? [cell] : []));
  assert.deepEqual(wrong, [empty]);
});

test('a finished board marks whole boxes, whatever was chosen', () => {
  const cells = viewCells(fill(empties), empty);
  cells.forEach(({ mark }, cell) =>
    assert.equal(mark, boxOf(cell) % 2 === 1 ? 'related' : 'none', `cell ${cell}`),
  );
});

test('the line says what to do, what is wrong and what just happened', () => {
  const wrong = place(fresh, empty, wrongDigit(empty));
  const full = place(fill(empties), empty, wrongDigit(empty));
  assert.equal(messageFor(fresh, null, null), 'Toca una casilla');
  assert.equal(messageFor(fresh, empty, null), null);
  assert.equal(messageFor(wrong, empty, null), `El ${wrongDigit(empty)} no va aquí`);
  assert.equal(messageFor(wrong, given, null), null);
  assert.equal(messageFor(fresh, given, 'fixed'), 'Este número es fijo');
  assert.equal(messageFor(fill([empty]), empty, 'hint'), `Aquí va un ${solution[empty]}`);
  assert.equal(messageFor(full, given, null), 'Hay un número mal');
  assert.equal(
    messageFor(place(full, empties[1], wrongDigit(empties[1])), null, null),
    'Hay 2 números mal',
  );
  assert.equal(messageFor(fill(empties), empty, 'hint'), null);
});

test('a finished digit is not written again, whatever cell is chosen', () => {
  const digit = solution[empty];
  const nine = fill(empties.filter((cell) => solution[cell] === digit));
  const other = empties.find((cell) => solution[cell] !== digit)!;
  const wrong = place(nine, other, wrongDigit(other));
  for (const [game, selected] of [
    [nine, null],
    [nine, given],
    [nine, empty],
    [nine, other],
    [wrong, other],
  ] as const) {
    const note = refusal(game, selected, digit);
    assert.deepEqual(note, { finishedDigit: digit });
    assert.equal(messageFor(game, selected, note), `El ${digit} ya está`);
  }
});

test('any other digit is written, except over a fixed one', () => {
  assert.equal(refusal(fresh, null, solution[empty]), null);
  assert.equal(refusal(fresh, empty, solution[empty]), null);
  assert.equal(refusal(fresh, given, solution[empty]), 'fixed');
  assert.equal(refusal(fresh, given, 0), 'fixed');
  assert.equal(refusal(fresh, empty, 0), null);
});

test('a cell is read with its place, its digit and what is special about it', () => {
  assert.equal(cellLabel(0, { digit: 8, given: true, wrong: false }), 'Fila 1, columna 1, 8, fijo');
  assert.equal(cellLabel(80, { digit: 0, given: false, wrong: false }), 'Fila 9, columna 9, vacía');
  assert.equal(cellLabel(13, { digit: 5, given: false, wrong: false }), 'Fila 2, columna 5, 5');
  assert.equal(
    cellLabel(13, { digit: 5, given: false, wrong: true }),
    'Fila 2, columna 5, 5, no va aquí',
  );
});
