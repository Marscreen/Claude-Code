"use strict";
// Offline-Betrieb: Mit Internet kommt immer die neueste Version, ohne Internet die zuletzt geladene.
const CACHE = "spiel-1";
const FILES = ["./", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
const PATIENCE = 3000; // so viele Millisekunden auf schlechtes Netz warten

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const fromNetwork = fetch(request, { cache: "no-cache" }).then(async response => {
    if (response.ok) await (await caches.open(CACHE)).put(request, response.clone());
    return response;
  });
  event.waitUntil(fromNetwork.catch(() => {}));
  event.respondWith((async () => {
    const saved = await caches.match(request, { ignoreSearch: true });
    if (!saved) return fromNetwork;
    return Promise.race([
      fromNetwork.then(response => response.status >= 400 ? saved : response, () => saved),
      new Promise(resolve => setTimeout(resolve, PATIENCE, saved)),
    ]);
  })());
});
