import Svg, { Path } from 'react-native-svg';

import { type Game, isGiven } from '../engine/game.ts';
import { CELLS, columnOf, rowOf } from '../engine/grid.ts';
import { theme } from '../theme.ts';

const FRAME =
  'M13 1H52A3 3 0 0 1 55 4V43A12 12 0 0 1 43 55H4A3 3 0 0 1 1 52V13A12 12 0 0 1 13 1Z';
const LINES = 'M19 1V55M37 1V55M1 19H55M1 37H55';
const CELL = 6;

/** Where a cell's dot goes. The first and the last cell keep clear of the round corners. */
const centre = (line: number, cell: number) =>
  1 + CELL * (line + 0.5) + (cell === 0 ? 0.8 : cell === CELLS - 1 ? -0.8 : 0);

/** A line too short to see, with round ends: a dot. */
const dots = (cells: number[]) =>
  cells.map((cell) => `M${centre(columnOf(cell), cell)} ${centre(rowOf(cell), cell)}h.01`).join('');

/** Her game in small, a dot for each digit, decorative. */
export function GamePicture({ game, size }: { game: Game; size: number }) {
  const { color, size: sizes } = theme;
  const filled = game.board.flatMap((digit, cell) => (digit === 0 ? [] : [cell]));
  const given = filled.filter((cell) => isGiven(game, cell));
  const own = filled.filter((cell) => !isGiven(game, cell));
  return (
    <Svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <Path
        d={FRAME}
        fill={color.surface}
        stroke={color.boxLine}
        strokeWidth={sizes.pictureFrame}
      />
      <Path d={LINES} stroke={color.line} strokeWidth={sizes.pictureLine} />
      <Path
        d={dots(given)}
        stroke={color.pictureGiven}
        strokeWidth={sizes.pictureDot}
        strokeLinecap="round"
      />
      {own.length > 0 && (
        <Path
          d={dots(own)}
          stroke={color.pictureOwn}
          strokeWidth={sizes.pictureDot}
          strokeLinecap="round"
        />
      )}
    </Svg>
  );
}
