(function worker(name, files) {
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
})("8221502f59ce", {
 "_expo/static/js/web/index-57dc4823fa646ef66057b0c2a3ad85ad.js": "sha256-otqY0GGf5QHIWoejUGAuwpOkJfmdmt9VOYIZWsMJ1hw=",
 "apple-touch-icon.png": "sha256-w1xJE2fH2u8+VehdiIAT2Z0wkkHZ/nMTqF0VbZuUx6s=",
 "assets/node_modules/@expo-google-fonts/ysabeau-office/500Medium/YsabeauOffice_500Medium.a4110180e1832e841244fb4c95a25304.ttf": "sha256-pSXWLpl8UhqrnsZGZO3tIsGdKezHqdr2ahp9CnrTYtk=",
 "assets/node_modules/@expo-google-fonts/ysabeau-office/700Bold/YsabeauOffice_700Bold.b13794765eecc4452aed52c0d2e2eeb6.ttf": "sha256-B9ntF1Kbm+8WymnUusYHVX/Ob8CF3IelF7hlDRBvKBg=",
 "icon-192.png": "sha256-s4v6sEtvRcKo4yWhz959hZ2z61layqn0W0QekDrOQIs=",
 "icon-512.png": "sha256-RiZl8JV9k6dftvJRqsydPRJkVw7jmEL2S/kIA8PQV4g=",
 "icon-maskable-512.png": "sha256-PbBjHEABFw5/tKYAVHeZ3zO2HYxt/q+0q+YAFefDkck=",
 "./": "sha256-Klf/U8pLna5TOG3unvYljsIhepHDyev8icRXmwL8k98=",
 "manifest.json": "sha256-1acgywvseQ++U45NWNxhkzwpkv6cx+uumtvCN4zk5/0=",
 "metadata.json": "sha256-ql8ZzITUHA+McOzssryC6GMifqHhIWMqyoeethYFaZE="
});
