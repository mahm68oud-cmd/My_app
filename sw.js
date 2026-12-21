const CACHE_NAME = "study-app-offline-v2";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./apple-touch-icon.png",
  "./config.json"
];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== "study-files-cache-v1").map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // لا تخزّن طلبات الكتابة أو الإشعارات أو الذكاء الاصطناعي
  if (url.pathname.includes("/functions/") || url.pathname.includes("/auth/")) return;

  // ملفات المحاضرات والصور (تخزين دائم عند أول فتح)
  if (url.pathname.includes("/storage/v1/object/public/files/")) {
    e.respondWith(
      caches.open("study-files-cache-v1").then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          }).catch(() => cached);
        })
      )
    );
    return;
  }

  // واجهة التطبيق وملفات التصميم والخطوط (Network first, fallback to cache)
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && (url.origin === location.origin || url.hostname.includes("jsdelivr") || url.hostname.includes("cdnjs") || url.hostname.includes("fonts."))) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone));
        }
        return res;
      })
      .catch(() => caches.match(req).then((c) => c || (req.mode === "navigate" ? caches.match("./index.html") : undefined)))
  );
});

// الإشعارات (Push)
self.addEventListener("push", (e) => {
  let d = { title: "نظام الدراسة", body: "تحديث جديد في التطبيق", url: "./" };
  try { if (e.data) d = Object.assign(d, e.data.json()); } catch (_) {}
  e.waitUntil(
    self.registration.showNotification(d.title, {
      body: d.body,
      icon: "icon-192.png",
      badge: "icon-192.png",
      dir: "rtl",
      lang: "ar",
      data: { url: d.url || "./" }
    })
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data?.url || "./"));
});
