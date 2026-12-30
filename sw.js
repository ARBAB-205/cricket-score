const CACHE = "cricket-score-v4";
const FILES = [
  "./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./css/style.css",
  "./js/storage.js",
  "./js/teams.js",
  "./js/components.js",
  "./js/stats.js",
  "./js/home.js",
  "./js/settings.js",
  "./js/series.js",
  "./js/match.js",
  "./js/scorecard.js",
  "./js/app.js"
];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))); });
