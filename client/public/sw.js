const CACHE_NAME = 'ommi-erp-v5';

const OFFLINE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Ommi Forge ERP — Offline</title>
  <style>
    body { font-family: sans-serif; background: #0f172a; color: #f1f5f9; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
    .box { text-align: center; padding: 2rem; max-width: 400px; }
    h1 { font-size: 1.5rem; margin-bottom: 0.5rem; }
    p { color: #94a3b8; line-height: 1.6; }
    button { margin-top: 1.5rem; padding: 0.6rem 1.5rem; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 1rem; }
    button:hover { background: #2563eb; }
  </style>
</head>
<body>
  <div class="box">
    <h1>You are offline</h1>
    <p>Please reconnect to the network to continue using Ommi Forge ERP. Production data requires a live connection.</p>
    <button onclick="window.location.reload()">Try again</button>
  </div>
</body>
</html>`;

// Only cache production-built assets (fingerprinted filenames in /assets/)
// Never cache /src/ or /@vite/ paths — those are Vite dev-mode files that
// change with every code edit and must always come fresh from the server
const isCacheableAsset = (url) => {
  const p = url.pathname;
  return (
    p.startsWith('/assets/') ||
    /\.(woff2?|ttf|eot|png|jpg|jpeg|svg|ico|webp|gif)(\?.*)?$/.test(p)
  );
};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.add('/'))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never intercept API calls — always live data
  if (url.pathname.startsWith('/api/')) return;

  // Never intercept Vite dev-mode internal paths — they change on every code edit
  if (
    url.pathname.startsWith('/@vite/') ||
    url.pathname.startsWith('/@react-refresh') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/node_modules/')
  ) return;

  if (isCacheableAsset(url)) {
    // STALE-WHILE-REVALIDATE for fingerprinted production assets (fonts, images, /assets/*):
    // serve from cache instantly, refresh in background for next visit
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) => {
        return cache.match(request).then((cached) => {
          const networkFetch = fetch(request).then((response) => {
            if (response && response.status === 200) {
              cache.put(request, response.clone());
            }
            return response;
          }).catch(() => cached || new Response('', { status: 408 }));

          return cached || networkFetch;
        });
      })
    );
    return;
  }

  // NETWORK-FIRST for HTML and everything else:
  // always fetches the latest version, falls back to cache if offline
  event.respondWith(
    fetch(request).then((response) => {
      if (response && response.status === 200) {
        const toCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, toCache));
      }
      return response;
    }).catch(() => {
      return caches.match(request).then((cached) => {
        if (cached) return cached;
        return new Response(OFFLINE_HTML, {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        });
      });
    })
  );
});
