import { StyleSheet, Text, type TextProps, View } from 'react-native';

import { theme } from '../theme.ts';

type Props = { size: number; style?: TextProps['style']; children: number };

/**
 * A digit in the exact centre of its parent. Its box is larger than the parent because the font's
 * line is taller than a cell: in a tighter one, Android draws the digit low and cuts it.
 */
export function Digit({ size, style, children }: Props) {
  const lift = -size * theme.fontSize.digitDrop;
  return (
    <View style={[styles.box, { inset: -size, transform: [{ translateY: lift }] }]}>
      <Text allowFontScaling={false} style={[styles.digit, { fontSize: size }, style]}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  digit: { color: theme.color.ink, fontFamily: theme.font.medium, includeFontPadding: false },
});
