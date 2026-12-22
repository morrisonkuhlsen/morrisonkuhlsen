/* Service Worker offline do Brai.la (escopo /braila/).
 * - Pré-cacheia o shell principal para funcionar 100% offline.
 * - Cacheia sob demanda as artes de temas (.webp) e fontes em stale-while-revalidate.
 * - Nunca intercepta chamadas à API do Supabase ou requisições não-GET.
 */
const CACHE_NAME = "braila-v4";
const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./favicon.png",
  "./mk-stats.css",
  "./mk-stats.js",
  "./assets/index-D4LrQnbX.css",
  "./assets/index-MVnsYg65.js",
  "./assets/timer.worker-WFLIwuxV.js",
  "./assets/bat-sprite-C7DF7Gc-.png",
  "./assets/beep-BjcmDGxU.mp3",
  "./assets/wolf-DeRfEwxl.mp3",
  "./assets/night-forest-Ddy2L7k1.webp",
  "/assets/js/progresso.js",
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("braila-") && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Nunca intercepta APIs externas (ex.: Supabase Auth / REST)
  if (url.hostname.endsWith(".supabase.co")) return;

  const mesmoOrigem = url.origin === self.location.origin;
  const ehFonteGoogle = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!mesmoOrigem && !ehFonteGoogle) return;

  // Navegação HTML: rede primeiro, cai no cache se estiver offline
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then(hit => hit || caches.match("./index.html")))
    );
    return;
  }

  // Assets estáticos (/braila/*, /assets/js/progresso.js e fontes): stale-while-revalidate
  event.respondWith(
    caches.match(req).then(cached => {
      const fetchProm = fetch(req).then(res => {
        if (res && (res.ok || res.type === "opaque")) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || fetchProm;
    })
  );
});
