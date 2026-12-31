function cacheName() {
  return `guitar-tuner-v6:${self.registration.scope}`;
}

function isLegacyGuitar(requestUrl) {
  const url = new URL(requestUrl);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin) {
    return false;
  }
  const legacy = new URL("acousticguitar/", scope).pathname;
  return (
    url.pathname === legacy ||
    url.pathname === legacy.slice(0, -1) ||
    url.pathname === legacy + "index.html"
  );
}

function legacyChordInstrument(requestUrl) {
  const url = new URL(requestUrl);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin) {
    return null;
  }
  for (const instrument of ["guitar", "ukulele", "baritoneukulele", "guitalele"]) {
    const legacy = new URL(instrument + "/chords/", scope).pathname;
    if (
      url.pathname === legacy ||
      url.pathname === legacy.slice(0, -1) ||
      url.pathname === legacy + "index.html"
    ) {
      return instrument;
    }
  }
  return null;
}

function offlineChordRedirect(instrument) {
  const target = new URL(instrument + "/", self.registration.scope).pathname;
  const html = [
    '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">',
    '<meta name="robots" content="noindex">',
    '<title>Tuner | Ad-Free Tuner</title>',
    '<script>location.replace(' + JSON.stringify(target) + ' + location.search + location.hash);<' + '/script>',
    '</head><body><p>This page has moved. <a href="' + target + '">Open the tuner</a>.</p></body></html>',
  ].join("");
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

function offlineGuitarRedirect() {
  const target = new URL("guitar/", self.registration.scope).pathname;
  const html = [
    '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">',
    '<meta name="robots" content="noindex">',
    '<link rel="canonical" href="https://adfreetuner.com/guitar/">',
    '<title>Guitar Tuner has moved | Ad-Free Tuner</title>',
    '<script>location.replace(' + JSON.stringify(target) + ' + location.search + location.hash);<' + '/script>',
    '</head><body><p>The guitar tuner has moved. <a href="' + target + '">Open the guitar tuner</a>.</p></body></html>',
  ].join("");
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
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
      const outdated = keys.filter(
        (key) =>
          key.startsWith("guitar-tuner-") &&
          key.endsWith(`:${scope}`) &&
          key !== current,
      );
      if (outdated.length > 0) {
        const cache = await caches.open(current);
        for (const key of outdated) {
          const old = await caches.open(key);
          const requests = await old.keys();
          for (const request of requests) {
            // Never carry the old guitar page, which was a full tuner, into the new cache.
            if (isLegacyGuitar(request.url) || legacyChordInstrument(request.url)) {
              continue;
            }
            try {
              const response = await old.match(request);
              if (response && !(await cache.match(request))) {
                await cache.put(request, response);
              }
            } catch {
              // Keep activating even if one offline copy cannot be moved.
            }
          }
          await caches.delete(key);
        }
      }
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
        if (event.request.mode === "navigate" && isLegacyGuitar(event.request.url)) {
          return offlineGuitarRedirect();
        }
        if (event.request.mode === "navigate") {
          const legacyInstrument = legacyChordInstrument(event.request.url);
          if (legacyInstrument) {
            return offlineChordRedirect(legacyInstrument);
          }
        }
        const cached = await cache.match(event.request);
        if (cached) {
          return cached;
        }
        throw error;
      }
    }),
  );
});
