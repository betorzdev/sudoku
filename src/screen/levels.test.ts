import assert from 'node:assert/strict';
import { test } from 'node:test';

import { LEVELS } from '../engine/generate.ts';
import { theme } from '../theme.ts';
import { layOut } from './layout.ts';
import { layOutLevels, oneTap } from './levels.ts';
import { screens } from './screens.ts';

const { fontSize, size } = theme;
/** The font's line is 1.343 times its size: in a tighter box Android draws the word low and cuts it. */
const LINE = 1.35;

for (const [name, [width, height, top, bottom]] of Object.entries(screens)) {
  for (const fontScale of [1, 1.3, 2]) {
    test(`the level choice fits without scrolling: ${name}, font x${fontScale}`, () => {
      const insets = { top, bottom, left: 0, right: 0 };
      const l = layOutLevels(layOut(width, height, insets, fontScale), height, insets);
      const levels = l.levels.reduce((sum, level) => sum + level, 0) + 3 * l.gap;
      const used = top + l.header + levels + l.aboveBack + l.back + l.belowBack + bottom;
      assert.ok(Math.abs(used - height) < 0.01, `${used} of ${height}`);

      const scale = Math.min(fontScale, fontSize.maxScale);
      l.levels.forEach((level, i) => {
        const word = i === 0 ? fontSize.easyLevel : fontSize.level;
        const mark = i === 0 ? size.easyMark : size.levelMark;
        assert.ok(level >= size.touch);
        assert.ok(level >= word[l.form] * scale * LINE && level > mark[l.form], 'room for both');
      });
      assert.ok(l.header >= fontSize.question[l.form] * scale * LINE);
      assert.ok(l.back >= fontSize.back * scale * LINE);
      assert.ok(l.back >= size.touch && l.back > size.picture[l.form]);
    });
  }
}

test('there is a place for each level, and the easy one is first and largest', () => {
  assert.equal(LEVELS[0], 'easy');
  assert.equal(size.levelShares.length, LEVELS.length);
  assert.deepEqual([...size.levelShares].sort((a, b) => b - a), size.levelShares);
  assert.ok(Math.abs(size.levelShares.reduce((sum, share) => sum + share, 0) - 1) < 1e-9);
});

test('a tap as the choice appears is not taken, nor a second one after the first', () => {
  let time = 1000;
  const take = oneTap(() => time);
  assert.equal(take(), false);
  time += 200;
  assert.equal(take(), false);
  time += 200;
  assert.equal(take(), true);
  time += 5000;
  assert.equal(take(), false);
});
