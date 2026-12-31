import { useEffect } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, View } from 'react-native';

import type { Layout } from '../screen/layout.ts';
import { strings } from '../strings.ts';
import { leafCorners, theme } from '../theme.ts';
import { Sprig } from './Sprig.tsx';
import { Word } from './Word.tsx';

type Props = {
  layout: Layout;
  message: string | null;
  finished: boolean;
  onNewGame: () => void;
};

/** The app's name, or what there is to say in its place, and the button for another sudoku. */
export function Header({ layout, message, finished, onNewGame }: Props) {
  const { form, header, board } = layout;

  // Android reads the live region below; iOS has none, so it is told.
  useEffect(() => {
    if (message && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(message);
  }, [message]);

  return (
    <View style={[styles.header, { width: board, height: header }]}>
      <View style={styles.sprig}>
        <Sprig size={form} olives={finished} />
      </View>
      <Word
        accessibilityRole={message ? 'text' : 'header'}
        accessibilityLiveRegion={message ? 'polite' : 'none'}
        style={[styles.message, { fontSize: theme.fontSize[message ? 'message' : 'name'][form] }]}
      >
        {message ?? strings.appName}
      </Word>
      {!finished && (
        <Pressable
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
    </View>
  );
}

const { color, font, fontSize, leaf, size, space } = theme;

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.headerGap },
  sprig: { marginTop: -space.sprigRise, marginRight: space.sprigGap - space.headerGap },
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
