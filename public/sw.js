// StreamList service worker

// Change this version number whenever this file changes. The new worker will then
// create fresh caches and delete the old ones in the "activate" step below.
const VERSION = 'v1';
const SHELL_CACHE = `streamlist-shell-${VERSION}`; // the app itself (HTML, JS, CSS, fonts, icons)
const DATA_CACHE = `streamlist-data-${VERSION}`; // TMDB search results and movie details
const IMAGE_CACHE = `streamlist-images-${VERSION}`; // TMDB movie posters
const MAX_IMAGES = 60; // keep the poster cache from growing forever

// The "app shell": the files needed to open the app at all.
const SHELL_FILES = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  // Product pictures for the Subscriptions and Cart pages
  '/images/ticket-basic.svg',
  '/images/ticket-gold.svg',
  '/images/ticket-premium.svg',
  '/images/social-sharing.svg',
  '/images/tshirt-movie-time.webp',
  '/images/sticker-cretaceous-chaos.webp',
  '/images/sticker-space-wars.webp',
];

// 1. INSTALL: runs once when the browser first sees this service worker.
// Save the app shell so the app can open offline.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(async (cache) => {
      await cache.addAll(SHELL_FILES);
      const html = await (await cache.match('/index.html')).text();
      const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1]);
      await cache.addAll(assets);

      // The CSS file points to font files.
      const cssFile = assets.find((file) => file.endsWith('.css'));
      if (cssFile) {
        const css = await (await cache.match(cssFile)).text();
        const fonts = [...css.matchAll(/url\((\/assets\/[^)]+\.woff2)\)/g)]
          .map((match) => match[1])
          .filter((file) => /material-symbols|inter-latin-wght/.test(file));
        await cache.addAll([...new Set(fonts)]);
      }
    })
  );
  // Start using the new worker right away instead of waiting for every tab to close.
  self.skipWaiting();
});

// 2. ACTIVATE: runs after install. Delete caches left over from older versions.
self.addEventListener('activate', (event) => {
  const keep = [SHELL_CACHE, DATA_CACHE, IMAGE_CACHE];
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith('streamlist-') && !keep.includes(name))
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim()) // take control of pages that are already open
  );
});

// 3. FETCH: runs for every request the app makes. Pick a caching strategy for each kind.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return; // only GET requests can be cached

  const url = new URL(request.url);

  // StreamList is a single-page app
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.put('/index.html', copy)));
          }
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // TMDB data (search results, movie details): network first, cache as backup.
  // Online users always see fresh data; offline users see what they looked at last time.
  if (url.hostname === 'api.themoviedb.org') {
    event.respondWith(networkFirst(request, DATA_CACHE));
    return;
  }

  // TMDB posters never change, so cache first: faster, and they work offline.
  if (url.hostname === 'image.tmdb.org') {
    event.respondWith(cacheFirst(request, IMAGE_CACHE, MAX_IMAGES));
    return;
  }

  // Our own files (JS, CSS, fonts, product images). Vite builds give these files
  // unique names, so a saved copy is never out of date. Cache first.
  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirst(request, SHELL_CACHE));
  }
});

// Try the network. Save a copy if it works; fall back to the cache if it fails.
async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    // Nothing saved: send back a clear error that the app already knows how to show.
    return new Response(JSON.stringify({ status_message: 'You are offline.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// Use the saved copy if there is one; otherwise download it and save it for next time.
async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  // ignoreVary: files saved during install were fetched a little differently from
  // the page's own requests, so don't let small header differences hide them.
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) return cached;

  try {
    const response = await fetch(request);
    // "opaque" responses come from other sites (like TMDB posters) and are still safe to keep.
    if (response.ok || response.type === 'opaque') {
      await cache.put(request, response.clone());
      if (maxEntries) await trimCache(cache, maxEntries);
    }
    return response;
  } catch {
    return Response.error();
  }
}

// Delete the oldest entries when a cache gets too big.
async function trimCache(cache, maxEntries) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - maxEntries; i++) {
    await cache.delete(keys[i]);
  }
}
