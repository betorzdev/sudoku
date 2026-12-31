import type { RefObject } from 'react';
import { AccessibilityInfo, type HostInstance } from 'react-native';

/** Takes TalkBack or VoiceOver there, which reads it. Without a screen reader it does nothing. */
export function focusOn(ref: RefObject<HostInstance | null>) {
  if (ref.current) AccessibilityInfo.sendAccessibilityEvent(ref.current, 'focus');
}
