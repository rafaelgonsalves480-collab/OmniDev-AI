
const CACHE_NAME = 'omnidev-v1';
const DYNAMIC_CACHE = 'omnidev-dynamic-v1';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Install Event: Cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate Event: Cleanup old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME && key !== DYNAMIC_CACHE) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// Fetch Event: Network First, falling back to Cache
self.addEventListener('fetch', (event) => {
  // Skip cross-origin requests (like Gemini API) from caching logic for simplicity, 
  // or handle them specifically.
  if (!event.request.url.startsWith(self.location.origin)) {
     return;
  }

  event.respondWith(
    fetch(event.request)
      .then((fetchRes) => {
        return caches.open(DYNAMIC_CACHE).then((cache) => {
          cache.put(event.request.url, fetchRes.clone());
          return fetchRes;
        });
      })
      .catch(() => {
        return caches.match(event.request);
      })
  );
});
