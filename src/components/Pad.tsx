import { Pressable, StyleSheet, View } from 'react-native';

import type { Layout } from '../screen/layout.ts';
import { strings } from '../strings.ts';
import { leafCorners, theme } from '../theme.ts';
import { type Action, ActionIcon } from './ActionIcon.tsx';
import { CheckMark } from './CheckMark.tsx';
import { Digit } from './Digit.tsx';
import { Word } from './Word.tsx';

type Props = {
  layout: Layout;
  /** The digits with all nine in place: their keys are at rest. */
  finished: number[];
  onDigit: (digit: number) => void;
  onAction: (action: Action) => void;
};

const LINES: { digits: number[]; action: Action; label: string }[] = [
  { digits: [1, 2, 3], action: 'erase', label: strings.erase },
  { digits: [4, 5, 6], action: 'undo', label: strings.undo },
  { digits: [7, 8, 9], action: 'hint', label: strings.hintLabel },
];

export function Pad({ layout, finished, onDigit, onAction }: Props) {
  const { form, gap, keyWidth, keyHeight, keyFont, actionWidth, actionIcon } = layout;
  // Measured from inside the border.
  const checkPlace = {
    left: keyWidth / 2 - size.border + keyFont * space.checkAside,
    top: keyHeight / 2 - size.border - space.checkRise[form],
  };
  return (
    <View style={{ gap }}>
      {LINES.map(({ digits, action, label }) => (
        <View key={action} style={[styles.line, { gap, height: keyHeight }]}>
          {digits.map((digit) => {
            const atRest = finished.includes(digit);
            return (
              <Pressable
                key={digit}
                accessibilityRole="button"
                accessibilityLabel={atRest ? strings.keyFinished(digit) : strings.key(digit)}
                onPress={() => onDigit(digit)}
                style={({ pressed }) => [
                  styles.button,
                  styles.key,
                  { width: keyWidth },
                  atRest && styles.atRest,
                  pressed && styles.pressed,
                ]}
              >
                <Digit size={keyFont} style={atRest && styles.atRestDigit}>
                  {digit}
                </Digit>
                {atRest && (
                  <View style={[styles.check, checkPlace]}>
                    <CheckMark size={size.check[form]} />
                  </View>
                )}
              </Pressable>
            );
          })}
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

const { color, fontSize, leaf, size, space } = theme;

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
  /** The border stays, unseen, so that nothing moves. */
  atRest: { backgroundColor: color.background, borderColor: color.background },
  atRestDigit: { color: color.atRest },
  check: { position: 'absolute', pointerEvents: 'none' },
  action: {
    flexDirection: 'row',
    gap: space.icon,
    paddingHorizontal: space.actionSide,
    backgroundColor: color.action,
  },
  stacked: { flexDirection: 'column', gap: space.iconStacked },
  pressed: { backgroundColor: color.leaf },
  word: { flexShrink: 1, fontSize: fontSize.button },
});
