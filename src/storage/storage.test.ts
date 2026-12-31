import assert from 'node:assert/strict';
import { test } from 'node:test';

import { hint, place, startGame, undo } from '../engine/game.ts';
import { generatePuzzle } from '../engine/generate.ts';
import { seededRandom } from '../engine/random.ts';
import { openCurrentGame } from './currentGame.ts';
import { loadGame, parseGame, saveGame, serializeGame, type Store } from './save.ts';

const puzzle = generatePuzzle('medium', seededRandom(1));
const empties = puzzle.givens.flatMap((digit, cell) => (digit === 0 ? [cell] : []));
const given = puzzle.givens.findIndex((digit) => digit !== 0);
const played = place(place(startGame(puzzle), empties[0], 5), empties[1], 3);

function memoryStore() {
  const writes: string[] = [];
  const store = {
    writes,
    failing: false,
    getItemSync: (): string | null => writes.at(-1) ?? null,
    setItemSync(_key: string, value: string) {
      if (store.failing) throw new Error('disk full');
      writes.push(value);
    },
  };
  return store;
}

test('a saved game comes back as it was', () => {
  const store = memoryStore();
  saveGame(store, played);
  assert.deepEqual(loadGame(store), played);
});

test('nothing saved is no saved game', () => {
  assert.equal(loadGame(memoryStore()), null);
});

test('an unknown version is no saved game', () => {
  assert.equal(parseGame(JSON.stringify({ version: 2, game: played })), null);
  assert.equal(parseGame(JSON.stringify({ game: played })), null);
});

test('corrupt data is no saved game', () => {
  const text = serializeGame(played);
  for (const broken of ['', 'x', 'null', '7', '[]', '{}', '{"version":1}', text.slice(0, -5)]) {
    assert.equal(parseGame(broken), null, broken);
  }
});

test('an incoherent game is no saved game', () => {
  const set = (grid: readonly number[], cell: number, digit: unknown) =>
    grid.map((old, i) => (i === cell ? digit : old));
  const { givens, solution } = puzzle;
  const other = (givens[given] % 9) + 1;
  const broken: Record<string, object> = {
    'no puzzle': { ...played, puzzle: null },
    'no moves': { ...played, moves: undefined },
    'unknown level': { ...played, puzzle: { ...puzzle, level: 'unknown' } },
    'short board': { ...played, board: played.board.slice(1) },
    'digit out of range': { ...played, board: set(played.board, empties[0], 10) },
    'not a digit': { ...played, board: set(played.board, empties[0], '5') },
    'board lost a given': { ...played, board: set(played.board, given, 0) },
    'given unlike the solution': {
      ...played,
      puzzle: { ...puzzle, givens: set(givens, given, other) },
      board: set(played.board, given, other),
    },
    'repeated digit in the solution': {
      ...played,
      puzzle: { ...puzzle, solution: set(solution, empties[0], (solution[empties[0]] % 9) + 1) },
    },
    'empty cell in the solution': {
      ...played,
      puzzle: { ...puzzle, solution: set(solution, empties[0], 0) },
    },
    'move outside the board': { ...played, moves: [{ cell: 81, before: 0 }] },
    'move on a given': { ...played, moves: [{ cell: given, before: 0 }] },
    'move to a non digit': { ...played, moves: [{ cell: empties[0], before: -1 }] },
    'empty move': { ...played, moves: [null] },
  };
  for (const [name, game] of Object.entries(broken)) {
    assert.equal(parseGame(JSON.stringify({ version: 1, game })), null, name);
  }
});

test('a store that cannot be read is no saved game', (t) => {
  t.mock.method(console, 'warn', () => {});
  const store: Store = {
    getItemSync: () => {
      throw new Error('broken database');
    },
    setItemSync: () => {},
  };
  assert.equal(loadGame(store), null);
});

test('with no saved game an easy one starts, and is saved before any move', () => {
  const store = memoryStore();
  const current = openCurrentGame(store);
  assert.equal(current.get().puzzle.level, 'easy');
  assert.deepEqual(openCurrentGame(store).get(), current.get());
  assert.equal(store.writes.length, 1);
});

test('every change is saved at once and in order', () => {
  const store = memoryStore();
  saveGame(store, startGame(puzzle));
  const current = openCurrentGame(store);
  const updates: Parameters<typeof current.change>[0][] = [
    (game) => place(game, empties[0], 5),
    (game) => place(game, empties[1], 3),
    undo,
    (game) => hint(game, empties[2]),
  ];
  for (const update of updates) {
    const next = current.change(update);
    // Already stored when `change` returns: closing the app now loses nothing.
    assert.deepEqual(loadGame(store), next);
  }
  assert.equal(store.writes.length, 1 + updates.length);
  assert.deepEqual(openCurrentGame(store).get(), current.get());
});

test('a change that does nothing is not saved', () => {
  const store = memoryStore();
  saveGame(store, startGame(puzzle));
  openCurrentGame(store).change((game) => place(game, given, 0));
  assert.equal(store.writes.length, 1);
});

test('a failed save does not break play, and the next one catches up', (t) => {
  t.mock.method(console, 'warn', () => {});
  const store = memoryStore();
  saveGame(store, startGame(puzzle));
  const current = openCurrentGame(store);
  store.failing = true;
  assert.equal(current.change((game) => place(game, empties[0], 5)).board[empties[0]], 5);
  store.failing = false;
  current.change((game) => place(game, empties[1], 3));
  assert.deepEqual(loadGame(store), played);
});
