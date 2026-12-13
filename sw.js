// Pirate2reco mobile — service worker : l'appli s'ouvre même hors connexion (avec les dernières recos connues).
const CACHE = "p2r-v2";
const COQUILLE = ["./", "./index.html", "./manifest.webmanifest", "./coeur.png", "./icone-192.png", "./icone-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(COQUILLE))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // GitHub, Deezer… : jamais en cache ici
  e.respondWith(fetch(e.request, {cache: "no-store"}).then(r => {   // réseau d'abord, sans cache : les mises à jour arrivent tout de suite
    const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match("./index.html"))));
});
