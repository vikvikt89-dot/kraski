// Offline cache for the coloring app. Bump VERSION whenever any file changes.
const VERSION = 'kraski-v8';
const FILES = [
  './', './index.html', './manifest.webmanifest', './fonts/fonts.css',
  './icon-180.png', './icon-192.png', './icon-512.png',
    "./fonts/nunito-800-cyrillic-ext.woff2",   "./fonts/nunito-800-cyrillic.woff2",   "./fonts/nunito-800-latin-ext.woff2",   "./fonts/nunito-800-latin.woff2",   "./fonts/nunito-900-cyrillic-ext.woff2",   "./fonts/nunito-900-cyrillic.woff2",   "./fonts/nunito-900-latin-ext.woff2",   "./fonts/nunito-900-latin.woff2", 
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k.split('-')[0] === VERSION.split('-')[0]).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Network first (so updates arrive), cache as fallback when offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && new URL(e.request.url).origin === location.origin) {
        const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy));
      }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(m => m || caches.match('./index.html')))
  );
});
