/* global buildId, assets */
// The production build prefixes this script with the build ID and static assets.
const prefix = "wariga-offline-";
const version = prefix + buildId;
const pages = ["/", "/calendar", "/rainan", "/dewasa-ayu", "/otonan", "/pewacakan", "/pustaka", "/offline"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll([...pages, ...assets, "/manifest.webmanifest", "/icon-192.png",
      "/icon-512.png", "/apple-touch-icon.png", "/favicon.svg", "/favicon-32.png"]
      .map(url => new Request(url, { cache: "reload" })));
  })());
});

self.addEventListener("message", event => {
  if (event.data === "activate") event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(version);
      return await cache.match(url.pathname) || await cache.match("/offline") || Response.error();
    }));
  } else if (url.pathname.startsWith("/_next/static/") || /^\/(icon-|favicon|apple-touch-icon|manifest\.webmanifest)/.test(url.pathname)) {
    event.respondWith(caches.open(version).then(async cache =>
      await cache.match(request, { ignoreSearch: true }) || fetch(request)));
  }
});
