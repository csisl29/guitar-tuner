function cacheName() {
  return `guitar-tuner-v2:${self.registration.scope}`;
}

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  const current = cacheName();
  const scope = self.registration.scope;
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith("guitar-tuner-") &&
              key.endsWith(`:${scope}`) &&
              key !== current,
          )
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  event.respondWith(
    caches.open(cacheName()).then(async (cache) => {
      try {
        const fresh = await fetch(event.request);
        if (fresh.ok) {
          cache.put(event.request, fresh.clone());
        }
        return fresh;
      } catch (error) {
        const cached = await cache.match(event.request);
        if (cached) {
          return cached;
        }
        throw error;
      }
    }),
  );
});
