import { Alert } from 'react-native';

import { type Game, isFinished } from './engine/game.ts';
import type { Level } from './engine/generate.ts';
import { strings } from './strings.ts';

/**
 * Every way to start another sudoku goes through here. Provisional: it always starts an easy one,
 * until the level choice is designed.
 */
export function askForNewGame(game: Game, start: (level: Level) => void) {
  const underWay = game.moves.length > 0 && !isFinished(game);
  if (!underWay) return start('easy');
  Alert.alert(
    strings.replaceTitle,
    strings.replaceBody,
    [
      { text: strings.replaceNo, style: 'cancel' },
      { text: strings.replaceYes, onPress: () => start('easy') },
    ],
    { cancelable: true },
  );
}
