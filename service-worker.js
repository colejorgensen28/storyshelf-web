const APP_CACHE_PREFIX = `storyshelf-offline:${self.registration.scope}:`;
const CACHE_NAME = `${APP_CACHE_PREFIX}v1`;
const DOWNLOAD_CACHE_NAME = "storyshelf-reader-downloads-v1";
const scopePath = new URL(self.registration.scope).pathname;
const APP_SHELL = [
  "./reader.html",
  "./styles.css?v=ownerAccess1",
  "./app.js?v=ownerAccess1",
  "./neural-narrator.worker.js?v=crashSafe2",
  "./vendor/kokoro.web.js?v=crashSafe2",
  "./manifest.webmanifest",
  "./reader-manifest.webmanifest",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
];

async function cachePublishedAssets(cache) {
  const response = await fetch("./published-assets.json", { cache: "no-store" });
  if (!response.ok) return;
  const assets = await response.clone().json();
  if (!Array.isArray(assets)) return;
  await cache.put("./published-assets.json", response);
  for (const asset of assets) await cache.add(asset);
}

self.addEventListener("message", (event) => {
  if (event.data?.type === "CACHE_PUBLISHED_ASSETS") {
    event.waitUntil(caches.open(CACHE_NAME).then((cache) => cachePublishedAssets(cache)));
  }
});

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(APP_SHELL);
      await cache.add("./published-catalog.json").catch(() => null);
      await cachePublishedAssets(cache).catch(() => null);
      await self.skipWaiting();
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(APP_CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin || !requestUrl.pathname.startsWith(scopePath)) return;
  let requestPath;
  try {
    requestPath = decodeURIComponent(requestUrl.pathname).replace(/\/+/g, "/");
  } catch {
    return;
  }
  if (/(?:^|\/)(?:builder\.html|published-library\.json)$/.test(requestPath) || requestPath.startsWith("/owner/")) return;
  if (requestPath === scopePath || requestPath === `${scopePath}index.html`) {
    event.respondWith(fetch(event.request).catch(() => caches.open(CACHE_NAME).then((cache) => cache.match("./reader.html"))));
    return;
  }
  if (requestPath.endsWith("/published-catalog.json")) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)));
          }
          return response;
        })
        .catch(() => caches.match(event.request)),
    );
    return;
  }
  if (requestUrl.pathname.includes("/published-content/")) {
    event.respondWith(
      caches.open(DOWNLOAD_CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => cached || fetch(event.request)),
      ),
    );
    return;
  }
  if (requestUrl.pathname.includes("/published-media/")) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request)),
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.ok && !response.redirected && !response.headers.get("Cache-Control")?.includes("no-store")) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)));
        }
        return response;
      });
    }),
  );
});
