// sw.js — the service worker. It saves every file the app needs, so the
// clock opens with no internet. Bump VERSION whenever you change a file,
// so tablets throw out the old copies and fetch the new ones.
const VERSION = "dt-v10";
const FILES = [
  "./", "./index.html", "./manifest.webmanifest",
  "./css/style.css", "./js/app.js", "./js/time.js", "./js/bitsy.js",
  "./js/game.js", "./js/levels.js", "./js/switches.js", "./js/jokes.js",
  "./js/sound.js", "./js/voice.js", "./js/progress.js", "./js/mathrow.js",
  "./fonts/silkscreen.woff2", "./fonts/nunito.woff2",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Cache first: use the saved copy, fall back to the network.
self.addEventListener("fetch", (e) => {
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
