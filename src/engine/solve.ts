import { BOXES, candidates, canPlace, COLUMNS, DIGITS, type Grid, PEERS, ROWS } from './grid.ts';
import { type Random, shuffled } from './random.ts';

/** Up to `limit` solutions, by trying every digit on the cell with the fewest left. */
export function findSolutions(grid: Grid, limit: number, random?: Random): Grid[] {
  const found: Grid[] = [];
  if (grid.some((digit, cell) => digit !== 0 && !canPlace(grid, cell, digit))) return found;
  const work = [...grid];

  const search = () => {
    let best = -1;
    let options: number[] = [];
    for (let cell = 0; cell < work.length; cell++) {
      if (work[cell] !== 0) continue;
      const here = candidates(work, cell);
      if (best === -1 || here.length < options.length) {
        best = cell;
        options = here;
      }
      if (options.length <= 1) break;
    }
    if (best === -1) {
      found.push([...work]);
      return;
    }
    for (const digit of random ? shuffled(options, random) : options) {
      work[best] = digit;
      search();
      if (found.length >= limit) break;
    }
    work[best] = 0;
  };

  search();
  return found;
}

export const hasOneSolution = (grid: Grid) => findSolutions(grid, 2).length === 1;

/**
 * How a player can see the next digit, from the easiest to spot to the hardest:
 * `box`: the only place left for a digit in its box. `line`: the same in a row or column.
 * `cell`: the only digit that fits in a cell.
 */
export const SKILLS = ['box', 'line', 'cell'] as const;
export type Skill = (typeof SKILLS)[number];
export type Step = { cell: number; digit: number; skill: Skill };

function onlyPlace(grid: Grid, units: readonly (readonly number[])[], skill: Skill) {
  for (const unit of units) {
    for (const digit of DIGITS) {
      if (unit.some((cell) => grid[cell] === digit)) continue;
      const places = unit.filter((cell) => grid[cell] === 0 && canPlace(grid, cell, digit));
      if (places.length === 1) return { cell: places[0], digit, skill };
    }
  }
  return null;
}

/** The next digit that can be deduced without notes or guesses, no harder than `hardest`. */
export function nextStep(grid: Grid, hardest: Skill = 'cell'): Step | null {
  const inBox = onlyPlace(grid, BOXES, 'box');
  if (inBox || hardest === 'box') return inBox;
  const inLine = onlyPlace(grid, [...ROWS, ...COLUMNS], 'line');
  if (inLine || hardest === 'line') return inLine;
  for (let cell = 0; cell < grid.length; cell++) {
    if (grid[cell] !== 0) continue;
    const options = candidates(grid, cell);
    if (options.length === 1) return { cell, digit: options[0], skill: 'cell' };
  }
  return null;
}

/** Whether a player can finish it one deduction at a time. */
export function solvableBySteps(grid: Grid, hardest: Skill): boolean {
  const work = [...grid];
  while (work.includes(0)) {
    const step = nextStep(work, hardest);
    if (!step) return false;
    work[step.cell] = step.digit;
  }
  return work.every((digit, cell) => PEERS[cell].every((peer) => work[peer] !== digit));
}
