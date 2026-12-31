import Svg, { G, Path } from 'react-native-svg';

import { type Level, LEVELS } from '../engine/generate.ts';
import { theme } from '../theme.ts';
import { leafPath } from './Sprig.tsx';

/** Where each leaf leaves the stem: x, y, angle and length. */
const LEAVES = [
  [9, 20, -52, 17],
  [20, 17.5, 24, 17],
  [32, 14.5, -50, 17],
  [44, 12.5, 18, 17],
] as const;
/** The stem, and how wide the drawing is, with one leaf, two, three and four. */
const STEMS = [
  { d: 'M2 22.5Q6 20.9 12 19.3', width: 26 },
  { d: 'M2 22.5Q12 19.5 24 16.5', width: 38 },
  { d: 'M2 22.5Q17.5 18.25 35 14', width: 50 },
  { d: 'M2 22.5Q23.5 17.25 47 12', width: 62 },
] as const;
const HEIGHT = 26.5;

type Props = { level: Level; height: number; color: string };

/** A twig with one leaf more for each level, decorative. */
export function LevelMark({ level, height, color }: Props) {
  const index = LEVELS.indexOf(level);
  const { d, width } = STEMS[index];
  const scale = height / HEIGHT;
  return (
    <Svg width={width * scale} height={height} viewBox={`0 0 ${width} ${HEIGHT}`} fill="none">
      <G
        stroke={color}
        strokeWidth={theme.size.levelMarkStroke / scale}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d={d} />
        {LEAVES.slice(0, index + 1).map(([x, y, angle, length]) => (
          <Path
            key={x}
            d={leafPath(length)}
            fill={theme.color.leaf}
            transform={`translate(${x} ${y}) rotate(${angle})`}
          />
        ))}
      </G>
    </Svg>
  );
}
