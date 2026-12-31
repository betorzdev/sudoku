import type { ComponentProps } from 'react';
import { Text } from 'react-native';

import { theme } from '../theme.ts';

/** One line of text that follows the system font up to a limit and shrinks rather than being cut. */
export function Word({ style, ...props }: ComponentProps<typeof Text>) {
  return (
    <Text
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={theme.fontSize.minFit}
      maxFontSizeMultiplier={theme.fontSize.maxScale}
      {...props}
      style={[
        { color: theme.color.ink, fontFamily: theme.font.medium, includeFontPadding: false },
        style,
      ]}
    />
  );
}
