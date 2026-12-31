import { AccessibilityInfo } from 'react-native';

/** Has the screen reader say something. */
export const announce = (text: string) => AccessibilityInfo.announceForAccessibility(text);
