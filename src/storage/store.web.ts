import type { Store } from './save.ts';

/**
 * The browser's storage is shared by every page of the domain, hence the prefix; public/index.html
 * knows the whole key. Each call may throw, where storage is blocked or full: save.ts expects it.
 */
const PREFIX = 'ferdoku:';

export const store: Store = {
  getItemSync: (key) => localStorage.getItem(PREFIX + key),
  setItemSync: (key, value) => localStorage.setItem(PREFIX + key, value),
};
