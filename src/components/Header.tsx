import { type Ref, useEffect } from 'react';
import { type HostInstance, Platform, Pressable, StyleSheet, View } from 'react-native';

import type { Layout } from '../screen/layout.ts';
import { strings } from '../strings.ts';
import { leafCorners, theme } from '../theme.ts';
import { announce } from './announce';
import { HeaderLine } from './HeaderLine.tsx';
import { Word } from './Word.tsx';

type Props = {
  layout: Layout;
  message: string | null;
  finished: boolean;
  onNewGame: () => void;
  lineRef: Ref<HostInstance>;
  buttonRef: Ref<HostInstance>;
};

/** The app's name, or what there is to say in its place, and the button for another sudoku. */
export function Header(props: Props) {
  const { layout, message, finished, onNewGame, lineRef, buttonRef } = props;
  const { form, header, board } = layout;

  // Android reads the live region below; iOS has none and a browser misses it, so they are told.
  useEffect(() => {
    if (message && Platform.OS !== 'android') announce(message);
  }, [message]);

  return (
    <HeaderLine form={form} width={board} height={header} olives={finished}>
      <Word
        ref={lineRef}
        accessibilityRole={message ? 'text' : 'header'}
        accessibilityLiveRegion={message && Platform.OS === 'android' ? 'polite' : 'none'}
        style={[styles.message, { fontSize: theme.fontSize[message ? 'message' : 'name'][form] }]}
      >
        {message ?? strings.appName}
      </Word>
      {!finished && (
        <Pressable
          ref={buttonRef}
          accessibilityRole="button"
          accessibilityLabel={strings.newGameLabel}
          onPress={onNewGame}
          style={styles.touch}
        >
          {({ pressed }) => (
            <View style={[styles.button, pressed && styles.pressed]}>
              <Word style={styles.word}>{strings.newGame}</Word>
            </View>
          )}
        </Pressable>
      )}
    </HeaderLine>
  );
}

const { color, font, fontSize, leaf, size, space } = theme;

const styles = StyleSheet.create({
  message: { flex: 1, fontFamily: font.bold },
  touch: { height: size.touch, justifyContent: 'center' },
  button: {
    height: size.newButton,
    justifyContent: 'center',
    paddingHorizontal: space.newSide,
    backgroundColor: color.action,
    borderWidth: size.border,
    borderColor: color.line,
    ...leafCorners(leaf.newButton),
  },
  pressed: { backgroundColor: color.leaf },
  word: { fontSize: fontSize.button },
});
