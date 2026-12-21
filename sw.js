// Sonne TV: network first, so an installed app always gets the newest version.
// Only the page itself is kept for offline start; streams and other hosts are never touched.
const CACHE = "sonne-tv-shell";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add("./")).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const home = new URL(self.registration.scope);
  const u = new URL(e.request.url);
  if (e.request.mode !== "navigate" || u.origin !== home.origin || u.pathname !== home.pathname) return;
  e.respondWith(fetch(e.request.url, {cache: "no-cache"}).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put("./", copy))); }
    return r;
  }).catch(() => caches.match("./").then(r => r || Response.error())));
});
