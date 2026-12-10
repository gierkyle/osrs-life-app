// Offline support. Network first so updates show up on the next open,
// falling back to the saved copy when there is no signal.
const CACHE = 'osrs-life-v10';
const ASSETS = [
  './', './index.html', './style.css', './app.js', './sprites.js', './manifest.webmanifest',
  './fonts/jersey10.woff2', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/avatar.svg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
