import { useCallback, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';

import { isFinished, isGiven } from '../engine/game.ts';
import { askForNewGame } from '../newGame.ts';
import { layOut } from '../screen/layout.ts';
import { messageFor, type Note, viewCells } from '../screen/view.ts';
import { theme } from '../theme.ts';
import { useGame } from '../useGame.ts';
import type { Action } from './ActionIcon.tsx';
import { Board } from './Board.tsx';
import { Finished } from './Finished.tsx';
import { Header } from './Header.tsx';
import { Pad } from './Pad.tsx';

export function GameScreen() {
  const { game, place, erase, undo, hint, newGame } = useGame();
  const [selected, setSelected] = useState<number | null>(null);
  const [note, setNote] = useState<Note>(null);
  const { width, height } = useSafeAreaFrame();
  const { fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const choose = useCallback((cell: number | null, why: Note = null) => {
    setSelected(cell);
    setNote(why);
  }, []);
  const pressCell = useCallback((cell: number) => choose(cell), [choose]);

  if (!game) return null;

  const finished = isFinished(game);
  const layout = layOut(width, height, insets, fontScale);

  /** With 0 it empties the cell. */
  const write = (digit: number) => {
    if (selected === null) return;
    if (isGiven(game, selected)) return setNote('fixed');
    setNote(null);
    if (digit === 0) erase(selected);
    else place(selected, digit);
  };

  // Undo and hint may touch a cell that isn't the chosen one: it becomes the chosen one.
  const act: Record<Action, () => void> = {
    erase: () => write(0),
    undo: () => {
      const last = game.moves.at(-1);
      if (!last) return;
      undo();
      choose(last.cell);
    },
    hint: () => {
      const cell = hint(selected);
      if (cell !== null) choose(cell, 'hint');
    },
  };

  const startAnother = () =>
    askForNewGame(game, (level) => {
      newGame(level);
      choose(null);
    });

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      <Header
        layout={layout}
        message={messageFor(game, selected, note)}
        finished={finished}
        onNewGame={startAnother}
      />
      <View style={{ marginTop: layout.aboveBoard }}>
        <Board cells={viewCells(game, selected)} size={layout.board} onPress={pressCell} />
      </View>
      {finished ? (
        <Finished layout={layout} onNewGame={startAnother} />
      ) : (
        <View style={{ marginTop: layout.abovePad }}>
          <Pad layout={layout} onDigit={write} onAction={(action) => act[action]()} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', backgroundColor: theme.color.background },
});
