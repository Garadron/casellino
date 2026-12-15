// © 2026 Emmanuel Surace (Garadron). Casellario Digitale: the old address keeps nothing any more. This takes the place of
// the old offline copy, removes it and reloads the open pages, which then show the way to the new address.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.clients.claim(); })
    .then(function () { return self.clients.matchAll({ type: 'window' }); })
    .then(function (list) { list.forEach(function (c) { c.navigate(c.url); }); })
    .then(function () { return self.registration.unregister(); }));
});
