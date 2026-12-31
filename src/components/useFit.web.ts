import { type Ref, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { type HostInstance, StyleSheet, type TextProps } from 'react-native';

import { theme } from '../theme.ts';

/** Browsers round widths to a fraction of a pixel; less than this isn't a word that doesn't fit. */
const ROUNDING = 0.05;

/** The ref for a word that shrinks to fit: a browser would cut it, so it is measured each time it is drawn. */
export function useFit(ref: Ref<HostInstance> | undefined, style: TextProps['style']) {
  const own = useRef<HostInstance>(null);
  useImperativeHandle(ref, () => own.current as HostInstance);
  const size = StyleSheet.flatten(style)?.fontSize;

  useLayoutEffect(() => {
    const element = own.current as unknown as HTMLElement | null;
    if (!element || typeof size !== 'number') return;
    element.style.fontSize = `${size}px`;
    // Not scrollWidth, which is rounded to whole pixels: the last letters could still be cut.
    const text = document.createRange();
    text.selectNodeContents(element);
    const needed = text.getBoundingClientRect().width;
    const room = element.getBoundingClientRect().width;
    if (needed <= room + ROUNDING) return;
    element.style.fontSize = `${size * Math.max(theme.fontSize.minFit, room / needed)}px`;
  });
  return own;
}
