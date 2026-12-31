const OPEN = 'ferdoku:open';

/**
 * Runs `back` on the browser's back button and gesture. They need a step in the history to undo, so
 * one is added, and taken away when the screen closes. Returns how to stop.
 */
export function onBack(back: () => void) {
  const addStep = () => history.pushState(OPEN, '');
  const listener = (event: PopStateEvent) => {
    // Still on a step of ours: what went away was the one of a screen closed just before.
    if (event.state === OPEN) return;
    // Put back at once, because `back` may not close the screen.
    addStep();
    back();
  };
  addStep();
  addEventListener('popstate', listener);
  return () => {
    removeEventListener('popstate', listener);
    if (history.state === OPEN) history.back();
  };
}
