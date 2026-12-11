// © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
/*
 * Casellino - offline support when the page is served from a web address.
 * The files of this version open from the phone's own copy at once, without the network (a slow line made every
 * opening wait for 800 KB: collaudo of 7 December 2026).
 * A new version comes with a new copy of this file (its CACHE name changes): the page then reloads by itself, or
 * shows the notice with the button when something is going on. Maps and street lists always need the network.
 */
'use strict';
const CACHE = 'casellino-0.63.0';
const FILES = ['./src/core.js?v=0.63.0', './src/voce.js?v=0.63.0', './src/xlsx.js?v=0.63.0', './src/pdf.js?v=0.63.0', './src/importa.js?v=0.63.0', './src/foto.js?v=0.63.0', './src/example.js?v=0.63.0', './src/qrcode.js?v=0.63.0', './src/icone.js?v=0.63.0', './src/ui.js?v=0.63.0', './', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon-64.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // what this version already has is answered at once, without the network; the rest is fetched and kept
  event.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () { return caches.match('./index.html'); });
  }));
});
