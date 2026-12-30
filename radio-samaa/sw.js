/* Radio Samaa Service Worker: caches the app shell only, never audio or video recordings. */
const SHELL_CACHE = 'radio-samaa-shell-v12';
const RUNTIME_CACHE = 'radio-samaa-runtime-v12';
const MAX_RUNTIME_ENTRIES = 80;

/* Lean upfront shell precache (core shell + share/touch PNGs); covers are cached lazily on fetch. */
const APP_SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './catalogue.js',
  './catalogue.json',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './og_share_card.png'
];

const MEDIA_EXT_RE = /\.(mp3|m4a|aac|ogg|opus|wav|flac|mp4|webm|m3u8|ts)(\?.*)?$/i;
const NETWORK_FIRST_RE = /\/(index\.html|style\.css|app\.js|catalogue\.js|catalogue\.json|manifest\.webmanifest)?$/i;

function trimCache(cacheName, maxItems) {
  return caches.open(cacheName).then((cache) =>
    cache.keys().then((keys) => {
      if (keys.length <= maxItems) return null;
      return Promise.all(keys.slice(0, keys.length - maxItems).map((k) => cache.delete(k)));
    })
  ).catch(() => {});
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      Promise.allSettled(
        APP_SHELL.map((asset) =>
          fetch(new Request(asset, { cache: 'no-cache' }))
            .then((res) => (res && res.status === 200 ? cache.put(asset, res) : null))
            .catch(() => null)
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* Never cache audio or video recordings or range requests. */
  if (
    req.destination === 'audio' ||
    req.destination === 'video' ||
    req.headers.has('range') ||
    MEDIA_EXT_RE.test(url.pathname)
  ) {
    return;
  }

  /* Network first (bypassing HTTP cache) for HTML, CSS, JS, manifest, and catalogue. */
  if (req.mode === 'navigate' || NETWORK_FIRST_RE.test(url.pathname)) {
    event.respondWith(
      fetch(req.url, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) => {
            if (cached) return cached;
            if (req.mode === 'navigate') {
              return caches.match('./index.html').then((idx) => idx || new Response('', { status: 503 }));
            }
            return new Response('', { status: 503 });
          })
        )
    );
    return;
  }

  /* Stale while revalidate for static artwork and icons, stored in bounded runtime cache. */
  event.respondWith(
    caches.open(RUNTIME_CACHE).then((cache) =>
      cache.match(req).then((cached) => {
        const networkPromise = fetch(req.url, { cache: 'no-cache' })
          .then((res) => {
            if (res && res.status === 200 && res.type === 'basic') {
              cache.put(req, res.clone())
                .then(() => trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES))
                .catch(() => {});
            }
            return res;
          })
          .catch(() => cached || new Response('', { status: 503 }));
        return cached || networkPromise;
      })
    )
  );
});
