#!/usr/bin/env node
/* tools/worker.js: writes the service worker of a web build, with the list of its files. tools/web.sh runs it.
     node tools/worker.js dist/web
   Every build is kept whole in the browser, under its own name, and opened from there: at once and offline. The
   browser compares sw.js on each opening; if it has changed, the new build is fetched in the background and is
   the one that opens the next time. No dependencies. */
'use strict';
const fs = require('fs');
const path = require('path');
const { createHash } = require('crypto');

// Runs in the browser, on its own: it can use nothing from outside but its arguments.
function worker(name, files) {
  const PREFIX = 'ferdoku-'; // the caches are shared by every page of the domain
  const CACHE = PREFIX + name;

  self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE);
      try {
        // Whole or not at all: if a server's copy lags behind and gives a file of another build, its hash doesn't
        // match, nothing is installed, and the next opening tries again.
        await cache.addAll(Object.entries(files).map(([url, hash]) => new Request(url, { cache: 'no-cache', integrity: hash })));
      } catch (error) {
        await caches.delete(CACHE);
        throw error;
      }
      await self.skipWaiting();
    })());
  });

  self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
      const others = (await caches.keys()).filter((key) => key.startsWith(PREFIX) && key !== CACHE);
      // The last one stays: a page of that build may still be loading.
      await Promise.all(others.slice(0, -1).map((key) => caches.delete(key)));
      await self.clients.claim();
    })());
  });

  self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
    event.respondWith((async () => {
      const wanted = request.mode === 'navigate' ? './' : request;
      const cache = await caches.open(CACHE);
      const options = { ignoreVary: true };
      return (await cache.match(wanted, options)) || (await caches.match(wanted, options)) || fetch(request);
    })());
  });
}

const dir = process.argv[2];
if (!dir || !fs.existsSync(path.join(dir, 'index.html'))) {
  console.error('usage: node tools/worker.js <folder of the web build>');
  process.exit(2);
}
const digest = (data, encoding) => createHash('sha256').update(data).digest(encoding);
const files = {};
for (const entry of fs.readdirSync(dir, { recursive: true }).sort()) {
  const file = path.join(dir, entry);
  if (!fs.statSync(file).isFile() || entry === 'sw.js' || path.basename(entry).startsWith('.')) continue;
  const url = entry === 'index.html' ? './' : encodeURI(entry.split(path.sep).join('/'));
  files[url] = 'sha256-' + digest(fs.readFileSync(file), 'base64');
}
const list = JSON.stringify(files, null, 1);
const name = digest(worker + list, 'hex').slice(0, 12);
fs.writeFileSync(path.join(dir, 'sw.js'), `(${worker})(${JSON.stringify(name)}, ${list});\n`);
console.log(`${path.join(dir, 'sw.js')}: build ${name}, ${Object.keys(files).length} files`);
