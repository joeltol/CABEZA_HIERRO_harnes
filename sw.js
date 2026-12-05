// Service worker mínimo de Jernhoder.
// Navegación: red primero (la app nunca se queda vieja) y caché como respaldo sin conexión.
// Recursos mismos-origen: caché primero, con relleno en segundo plano.
const CACHE = 'jernhoder-v3';
const SHELL = [
  './app.html',
  './landing.html',
  './app.css',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './data/jernhoder-verified.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('./app.html').then(hit => hit || Response.error()))
    );
    return;
  }

  // CSS y JS van primero a la red: al resubir un archivo, el visitante lo ve en la
  // siguiente carga; sin conexión se sirve la copia guardada.
  const isCode = request.destination === 'style' || request.destination === 'script';

  event.respondWith((async () => {
    const cached = await caches.match(request);

    if (isCode) {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy)).catch(() => {});
        }
        return response;
      } catch (error) {
        return cached || new Response('', { status: 504, statusText: 'offline' });
      }
    }

    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy)).catch(() => {});
      }
      return response;
    } catch (error) {
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});
