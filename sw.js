const CACHE_NAME = "shashank-portfolio-v10";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./projects.html",
  "./skills.html",
  "./project-detail.html",
  "./login.html",
  "./signup.html",
  "./404.html",
  "./offline.html",
  "./thank-you.html",
  "./demos/weather.html",
  "./demos/ticket-booking.html",
  "./demos/marine-debris.html",
  "./demos/phishing-detector.html",
  "./manifest.json",
  "./assets/icons/favicon.svg",
  "./assets/images/project-placeholder.svg",
  "./assets/images/og-image.svg",
  "./css/style.css?v=10",
  "./css/responsive.css?v=10",
  "./css/features-suite.css?v=10",
  "./css/pro-suite.css?v=10",
  "./js/qr.js?v=10",
  "./js/stars.js?v=10"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return res;
        })
        .catch(() => caches.match(event.request).then((r) => r || caches.match("./offline.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
