// One service worker: always show the newest page, work offline from the last copy.
var CACHE = 'one-page-v2';
var KEY = '/index.html';

self.addEventListener('install', function () { self.skipWaiting(); });

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    var names = await caches.keys();
    await Promise.all(names.map(function (n) { return n === CACHE ? null : caches.delete(n); }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  if (req.mode !== 'navigate') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname !== '/' && url.pathname !== '/index.html') return;
  event.respondWith((async function () {
    try {
      var fresh = await fetch(req.url, { cache: 'no-store', credentials: 'same-origin', redirect: 'follow' });
      if (fresh && fresh.ok) {
        var c = await caches.open(CACHE);
        c.put(KEY, fresh.clone());
      }
      return fresh;
    } catch (err) {
      var c2 = await caches.open(CACHE);
      var cached = await c2.match(KEY);
      return cached || Response.error();
    }
  })());
});
