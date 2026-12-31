import { type Ref, useEffect } from 'react';
import { AccessibilityInfo, type HostInstance, Pressable, StyleSheet, View } from 'react-native';

import type { Layout } from '../screen/layout.ts';
import { strings } from '../strings.ts';
import { leafCorners, theme } from '../theme.ts';
import { Sprig } from './Sprig.tsx';
import { Word } from './Word.tsx';

type Props = { layout: Layout; onNewGame: () => void; buttonRef: Ref<HostInstance> };

/** Takes the place of the pad once the sudoku is right. */
export function Finished({ layout, onNewGame, buttonRef }: Props) {
  useEffect(() => AccessibilityInfo.announceForAccessibility(strings.praiseSpoken), []);

  const size = theme.fontSize.praise[layout.form];
  return (
    <View style={styles.finished}>
      {layout.form === 'tall' && <Sprig size="finished" olives />}
      <Word
        accessibilityRole="header"
        numberOfLines={2}
        style={[styles.praise, { fontSize: size, lineHeight: size * theme.fontSize.praiseLine }]}
      >
        {strings.praise}
      </Word>
      <Pressable ref={buttonRef} accessibilityRole="button" onPress={onNewGame}>
        {({ pressed }) => (
          <View style={[styles.button, pressed && styles.pressed]}>
            <Word style={styles.word}>{strings.anotherGame}</Word>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const { color, font, fontSize, leaf, size, space } = theme;

const styles = StyleSheet.create({
  finished: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.finished },
  praise: { fontFamily: font.bold, textAlign: 'center' },
  button: {
    height: size.mainButton,
    justifyContent: 'center',
    paddingHorizontal: space.mainSide,
    backgroundColor: color.accent,
    ...leafCorners(leaf.mainButton),
  },
  pressed: { backgroundColor: color.boxLine },
  word: { color: color.onAccent, fontSize: fontSize.mainButton },
});
