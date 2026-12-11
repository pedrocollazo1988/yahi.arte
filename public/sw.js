/* Yahi@rte: modo sin conexión básico (apagones y cobertura inestable).
   - Archivos de la web (JS, CSS, fuentes, imágenes): se guardan al verlos y se sirven desde el móvil.
   - Páginas de la tienda: se piden a la red; si no hay conexión, se muestra la última copia guardada
     o la página «Sin conexión». El panel, la API y el pago nunca se guardan. */
const VERSION = "yahi-v1";
const STATIC = `${VERSION}-static`;
const PAGES = `${VERSION}-pages`;
const OFFLINE = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC).then((cache) => cache.addAll([OFFLINE, "/icon.png"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key)))).then(() => self.clients.claim())
  );
});

const isPrivate = (url) => /^\/(admin|api|[a-z]{2}\/(admin|checkout|cuenta|pedido|cita|tarjeta|entrar))(\/|$)/.test(url.pathname);

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || isPrivate(url)) return;

  if (url.pathname.startsWith("/_next/static/") || /\.(?:png|jpe?g|webp|avif|svg|woff2?|ico)$/.test(url.pathname) || url.pathname.startsWith("/_next/image")) {
    event.respondWith(
      caches.open(STATIC).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      })
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(PAGES).then(async (cache) => {
              await cache.put(request, copy);
              const keys = await cache.keys();
              for (const key of keys.slice(0, Math.max(0, keys.length - 40))) await cache.delete(key);
            });
          }
          return response;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match(OFFLINE)))
    );
  }
});
