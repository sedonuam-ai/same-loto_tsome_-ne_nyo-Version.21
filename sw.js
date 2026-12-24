const CACHE = "same-loto-v21";
const LOCAL = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];
const EXCEL = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
self.addEventListener("install", e => {
  self.skipWaiting(); // la nouvelle version prend la place tout de suite
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(LOCAL);
    try { await c.put(EXCEL, await fetch(EXCEL, {mode: "no-cors"})); } catch (err) {}
  }));
});
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// Avec Internet : version la plus récente, puis copie gardée. Sans Internet : copie gardée.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
