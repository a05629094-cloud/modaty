/* موداتي — service worker */
const VERSION = "modaty-v16";
const SHELL = [
  "./", "./index.html", './install-app.js?v=1', "./mods.html", "./skins.html", "./maps.html", "./packs.html",
  "./guide.html", "./mods.json", "./reviews.json", "./styles.css", "./app.js",
  "./manifest.webmanifest", "./logo.png",
  "./icon-192-v3.png", "./icon-512-v3.png", "./icon-512-maskable-v2.png", "./apple-touch-icon-v3.png", "./favicon-32-v2.png"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const isImage = req.destination === "image" || /\.(png|jpe?g|webp|gif|svg)$/i.test(url.pathname);
  const sameOrigin = url.origin === location.origin;

  if (isImage) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res && (res.ok || res.type === "opaque")) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => hit))
    );
    return;
  }
  if (!sameOrigin) return;
  e.respondWith(
    fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
  );
});
