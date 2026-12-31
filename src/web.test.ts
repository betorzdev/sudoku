import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { store } from './storage/store.web.ts';
import { strings } from './strings.ts';
import { theme } from './theme.ts';

// The files of public/ can't import anything, so here they are held to what the app says.
const read = (file: string) => readFileSync(new URL(`../public/${file}`, import.meta.url), 'utf8');
const page = read('index.html');
const manifest = JSON.parse(read('manifest.json'));

test('the web page and its manifest have the colours and the name of the app', () => {
  const { background } = theme.color;
  assert.deepEqual(new Set(page.match(/#[\da-f]{6}\b/gi)), new Set([background]));
  assert.equal(manifest.background_color, background);
  assert.equal(manifest.theme_color, background);
  assert.equal(manifest.name, strings.appName);
  assert.ok(page.includes(`<title>${strings.appName}</title>`));
});

test('the web page looks for the saved game where the browser keeps it', (t) => {
  const keys: string[] = [];
  Object.assign(globalThis, { localStorage: { getItem: (key: string) => void keys.push(key) } });
  t.after(() => Reflect.deleteProperty(globalThis, 'localStorage'));
  store.getItemSync('game');
  assert.ok(page.includes(`localStorage.getItem('${keys[0]}')`));
});
