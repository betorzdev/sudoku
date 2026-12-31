import { theme } from '../theme.ts';

export type Insets = { top: number; bottom: number; left: number; right: number };
export type Layout = ReturnType<typeof layOut>;

const { size, space, fontSize } = theme;

/**
 * Where everything goes, so that it all fits without scrolling. The board takes the width it can;
 * on a short screen it gives up some, because the keys never go under the touch size.
 */
export function layOut(width: number, height: number, insets: Insets, fontScale: number) {
  const usableWidth = width - insets.left - insets.right;
  const usableHeight = height - insets.top - insets.bottom;
  const form = usableHeight > size.tallFrom ? 'tall' : 'compact';
  const header = size.header[form];
  const gap = space.key[form];
  const underHeader = usableHeight - header - 2 * gap;

  const board = Math.max(
    0,
    Math.min(usableWidth - 2 * space.side[form], underHeader - 3 * size.touch - space.around.least),
  );
  const left = underHeader - board;
  const keyHeight = Math.max(
    size.touch,
    Math.min(size.keyMax, Math.floor((left - space.around[form]) / 3)),
  );
  const free = Math.max(0, left - 3 * keyHeight);
  const keyWidth = (board - 3 * gap) / (3 + size.actionPerKey);
  const actionWidth = keyWidth * size.actionPerKey;

  const largeFont = fontScale > 1;
  const stacked = largeFont && actionWidth < size.actionInline;
  return {
    form,
    header,
    board,
    cell: board / 9,
    gap,
    aboveBoard: free * space.aboveBoard[form],
    abovePad: free * space.abovePad[form],
    keyWidth,
    keyHeight,
    keyFont: Math.round(Math.min(keyHeight * fontSize.keyPerHeight, fontSize.keyMax)),
    actionWidth,
    /** With a larger system font the icon goes above the word, or away if there is no room. */
    actionIcon: !stacked ? 'beside' : keyHeight < size.actionStacked ? 'none' : 'above',
  } as const;
}
