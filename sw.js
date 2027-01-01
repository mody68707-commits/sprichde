const CACHE_NAME = 'sprichde-v12300';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
const cacheKey = req => (req.mode === 'navigate' ? './index.html' : req);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('sprichde-') && k !== CACHE_NAME).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// network first (updates arrive as before), saved copy when there is no internet
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(cacheKey(req), copy)); }
      return res;
    }).catch(() => caches.match(cacheKey(req)))
  );
});
