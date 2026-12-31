/** 81 digits, row by row. 0 is an empty cell. */
export type Grid = readonly number[];

export const CELLS = 81;
export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const nine = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export const rowOf = (cell: number) => Math.floor(cell / 9);
export const columnOf = (cell: number) => cell % 9;
export const boxOf = (cell: number) =>
  Math.floor(rowOf(cell) / 3) * 3 + Math.floor(columnOf(cell) / 3);

export const ROWS = nine.map((row) => nine.map((i) => row * 9 + i));
export const COLUMNS = nine.map((column) => nine.map((i) => i * 9 + column));
export const BOXES = nine.map((box) =>
  nine.map((i) => (Math.floor(box / 3) * 3 + Math.floor(i / 3)) * 9 + (box % 3) * 3 + (i % 3)),
);

/** For each cell, the 20 others that share its row, column or box. */
export const PEERS: readonly (readonly number[])[] = Array.from({ length: CELLS }, (_, cell) => {
  const seen = new Set([...ROWS[rowOf(cell)], ...COLUMNS[columnOf(cell)], ...BOXES[boxOf(cell)]]);
  seen.delete(cell);
  return [...seen];
});

export const canPlace = (grid: Grid, cell: number, digit: number) =>
  PEERS[cell].every((peer) => grid[peer] !== digit);

export const candidates = (grid: Grid, cell: number) =>
  DIGITS.filter((digit) => canPlace(grid, cell, digit));

/** Reads 81 characters; 0 or a dot is an empty cell. */
export function parseGrid(text: string): Grid {
  if (!/^[0-9.]{81}$/.test(text)) throw new Error('A grid is 81 digits or dots');
  return [...text].map((char) => (char === '.' ? 0 : Number(char)));
}
