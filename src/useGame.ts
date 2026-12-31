import { useEffect, useMemo, useRef, useState } from 'react';

import { type Game, hint, hintCell, place, startGame, undo } from './engine/game.ts';
import { generatePuzzle, type Level } from './engine/generate.ts';
import { openCurrentGame } from './storage/currentGame.ts';
// Without the extension, so that the browser gets store.web.ts.
import { store } from './storage/store';

/**
 * The game on screen, saved after every move. `game` is null while it loads, and the actions do
 * nothing until then. Call it in one place only: two calls would each keep their own game.
 */
export function useGame() {
  const current = useRef<ReturnType<typeof openCurrentGame>>(null);
  const [game, setGame] = useState<Game | null>(null);

  useEffect(() => {
    current.current ??= openCurrentGame(store);
    setGame(current.current.get());
  }, []);

  const actions = useMemo(() => {
    // Saving happens here and not in a state updater, which React may run twice.
    const change = (update: (game: Game) => Game) => {
      if (current.current) setGame(current.current.change(update));
    };
    return {
      place: (cell: number, digit: number) => change((game) => place(game, cell, digit)),
      erase: (cell: number) => change((game) => place(game, cell, 0)),
      undo: () => change(undo),
      /** Returns the cell it filled, so it can be shown; null if there was nothing to fill. */
      hint: (selected: number | null): number | null => {
        if (!current.current) return null;
        const cell = hintCell(current.current.get(), selected);
        change((game) => hint(game, selected));
        return cell;
      },
      /** Replaces the current game for good. The hardest level can take a moment to make. */
      newGame: (level: Level) => change(() => startGame(generatePuzzle(level))),
    };
  }, []);

  return { game, ...actions };
}
