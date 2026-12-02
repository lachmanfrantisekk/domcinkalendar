<<<<<<< HEAD
const CACHE_NAME = 'domii-christmas-v3-5';
=======
const CACHE_NAME = 'domii-christmas-v3-4';
>>>>>>> ce46a4c89f9adf2a4829fc8045ba3b1320314808
const APP_FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './calendar-data.js',
  './content-data.json',
  './admin-config.js',
  './manifest.webmanifest',
  './admin/',
  './admin/index.html',
  './admin/admin.css',
  './admin/admin.js',
  './public/icons/icon.svg',
  './public/icons/icon-192.png',
  './public/icons/icon-512.png',
  './free-verze-test/',
  './free-verze-test/index.html',
  './free-verze-test/styles.css',
  './free-verze-test/app.js'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Admin UI and app shell can be served offline. Content data is network-first so
  // newly committed GitHub edits appear as soon as the browser reconnects.
  const isContent = url.pathname.endsWith('/content-data.json');
  if (isContent) {
    const cacheKey = new Request(new URL('./content-data.json', self.location.href).href);
    event.respondWith(
      fetch(request, { cache: 'no-store' }).then(response => {
        if (response.ok) caches.open(CACHE_NAME).then(cache => cache.put(cacheKey, response.clone()));
        return response;
      }).catch(() => caches.match(cacheKey).then(cached => cached || Response.error()))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
        return response;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
