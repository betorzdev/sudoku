import { theme } from '../theme.ts';
import type { Insets, Layout } from './layout.ts';

export type LevelsLayout = ReturnType<typeof layOutLevels>;

const { size, space } = theme;

/** The level choice fills the screen: what the header and the way back leave is for the levels. */
export function layOutLevels({ form, board }: Layout, height: number, insets: Insets) {
  const header = size.questionHeader[form];
  const back = size.backButton[form];
  const gap = space.level[form];
  const aboveBack = space.aboveBack[form];
  const belowBack = space.belowBack[form];
  const gaps = (size.levelShares.length - 1) * gap;
  const free = height - insets.top - insets.bottom - header - gaps - aboveBack - back - belowBack;
  return {
    form,
    width: board,
    header,
    gap,
    levels: size.levelShares.map((share) => share * free),
    aboveBack,
    back,
    belowBack,
  } as const;
}

/** A double tap on "Otro sudoku" would land on what appears under the finger: too soon to be meant. */
const SETTLE_MS = 400;

/** Lets a single tap through, so that nothing is chosen by accident or twice. */
export function oneTap(now: () => number = Date.now) {
  const opened = now();
  let taken = false;
  return () => {
    if (taken || now() - opened < SETTLE_MS) return false;
    taken = true;
    return true;
  };
}
