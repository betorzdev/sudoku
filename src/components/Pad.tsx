import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Layout } from '../screen/layout.ts';
import { strings } from '../strings.ts';
import { leafCorners, theme } from '../theme.ts';
import { type Action, ActionIcon } from './ActionIcon.tsx';
import { Word } from './Word.tsx';

type Props = {
  layout: Layout;
  onDigit: (digit: number) => void;
  onAction: (action: Action) => void;
};

const LINES: { digits: number[]; action: Action; label: string }[] = [
  { digits: [1, 2, 3], action: 'erase', label: strings.erase },
  { digits: [4, 5, 6], action: 'undo', label: strings.undo },
  { digits: [7, 8, 9], action: 'hint', label: strings.hintLabel },
];

export function Pad({ layout, onDigit, onAction }: Props) {
  const { gap, keyWidth, keyHeight, keyFont, actionWidth, actionIcon } = layout;
  return (
    <View style={{ gap }}>
      {LINES.map(({ digits, action, label }) => (
        <View key={action} style={[styles.line, { gap, height: keyHeight }]}>
          {digits.map((digit) => (
            <Pressable
              key={digit}
              accessibilityRole="button"
              accessibilityLabel={strings.key(digit)}
              onPress={() => onDigit(digit)}
              style={({ pressed }) => [
                styles.button,
                styles.key,
                { width: keyWidth },
                pressed && styles.pressed,
              ]}
            >
              <Text allowFontScaling={false} style={[styles.digit, { fontSize: keyFont }]}>
                {digit}
              </Text>
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => onAction(action)}
            style={({ pressed }) => [
              styles.button,
              styles.action,
              actionIcon === 'above' && styles.stacked,
              { width: actionWidth },
              pressed && styles.pressed,
            ]}
          >
            {actionIcon !== 'none' && <ActionIcon name={action} />}
            <Word style={styles.word}>{strings[action]}</Word>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const { color, font, fontSize, leaf, size, space } = theme;

const styles = StyleSheet.create({
  line: { flexDirection: 'row' },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: size.border,
    borderColor: color.line,
    ...leafCorners(leaf.key),
  },
  key: { backgroundColor: color.surface },
  action: {
    flexDirection: 'row',
    gap: space.icon,
    paddingHorizontal: space.actionSide,
    backgroundColor: color.action,
  },
  stacked: { flexDirection: 'column', gap: space.iconStacked },
  pressed: { backgroundColor: color.leaf },
  digit: { color: color.ink, fontFamily: font.medium, includeFontPadding: false },
  word: { flexShrink: 1, fontSize: fontSize.button },
});
