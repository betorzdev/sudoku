import assert from 'node:assert/strict';
import { test } from 'node:test';

import { theme } from '../theme.ts';
import { layOut } from './layout.ts';

const screens = {
  'small, three-button navigation': [360, 640, 24, 48],
  'small, gestures': [360, 640, 24, 24],
  'common Android': [360, 800, 32, 48],
  'large Android': [412, 915, 32, 24],
  'large iPhone': [430, 932, 59, 34],
  'iPhone SE': [375, 667, 20, 0],
  tablet: [768, 1024, 24, 20],
} as const;

for (const [name, [width, height, top, bottom]] of Object.entries(screens)) {
  for (const fontScale of [1, 1.3, 2]) {
    test(`all fits without scrolling: ${name}, font x${fontScale}`, () => {
      const l = layOut(width, height, { top, bottom, left: 0, right: 0 }, fontScale);
      const used =
        top + l.header + l.aboveBoard + l.board + l.abovePad + 3 * l.keyHeight + 2 * l.gap + bottom;
      assert.ok(used <= height, `${used} of ${height}`);
      assert.ok(l.board <= width - 2 * theme.space.side.compact);
      assert.ok(l.keyHeight >= theme.size.touch && l.keyWidth >= theme.size.touch);
      const pad = 3 * (l.keyWidth + l.gap) + l.actionWidth;
      assert.ok(Math.abs(pad - l.board) < 0.01, 'the pad is as wide as the board');
    });
  }
}

test('on a phone 360 wide the board takes all the width but the margins', () => {
  for (const bottom of [24, 48]) {
    const { board } = layOut(360, 640, { top: 24, bottom, left: 0, right: 0 }, 1);
    assert.equal(board, 336);
  }
});

test('a larger system font moves the icon, or drops it where there is no room', () => {
  const icon = (width: number, height: number, bottom: number, fontScale: number) =>
    layOut(width, height, { top: 24, bottom, left: 0, right: 0 }, fontScale).actionIcon;
  assert.equal(icon(360, 640, 24, 1), 'beside');
  assert.equal(icon(360, 640, 24, 1.3), 'above');
  assert.equal(icon(360, 640, 48, 1.3), 'none');
  assert.equal(icon(430, 932, 34, 1.3), 'beside');
});
