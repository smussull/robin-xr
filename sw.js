// Service worker generado en el build (vite.config.js → offlineServiceWorker).
// Guarda toda la experiencia en las gafas: después funciona sin conexión.
const VERSION = '5b481e774e5a';
const CACHE = `petirrojo-${VERSION}`;
const FILES = [
  "./assets/index-DYljV5VR.js",
  "./assets/rat.glb",
  "./assets/robin.glb",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./",
  "./manifest.webmanifest"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('petirrojo-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'status') {
    caches.open(CACHE).then(async (cache) => {
      const keys = await cache.keys();
      event.source.postMessage({ type: 'status', version: VERSION, cached: keys.length, total: FILES.length });
    });
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navegación: siempre la página guardada (funciona sin red)
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.match('./', { ignoreSearch: true }).then((cached) => cached || fetch(req)),
    );
    return;
  }

  // Resto: primero la caché; si no está (p.ej. audios opcionales), red; sin red → 404
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => new Response('', { status: 404, statusText: 'offline' }));
    }),
  );
});
