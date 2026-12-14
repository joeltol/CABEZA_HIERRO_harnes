// Service worker mínimo de Jernhoder.
// Navegación, código y datos: red primero (la app nunca se queda vieja) y caché como
// respaldo sin conexión. Las imágenes siguen saliendo del caché para ahorrar datos.
const CACHE = 'jernhoder-v40';
// Una red lenta no debe dejar la app en blanco ni congelar la carga: pasado este
// tiempo se responde con la copia guardada.
const NETWORK_TIMEOUT = 4500;
const SHELL = [
  './app.html',
  './landing.html',
  './app.css',
  './app-runtime.js',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/placeholder-heads.webp',
  './data/jernhoder-verified.json',
  // F14: diccionario EN completo, cargado de forma síncrona con <script> antes
  // del runtime (sin fetch). Se precachea para funcionar offline.
  './assets/i18n/en.js',
  // v18: Leaflet e Inter vendorizados. Al estar en el shell, la app funciona sin
  // conexión desde la primera instalación (antes dependía de unpkg/Google Fonts).
  './vendor/leaflet.js',
  './vendor/leaflet.css',
  './vendor/inter.css',
  './vendor/fonts/inter-0.woff2',
  './vendor/fonts/inter-1.woff2',
  './vendor/fonts/inter-2.woff2',
  './vendor/fonts/inter-3.woff2',
  './vendor/fonts/inter-4.woff2',
  './vendor/fonts/inter-5.woff2',
  './vendor/fonts/inter-6.woff2'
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

// Carrera entre la red y el reloj: si la red no contesta a tiempo, se usa el caché.
function fetchWithTimeout(request) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('network-timeout')), NETWORK_TIMEOUT);
    fetch(request).then(
      response => {
        clearTimeout(timer);
        resolve(response);
      },
      error => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

// Guarda la respuesta buena como copia sin conexión (nunca bloquea la respuesta).
function remember(request, response) {
  if (!response || !response.ok) return;
  const copy = response.clone();
  caches.open(CACHE).then(cache => cache.put(request, copy)).catch(() => {});
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== location.origin) return;
  // F19: la API nunca se cachea. /auth/me, /config y /me cambian con la sesión
  // (rol, pilot_gate, telemetría); una copia vieja rompería el cambio de rol.
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    // Red primero. Sin red se sirve la propia URL pedida y, sólo si no hay copia,
    // el shell de la app (así un enlace profundo ya cacheado no acaba en app.html).
    event.respondWith((async () => {
      try {
        const response = await fetchWithTimeout(request);
        if (response && response.ok) {
          remember(request, response);
          return response;
        }
      } catch (error) {}
      const own = await caches.match(request);
      if (own) return own;
      return (await caches.match('./app.html')) || Response.error();
    })());
    return;
  }

  // CSS, JS y datos JSON (incluido data/jernhoder-verified.json): la red manda, para
  // que un archivo nuevo se vea en la siguiente carga sin limpiar la caché; el caché
  // sólo cubre el fallo o la lentitud de la red.
  const freshFirst =
    request.destination === 'style' ||
    request.destination === 'script' ||
    /\.json$/i.test(url.pathname) ||
    url.pathname.indexOf('/data/') !== -1;

  event.respondWith((async () => {
    const cached = await caches.match(request);

    if (freshFirst) {
      try {
        const response = await fetchWithTimeout(request);
        if (response && response.ok) {
          remember(request, response);
          return response;
        }
        return cached || response;
      } catch (error) {
        return cached || new Response('', { status: 504, statusText: 'offline' });
      }
    }

    // Imágenes y resto de estáticos: caché primero, con relleno para la próxima vez.
    if (cached) return cached;
    try {
      const response = await fetch(request);
      remember(request, response);
      return response;
    } catch (error) {
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});

// ---------- F3 · Web Push ----------
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (error) { data = {}; }
  const title = data.title || 'Jernhoder';
  const options = {
    body: data.body || 'Nytt fra hodejakten.',
    icon: './assets/icon-192.png',
    badge: './assets/icon-192.png',
    tag: data.tag || 'jernhoder',
    lang: 'nb',
    data: { url: data.url || './app.html' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(
    (event.notification.data && event.notification.data.url) || './app.html',
    self.registration.scope
  ).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of all) {
      if (client.url === target || client.url.startsWith(target)) {
        if ('focus' in client) return client.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});

