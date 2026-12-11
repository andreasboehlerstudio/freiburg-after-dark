const CACHE = 'freiburg-after-dark-fiktiv-1.15.0-voices-1';
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './assets/app-icons/icon-192.png', './assets/app-icons/icon-512.png',
  './assets/fonts/Anton-Regular.ttf',
  './src/style.css', './src/theme.css', './src/start-tutorial.css',
  './src/coop.css', './src/level-intro.css', './src/victory-screen.css',
  './src/story.css', './src/touch-controls.css',
  './src/main.js', './src/pwa.js'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('freiburg-after-dark-fiktiv-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL('./', self.location).pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') event.waitUntil(cache.put(request, response.clone()));
      return response;
    } catch (error) {
      const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
      if (cached) return cached;
      throw error;
    }
  })());
});
