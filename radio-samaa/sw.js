/* Radio Samaa Service Worker: caches the app shell only, never audio or video recordings. */
const SHELL_CACHE = 'radio-samaa-shell-v9';
const APP_SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './catalogue.js',
  './catalogue.json',
  './manifest.webmanifest',
  './favicon.svg',
  './app_icon.svg',
  './icon.svg',
  './icon-maskable.svg',
  './logo_mark.svg',
  './logo_mark_ui.svg',
  './logo_mark_small.svg',
  './og_share_card.svg',
  './icon-192.png',
  './icon-512.png',
  './cover_qasida.svg',
  './cover_burda.svg',
  './cover_mawlid.svg',
  './cover_layla.svg',
  './cover_archive.svg',
  './cover_archive_80s90s.svg',
  './cover_archive_1.svg',
  './cover_archive_casa.svg',
  './cover_talks.svg',
  './cover_soundtest.svg',
  './cover_video_qasida.svg',
  './cover_video_mawlid.svg',
  './cover_video_burda.svg',
  './cover_v_ouijdane_qamarun.svg',
  './cover_v_ouijdane_ya_imam_al_rusli.svg',
  './cover_v_ouijdane_qamarun_vocals.svg',
  './cover_v_ouijdane_kun_ma_allah.svg',
  './cover_v_safaa_tashawwaqat_ruhi.svg',
  './cover_v_safaa_rufiat_astaru.svg',
  './cover_v_safaa_ikon_gallery.svg',
  './cover_v_safaa_wahdartana.svg',
  './cover_v_safaa_ya_arusal_hadra.svg',
  './cover_v_safaa_al_fiyashiyya.svg',
  './cover_v_safaa_hadhi_layla.svg'
];

const MEDIA_EXT_RE = /\.(mp3|m4a|aac|ogg|opus|wav|flac|mp4|webm|m3u8|ts)(\?.*)?$/i;
const NETWORK_FIRST_RE = /\/(index\.html|style\.css|app\.js|catalogue\.js|catalogue\.json|manifest\.webmanifest)?$/i;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      Promise.allSettled(APP_SHELL.map((asset) => cache.add(asset)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== SHELL_CACHE).map((key) => caches.delete(key)))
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

  /* Network first for HTML, CSS, JS, manifest, and catalogue so updates reach installed phones cleanly. */
  if (req.mode === 'navigate' || NETWORK_FIRST_RE.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  /* Stale while revalidate for static SVG artwork and icons. */
  event.respondWith(
    caches.open(SHELL_CACHE).then((cache) =>
      cache.match(req).then((cached) => {
        const networkPromise = fetch(req)
          .then((res) => {
            if (res && res.status === 200 && res.type === 'basic') {
              cache.put(req, res.clone()).catch(() => {});
            }
            return res;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    )
  );
});
