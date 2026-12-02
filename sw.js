const CACHE = "durden-v3";
const AVATARS = Array.from({ length: 11 }, (_, i) => `avatar/lvl${String(i + 1).padStart(2, "0")}.webp`);
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", ...AVATARS];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // the video streams in ranges; leave it to the browser
  if (e.request.headers.has("range") || e.request.url.endsWith(".mp4")) return;
  // use the network when online so updates arrive; fall back to the saved copy offline
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
