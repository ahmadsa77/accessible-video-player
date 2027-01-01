/* خدمة عاملة للنموذج التجريبي ٠٫٩: الهيكل فقط يُخزَّن مسبقًا،
   والصفحة شبكة-أولًا حتى لا تعلق نسخة قديمة، وملفات المحرك
   تُخزَّن عند أول جلب لتسريع الفتح من الأيقونة. اسم التخزين
   مربوط بالإصدار، فأي إصدار جديد يمسح القديم كله. */
const CACHE = "trial-movi-v0.9";
const SHELL = ["./manifest.webmanifest", "./icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  const isPage = event.request.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("index.html");
  if (isPage) {
    /* شبكة أولًا: أحدث نسخة دائمًا، والتخزين احتياط عند انقطاع الشبكة */
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put("./index.html", copy));
          return res;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }
  /* ملفات المحرك والهيكل: تخزين أولًا بعد أول جلب ناجح */
  event.respondWith(
    caches.match(event.request).then((hit) => hit || fetch(event.request).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
      }
      return res;
    }))
  );
});
