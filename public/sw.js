const CACHE = "weathermind-v4";
const STATIC = ["/manifest.json", "/icons/icon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(STATIC)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || !request.url.startsWith(self.location.origin)) return;

  // API routes + Next.js chunks: həmişə network (heç vaxt köhnə kod göstərmə)
  if (request.url.includes("/api/") || request.url.includes("/_next/")) {
    e.respondWith(fetch(request));
    return;
  }

  // HTML naviqasiyaları: NETWORK-FIRST — deploy-lar dərhal görünsün, yalnız offline-da keşə düş
  const isHtml =
    request.mode === "navigate" ||
    (request.headers.get("accept") || "").includes("text/html");
  if (isHtml) {
    e.respondWith(
      fetch(request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(request, clone));
          return res;
        })
        .catch(() => caches.match(request).then((c) => c || caches.match("/")))
    );
    return;
  }

  // Digər statik aktivlər: cache-first
  e.respondWith(
    caches.match(request).then((cached) =>
      cached ?? fetch(request).then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(request, clone));
        }
        return res;
      })
    )
  );
});

// ── Push bildirişi ────────────────────────────────────────────────────
self.addEventListener("push", (e) => {
  if (!e.data) return;
  const data = e.data.json();
  e.waitUntil(
    self.registration.showNotification(data.title ?? "HAVAİ", {
      body:  data.body  ?? "",
      icon:  data.icon  ?? "/icons/icon.svg",
      badge: data.badge ?? "/icons/icon.svg",
      tag:   data.tag   ?? "havai",
      data:  data.data  ?? {},
      vibrate: [200, 100, 200],
    }).then(() => {
      // Açıq olan bütün tab-lara bildiriş məlumatını göndər
      return clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
        for (const client of list) {
          client.postMessage({
            type:  "PUSH_RECEIVED",
            title: data.title ?? "HAVAİ",
            body:  data.body  ?? "",
            tag:   data.tag   ?? "havai",
            time:  new Date().toISOString(),
          });
        }
      });
    })
  );
});

// ── Bildirişə klik → tətbiqi aç ──────────────────────────────────────
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = e.notification.data?.url ?? "/hava";
  e.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      return clients.openWindow(url);
    })
  );
});
