import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cellLabel, type CellView } from '../screen/view.ts';
import { leafCorners, theme } from '../theme.ts';

type Props = CellView & { cell: number; size: number; onPress: (cell: number) => void };

/** Memoised with plain props: a tap redraws only the cells that change. */
export const Cell = memo(function Cell({ cell, size, onPress, ...view }: Props) {
  const { digit, given, wrong, mark } = view;
  const chosen = mark === 'selected';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={cellLabel(cell, view)}
      accessibilityState={{ selected: chosen }}
      onPress={() => onPress(cell)}
      style={{ width: size, height: size }}
    >
      <View style={[styles.mark, styles[mark], wrong && styles.wrong]}>
        {digit !== 0 && (
          <Text
            allowFontScaling={false}
            style={[
              styles.digit,
              { fontSize: size * theme.fontSize.digitPerCell },
              !given && styles.own,
              chosen && styles.onAccent,
              wrong && styles.wrongDigit,
            ]}
          >
            {digit}
          </Text>
        )}
        {wrong && <View style={[styles.strike, { width: size * theme.size.strike.width }]} />}
      </View>
    </Pressable>
  );
});

const { color, font, leaf, size: sizes, space } = theme;

const styles = StyleSheet.create({
  mark: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' },
  none: {},
  related: { backgroundColor: color.related },
  same: { inset: space.mark.same, backgroundColor: color.leaf, ...leafCorners(leaf.same) },
  selected: {
    inset: space.mark.selected,
    backgroundColor: color.accent,
    ...leafCorners(leaf.selected),
  },
  wrong: {
    inset: space.mark.wrong,
    backgroundColor: color.wrongSurface,
    borderWidth: sizes.wrongBorder,
    borderColor: color.wrong,
    ...leafCorners(leaf.selected),
  },
  digit: { color: color.ink, fontFamily: font.bold, includeFontPadding: false },
  own: { color: color.accent, fontFamily: font.medium },
  onAccent: { color: color.onAccent },
  wrongDigit: { color: color.wrong },
  strike: {
    position: 'absolute',
    height: sizes.strike.height,
    backgroundColor: color.ink,
    transform: [{ rotate: sizes.strike.angle }],
  },
});
