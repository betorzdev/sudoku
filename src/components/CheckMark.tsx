import Svg, { Path } from 'react-native-svg';

import { theme } from '../theme.ts';

/** Decorative: what it means is said by the label of what it is on. */
export function CheckMark({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path
        d="m3.5 10.8 4.3 4.4L16.5 5.5"
        stroke={theme.color.accent}
        strokeWidth={theme.size.checkStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
