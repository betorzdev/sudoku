import assert from 'node:assert/strict';
import { test } from 'node:test';

import { theme } from './theme.ts';

const { color } = theme;

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const check = (least: number, ink: string, surfaces: string[]) => {
  for (const surface of surfaces) {
    const ratio = contrast(ink, surface);
    assert.ok(ratio >= least, `${ink} on ${surface}: ${ratio.toFixed(2)}`);
  }
};

const surfaces = [color.background, color.surface, color.related, color.leaf, color.action];

test('text reaches 4.5:1', () => {
  check(4.5, color.ink, surfaces);
  check(4.5, color.accent, [color.surface, color.related, color.leaf]);
  check(4.5, color.atRest, [color.background]);
  check(4.5, color.wrong, [color.wrongSurface]);
  check(4.5, color.onAccent, [color.accent, color.boxLine]);
});

test('control borders and board lines reach 3:1', () => {
  check(3, color.line, surfaces);
  check(3, color.boxLine, surfaces);
  check(3, color.wrong, [color.surface, color.related, color.wrongSurface]);
});
