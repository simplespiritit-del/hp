// Service worker Simple Spirit.
// Jaringan dulu, jadi perubahan langsung terlihat; cache hanya dipakai saat offline.
const CACHE = "simple-spirit-v1";
const INTI = [
  "./",
  "index.html",
  "data-hp.html",
  "vs.html",
  "pencarian.html",
  "manifest.json",
  "icon.png",
  "icon_vs.png",
  "icon_spesifikasi.png",
  "icon_rekomendasi.png",
  "asset/latar.css",
  "asset/pwa.js",
  ...[
    "Antutu",
    "Batrai",
    "Camera",
    "Chipset",
    "Fitur_tambahan",
    "harga",
    "icon_shopee",
    "Layar",
    "Memory",
    "phonedefault",
    "Trofi",
  ].map((n) => `asset/icon/${n}.png`),
];
const HOST_LUAR = [
  "docs.google.com",
  "fonts.googleapis.com",
  "fonts.gstatic.com",
];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  // Satu file yang hilang tidak menggagalkan pemasangan
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => Promise.allSettled(INTI.map((f) => c.add(f)))),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("simple-spirit-") && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin && !HOST_LUAR.includes(url.hostname))
    return;

  // Kunci cache tanpa penanda waktu (t) dan tanpa ?hp=... pada halaman
  url.searchParams.delete("t");
  if (req.mode === "navigate") url.search = "";
  const kunci = url.href;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.status === 200 || res.type === "opaque") {
          const salinan = res.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(kunci, salinan)));
        }
        return res;
      })
      .catch(async () => (await caches.match(kunci)) || Response.error()),
  );
});
