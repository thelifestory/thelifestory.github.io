// Keeps a complete copy of the app's own files on the device, so the book opens
// with no internet and with the website gone. It never touches the stories:
// those live in IndexedDB, which this file does not use.
//
// To release a new version: change VERSION. The new copy downloads quietly and is
// used the next time the book is opened, or when someone presses Update now
// (js/update.js). Nothing reloads while someone is writing.

const VERSION = '0.4.1';
const CACHE = `family-book-${VERSION}`;
const FILES = [
  './', 'index.html', 'rescue.html', 'app.webmanifest',
  'css/book.css', 'css/print.css', 'css/rescue.css',
  'js/app.js', 'js/book.js', 'js/bookfile.js', 'js/cloud.js', 'js/config.js', 'js/cover.js', 'js/drive.js', 'js/drivescreens.js', 'js/google.js', 'js/install.js', 'js/keep.js', 'js/manifest.js', 'js/pages.js', 'js/questions.js', 'js/rescue.js',
  'js/screens.js', 'js/store.js', 'js/ui.js', 'js/update.js', 'js/watchdog.js', 'js/words.js', 'js/write.js',
  'fonts/Literata.ttf', 'fonts/Literata-Italic.ttf',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-512-maskable.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))));
  // No skipWaiting: an open book keeps the version it started with.
});

self.addEventListener('message', (event) => { if (event.data === 'use-this-version') self.skipWaiting(); });

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith('family-book-') && name !== CACHE).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      return await fetch(request);
    } catch (error) {
      if (request.mode === 'navigate') {
        const shell = await cache.match('index.html');
        if (shell) return shell;
      }
      throw error;
    }
  })());
});
