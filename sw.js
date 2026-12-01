/* Replaced by the build plugin. Application records are stored separately in IndexedDB. */
const VERSION = "3f8b24d1fc74ebd4c168";
const ASSETS = ["./.nojekyll","./assets/import-worker-CcwGodFT.js","./assets/index-CJv7Rlrx.js","./assets/index-Diamwt0Y.css","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./index.html","./manifest.webmanifest","./third-party-licenses.txt"];
const ROOT = new URL('./', self.location.href);
const PREFIX = `sw-stopwatch:${ROOT.pathname}:`;
const CACHE = PREFIX + VERSION;
const URLS = ASSETS.map(path => new URL(path, ROOT).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(URLS)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if (event.data === 'ACTIVATE') self.skipWaiting();
  if (event.data === 'CACHE_STATUS') {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE);
      const ready = (await Promise.all(URLS.map(url => cache.match(url)))).every(Boolean);
      event.ports[0]?.postMessage({ ready, version: VERSION });
    })());
  }
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith((async () => (await (await caches.open(CACHE)).match(new URL('index.html', ROOT), { ignoreVary: true })) || fetch(event.request))());
  } else if (URLS.includes(url.href)) {
    // These are immutable, same-origin build assets. Preview servers may add Vary: Origin;
    // module script requests can otherwise miss a cache populated by addAll().
    event.respondWith((async () => (await (await caches.open(CACHE)).match(event.request, { ignoreVary: true })) || fetch(event.request))());
  }
});
