/* موداتي — service worker */
const VERSION = "modaty-v23"; /* bump */
const SHELL = [
  "./about.html", "./faq.html", "./contact.html", "./privacy.html", "./pages.css",
  "./", "./index.html", './install-app.js?v=1', "./mods.html", "./skins.html", "./maps.html", "./packs.html",
  "./guide.html", "./mods.json", "./reviews.json", "./styles.css", "./app.js",
  "./manifest.webmanifest", "./logo.png",
  "./icon-192-v3.png", "./icon-512-v3.png", "./icon-512-maskable-v2.png", "./apple-touch-icon-v3.png", "./favicon-32-v2.png"
];
/* بنخزّن نسخة نضيفة من كل ملف: ردود التحويل (308) متتخزّنش لأنها بتفشل في التنقل */
async function cleanFetch(u) {
  const r = await fetch(new Request(u, { cache: "reload" }));
  if (!r || r.status !== 200) return null;
  const body = await r.arrayBuffer();
  return new Response(body, { status: 200, statusText: "OK", headers: r.headers });
}
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then(async (c) => {
    await Promise.all(SHELL.map(async (u) => {
      try { const clean = await cleanFetch(u); if (clean) await c.put(u, clean); } catch (_) {}
    }));
  }).then(() => self.skipWaiting()));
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
    }).catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")).then(async (hit) => {
      if (!hit || !hit.redirected) return hit;
      const b = await hit.arrayBuffer();
      return new Response(b, { status: 200, statusText: "OK", headers: hit.headers });
    }))
  );
});
