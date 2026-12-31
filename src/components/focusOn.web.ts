import type { RefObject } from 'react';
import type { HostInstance } from 'react-native';

/** In a browser the screen reader follows the focus, which a text only takes with a tab index. */
export function focusOn(ref: RefObject<HostInstance | null>) {
  const element = ref.current as unknown as HTMLElement | null;
  if (!element) return;
  if (element.tabIndex < 0) element.tabIndex = -1;
  element.focus({ preventScroll: true });
}
