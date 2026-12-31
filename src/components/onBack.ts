import { BackHandler } from 'react-native';

/** Runs `back` on Android's back button and gesture, which then don't close the app. Returns how to stop. */
export function onBack(back: () => void) {
  const listener = BackHandler.addEventListener('hardwareBackPress', () => {
    back();
    return true;
  });
  return () => listener.remove();
}
