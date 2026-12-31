import Svg, { Ellipse, G, Path } from 'react-native-svg';

import { theme } from '../theme.ts';

/** Where each leaf leaves the stem: x, y, angle and length. */
const LEAVES = [
  [14, 33, -62, 17],
  [16, 34, 18, 18],
  [28, 29, -66, 19],
  [31, 29, 14, 19],
  [43, 24.5, -64, 18],
  [46, 24.5, 10, 18],
  [58, 21, -58, 16],
  [61, 20.5, 6, 16],
  [72, 18.5, -24, 17],
] as const;

const OLIVES = [
  [25, 38.5, 3, 4],
  [41, 33.5, 3, 4],
  [56, 29.5, 2.7, 3.6],
] as const;

/** A leaf lying along the x axis, l long. */
export const leafPath = (l: number) =>
  `M0 0C${l * 0.25} ${-l * 0.26} ${l * 0.72} ${-l * 0.24} ${l} 0` +
  `C${l * 0.72} ${l * 0.16} ${l * 0.25} ${l * 0.18} 0 0Z`;

type Props = { size: keyof typeof theme.size.sprig; olives: boolean };

/** An olive sprig, decorative. It bears olives once the sudoku is finished. */
export function Sprig({ size, olives }: Props) {
  const width = theme.size.sprig[size];
  const { accent, leaf: fill } = theme.color;
  return (
    <Svg width={width} height={width / 2} viewBox="0 0 92 46" fill="none">
      <G
        stroke={accent}
        strokeWidth={theme.size.sprigStroke[size]}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M3 39C24 32 44 24 73 18.5" />
        {LEAVES.map(([x, y, angle, length]) => (
          <Path
            key={x}
            d={leafPath(length)}
            fill={fill}
            transform={`translate(${x} ${y}) rotate(${angle})`}
          />
        ))}
      </G>
      {olives &&
        OLIVES.map(([cx, cy, rx, ry]) => (
          <Ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} fill={accent} />
        ))}
    </Svg>
  );
}
