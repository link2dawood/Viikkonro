// Bump CACHE_NAME whenever the caching strategy or the precache list changes.
// The activate handler deletes every cache whose name differs, so a bump is
// what retires entries stored by an older worker. v2 was cache-first for every
// request, including HTML, with no revalidation: a returning visitor kept the
// document they first loaded forever, so the site could claim the wrong week
// for weeks after the daily rebuild had already fixed it.
const CACHE_NAME = 'iso-week-number-cache-v3';

const ESSENTIAL_ASSETS = [
  '/',
  '/index.html',
  '/app.js',
  '/app.css',
  '/favicon.svg',
  '/favicon-viikkonro-20260915.svg',
  '/logo-mark.svg',
  '/logo-horizontal.svg',
  '/fonts/bricolage-grotesque-variable-latin.a79fdb52.woff2',
  '/fonts/inter-variable-latin.3100e775.woff2',
];

// Vite writes content-hashed filenames under /assets/, and the fonts carry a
// hash in their own names, so those bytes never change behind a given URL.
function isImmutableAsset(pathname) {
  return pathname.startsWith('/assets/') || pathname.startsWith('/fonts/');
}

// Every document embeds the current week number, today's date and the page
// metadata, so a document must come from the network whenever the network is
// reachable. Prerendered routes are extensionless ('/ukk', '/viikko-48-2026'),
// which is why the last path segment is checked for a file extension.
function isDocumentRequest(request, pathname) {
  if (request && request.mode === 'navigate') {
    return true;
  }

  const accept =
    request && request.headers && typeof request.headers.get === 'function'
      ? request.headers.get('accept')
      : null;
  if (accept && accept.includes('text/html')) {
    return true;
  }

  if (pathname === '/' || pathname.endsWith('.html')) {
    return true;
  }

  const lastSegment = pathname.slice(pathname.lastIndexOf('/') + 1);
  return lastSegment !== '' && !lastSegment.includes('.');
}

function putInCache(request, response) {
  if (
    !response ||
    response.status !== 200 ||
    (response.type && response.type !== 'basic' && response.type !== 'cors')
  ) {
    return response;
  }

  if (typeof response.clone === 'function') {
    const responseToCache = response.clone();
    caches.open(CACHE_NAME).then((cache) => {
      cache.put(request, responseToCache);
    });
  }

  return response;
}

// Last resort when the network is gone: the exact page if it was cached, then
// the app shell, which hydrates into the right route on the client.
function cachedFallback(request) {
  return caches.match(request).then((match) => {
    if (match) return match;
    return caches.match('/').then((rootMatch) => {
      if (rootMatch) return rootMatch;
      return caches.match('/index.html');
    });
  });
}

// Documents: network first, cache only as an offline backup.
function networkFirst(request) {
  return fetch(request)
    .then((networkResponse) => putInCache(request, networkResponse))
    .catch((error) => {
      return cachedFallback(request).then((match) => {
        if (match) return match;
        throw error;
      });
    });
}

// Hashed assets: cache first, because the URL changes when the bytes do.
function cacheFirst(request) {
  return caches.match(request).then((cachedResponse) => {
    if (cachedResponse) return cachedResponse;
    return fetch(request).then((networkResponse) =>
      putInCache(request, networkResponse)
    );
  });
}

// Everything else same-origin (unhashed images, icons, text files): serve the
// cached copy for speed, but refresh it in the background so a redeploy is
// picked up on the next visit instead of never.
function staleWhileRevalidate(request) {
  return caches.match(request).then((cachedResponse) => {
    const networkFetch = fetch(request)
      .then((networkResponse) => putInCache(request, networkResponse))
      .catch((error) => {
        if (cachedResponse) return cachedResponse;
        throw error;
      });

    return cachedResponse || networkFetch;
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(ESSENTIAL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              return caches.delete(cacheName);
            }
          })
        )
      )
      .then(() => {
        if (self.clients && typeof self.clients.claim === 'function') {
          return self.clients.claim();
        }
      })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request && event.request.method && event.request.method !== 'GET') {
    return;
  }

  let url;
  try {
    url = new URL(event.request.url);
  } catch {
    return;
  }

  const origin = self.location ? self.location.origin : url.origin;

  // Bypass non-http protocols, cross-origin requests, API endpoints, private pages, and the worker itself
  if (
    url.origin !== origin ||
    !url.protocol.startsWith('http') ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/tiimin-lomat') ||
    url.pathname.startsWith('/widget/') ||
    url.pathname.startsWith('/pdf/') ||
    url.pathname === '/service-worker.js'
  ) {
    return;
  }

  if (isDocumentRequest(event.request, url.pathname)) {
    event.respondWith(networkFirst(event.request));
    return;
  }

  if (isImmutableAsset(url.pathname)) {
    event.respondWith(cacheFirst(event.request));
    return;
  }

  event.respondWith(staleWhileRevalidate(event.request));
});
