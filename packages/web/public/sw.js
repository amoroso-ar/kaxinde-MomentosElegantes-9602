const CACHE = "kaxinde-2026-12-v3";
const OFFLINE = "/offline.html";
const STATIC = [
  OFFLINE,
  "/manifest.webmanifest",
  "/icons/kaxinde-install.svg",
  "/brand/KAXINDE_logo_cabecalho_champagne.png",
  "/brand/KAXINDE_logo_completo_champagne.png",
  "/fonts/playfair.woff2",
  "/fonts/raleway.woff2",
  "/fonts/red-hat-mono.woff2",
  "/media/hero-mobile.webp",
];
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(STATIC))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (k) => (k.startsWith("elegant-moments-") || k.startsWith("kaxinde-")) && k !== CACHE,
            )
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request,
    url = new URL(req.url);
  if (
    req.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/") ||
    req.headers.has("range")
  )
    return;
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match(OFFLINE)));
    return;
  }
  if (!/^\/(?:assets|media|fonts|icons)\//.test(url.pathname) && !STATIC.includes(url.pathname))
    return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const saved = await cache.match(req);
      if (saved) return saved;
      const response = await fetch(req);
      if (response.ok && response.type === "basic") await cache.put(req, response.clone());
      return response;
    }),
  );
});
