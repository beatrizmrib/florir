/* ============================================
   FLORIR 🌸 — Service Worker
   Deixa o PWA instalável e funcional offline.
   ============================================ */
const CACHE_NAME = 'florir-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Não interceptamos conteúdo de outros sites (YouTube, Tally, clima, telemetria)
  if (url.origin !== location.origin) return;

  if (/\.(png|jpg|jpeg|ico|webp)$/.test(url.pathname)) {
    // Imagens: cache primeiro (não mudam)
    event.respondWith(
      caches.open(CACHE_NAME).then(cache =>
        cache.match(event.request).then(cached =>
          cached || fetch(event.request).then(resp => {
            if (resp.ok) cache.put(event.request, resp.clone());
            return resp;
          })
        )
      )
    );
  } else {
    // App (HTML/CSS/JS): rede primeiro, cache como reserva offline
    event.respondWith(
      fetch(event.request)
        .then(resp => {
          if (resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
          }
          return resp;
        })
        .catch(() => caches.match(event.request))
    );
  }
});
