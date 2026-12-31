import Svg, { Path } from 'react-native-svg';

import { theme } from '../theme.ts';

const PATHS = {
  erase: [
    'M14.2 4.5 20 10.3 10.8 19.5H7.5L3.5 15.5z',
    'm8.7 10 5.8 5.8',
    'M13 19.5h7',
  ],
  undo: ['M8.5 5 4 9.5 8.5 14', 'M4 9.5h10.2a5.3 5.3 0 0 1 0 10.6H10'],
  hint: [
    'M9.5 18h5M10.5 21h3',
    'M9.2 15c0-2.2-2.9-3.3-2.9-6.7a5.7 5.7 0 0 1 11.4 0c0 3.4-2.9 4.5-2.9 6.7z',
  ],
} as const;

export type Action = keyof typeof PATHS;

export function ActionIcon({ name }: { name: Action }) {
  return (
    <Svg width={theme.size.icon} height={theme.size.icon} viewBox="0 0 24 24" fill="none">
      {PATHS[name].map((d) => (
        <Path
          key={d}
          d={d}
          stroke={theme.color.ink}
          strokeWidth={theme.size.iconStroke}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}
