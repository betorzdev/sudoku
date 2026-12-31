import { CELLS, type Grid } from './grid.ts';
import { type Random, shuffled } from './random.ts';
import { findSolutions, type Skill, solvableBySteps } from './solve.ts';

export const LEVELS = ['easy', 'medium', 'hard', 'expert'] as const;
export type Level = (typeof LEVELS)[number];
export type Puzzle = { level: Level; givens: Grid; solution: Grid };

/** No level asks for notes or guesses, not even the expert one. */
export const LEVEL_RULES: Record<Level, { givens: number; hardest: Skill }> = {
  easy: { givens: 44, hardest: 'box' },
  medium: { givens: 36, hardest: 'line' },
  hard: { givens: 30, hardest: 'cell' },
  expert: { givens: 26, hardest: 'cell' },
};

/**
 * Empties a full board in pairs, half a turn apart, while it can still be deduced step by step.
 * Every step is forced, so what comes out has exactly one solution.
 */
export function generatePuzzle(level: Level, random: Random = Math.random): Puzzle {
  const { givens: target, hardest } = LEVEL_RULES[level];
  const cells = Array.from({ length: CELLS }, (_, cell) => cell);
  for (;;) {
    const [solution] = findSolutions(new Array<number>(CELLS).fill(0), 1, random);
    let givens = solution;
    let left = CELLS;
    for (const cell of shuffled(cells, random)) {
      if (givens[cell] === 0) continue;
      const pair = new Set([cell, CELLS - 1 - cell]);
      if (left - pair.size < target) continue;
      const fewer = givens.map((digit, i) => (pair.has(i) ? 0 : digit));
      if (!solvableBySteps(fewer, hardest)) continue;
      givens = fewer;
      left -= pair.size;
    }
    // The centre cell has no partner, so one given over the target is fine.
    if (left <= target + 1) return { level, givens, solution };
  }
}
