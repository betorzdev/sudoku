import { StyleSheet, View } from 'react-native';

import { ROWS } from '../engine/grid.ts';
import type { CellView } from '../screen/view.ts';
import { leafCorners, theme } from '../theme.ts';
import { Cell } from './Cell.tsx';

type Props = { cells: CellView[]; size: number; onPress: (cell: number) => void };

export function Board({ cells, size, onPress }: Props) {
  const cellSize = size / 9;
  return (
    <View style={[styles.board, { width: size, height: size }]}>
      {ROWS.map((row, index) => (
        <View key={index} style={styles.row}>
          {row.map((cell) => (
            <Cell key={cell} cell={cell} size={cellSize} onPress={onPress} {...cells[cell]} />
          ))}
        </View>
      ))}
      <View style={styles.lines}>
        {[1, 2, 4, 5, 7, 8, 3, 6].map((at) => {
          const isBox = at % 3 === 0;
          const thickness = isBox ? theme.size.boxLine : theme.size.cellLine;
          const start = at * cellSize - thickness / 2;
          const line = isBox ? styles.boxLine : styles.cellLine;
          return [
            <View key={`v${at}`} style={[line, styles.vertical, { left: start, width: thickness }]} />,
            <View key={`h${at}`} style={[line, styles.level, { top: start, height: thickness }]} />,
          ];
        })}
        <View style={styles.frame} />
      </View>
    </View>
  );
}

const { color, leaf, size: sizes } = theme;

const styles = StyleSheet.create({
  board: { backgroundColor: color.surface, overflow: 'hidden', ...leafCorners(leaf.board) },
  row: { flexDirection: 'row' },
  lines: { position: 'absolute', inset: 0, pointerEvents: 'none' },
  cellLine: { position: 'absolute', backgroundColor: color.line },
  boxLine: { position: 'absolute', backgroundColor: color.boxLine },
  vertical: { top: 0, bottom: 0 },
  level: { left: 0, right: 0 },
  frame: {
    position: 'absolute',
    inset: 0,
    borderWidth: sizes.frame,
    borderColor: color.boxLine,
    ...leafCorners(leaf.board),
  },
});
