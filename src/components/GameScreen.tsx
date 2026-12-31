import { useCallback, useEffect, useRef, useState } from 'react';
import { type HostInstance, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';

import { finishedDigits, isFinished } from '../engine/game.ts';
import type { Level } from '../engine/generate.ts';
import { layOut } from '../screen/layout.ts';
import { layOutLevels } from '../screen/levels.ts';
import { messageFor, type Note, refusal, viewCells } from '../screen/view.ts';
import { theme } from '../theme.ts';
import { useGame } from '../useGame.ts';
import type { Action } from './ActionIcon.tsx';
import { Board } from './Board.tsx';
import { Finished } from './Finished.tsx';
import { focusOn } from './focusOn.ts';
import { Header } from './Header.tsx';
import { LevelChoice } from './LevelChoice.tsx';
import { Pad } from './Pad.tsx';

export function GameScreen() {
  const { game, place, erase, undo, hint, newGame } = useGame();
  const [selected, setSelected] = useState<number | null>(null);
  const [note, setNote] = useState<Note>(null);
  const [choosingLevel, setChoosingLevel] = useState(false);
  const line = useRef<HostInstance>(null);
  const newButton = useRef<HostInstance>(null);
  const returnTo = useRef<typeof line>(null);
  const { width, height } = useSafeAreaFrame();
  const { fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const choose = useCallback((cell: number | null, why: Note = null) => {
    setSelected(cell);
    setNote(why);
  }, []);
  const pressCell = useCallback((cell: number) => choose(cell), [choose]);

  // Back in the game, a screen reader goes on from the button she left by, or from the new game.
  useEffect(() => {
    if (!choosingLevel && returnTo.current) focusOn(returnTo.current);
  }, [choosingLevel]);

  if (!game) return null;

  const finished = isFinished(game);
  const layout = layOut(width, height, insets, fontScale);

  /** With 0 it empties the cell. */
  const write = (digit: number) => {
    const why = refusal(game, selected, digit);
    setNote(why);
    if (why || selected === null) return;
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

  const chooseLevel = () => setChoosingLevel(true);
  const keepGame = () => {
    returnTo.current = newButton;
    setChoosingLevel(false);
  };
  const start = (level: Level) => {
    newGame(level);
    choose(null);
    returnTo.current = line;
    setChoosingLevel(false);
  };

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
      {/* Hidden and not removed, so that it comes back as it was and says nothing twice. */}
      <View style={[styles.game, choosingLevel && styles.hidden]}>
        <Header
          layout={layout}
          message={messageFor(game, selected, note)}
          finished={finished}
          onNewGame={chooseLevel}
          lineRef={line}
          buttonRef={newButton}
        />
        <View style={{ marginTop: layout.aboveBoard }}>
          <Board cells={viewCells(game, selected)} size={layout.board} onPress={pressCell} />
        </View>
        {finished ? (
          <Finished layout={layout} onNewGame={chooseLevel} buttonRef={newButton} />
        ) : (
          <View style={{ marginTop: layout.abovePad }}>
            <Pad
              layout={layout}
              finished={finishedDigits(game)}
              onDigit={write}
              onAction={(action) => act[action]()}
            />
          </View>
        )}
      </View>
      {choosingLevel && (
        <LevelChoice
          layout={layOutLevels(layout, height, insets)}
          game={game}
          finished={finished}
          onChoose={start}
          onBack={keepGame}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.color.background },
  game: { flex: 1, alignItems: 'center' },
  hidden: { display: 'none' },
});
