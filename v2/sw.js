// Keeps the app opening without internet. Own files: network first so updates arrive. Firebase library: cache first (its version is in the URL).
const CACHE = "uds-v2-10";
const SHELL = ["./", "index.html", "styles.css", "manifest.webmanifest", "assets/logo.png", "assets/parts.jpg", "icons/192.png", "icons/512.png", "js/app.js", "js/i18n.js", "js/util.js", "js/cars.js", "js/catalog.js", "js/damage.js", "js/report.js", "js/refs.js"];
const LIBS = ["app", "auth", "firestore"].map(n => `https://www.gstatic.com/firebasejs/12.17.0/firebase-${n}.js`);
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll([...SHELL, ...LIBS])).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("uds-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  const lib = url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/");
  const font = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  // Sign-in pages (/__/) and every other host go straight to the network.
  if (e.request.method !== "GET" || (!lib && !font && (url.origin !== location.origin || url.pathname.startsWith("/__/")))) return;
  const fetchAndKeep = () => fetch(e.request).then(res => {
    if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  });
  e.respondWith(lib || font ? caches.match(e.request).then(hit => hit || fetchAndKeep()) : fetchAndKeep().catch(() => caches.match(e.request, { ignoreSearch: true })));
});
