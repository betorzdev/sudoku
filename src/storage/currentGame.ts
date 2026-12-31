import { type Game, startGame } from '../engine/game.ts';
import { generatePuzzle } from '../engine/generate.ts';
import { loadGame, saveGame, type Store } from './save.ts';

/**
 * The game being played: the saved one, or a new easy one. Every change is written before
 * `change` returns, so saves keep the order of the moves and closing the app loses none.
 */
export function openCurrentGame(store: Store) {
  const saved = loadGame(store);
  let game = saved ?? startGame(generatePuzzle('easy'));
  if (!saved) saveGame(store, game);

  return {
    get: () => game,
    change(update: (game: Game) => Game): Game {
      const next = update(game);
      if (next !== game) {
        game = next;
        saveGame(store, game);
      }
      return game;
    },
  };
}
