const cacheName = "tracked-demo-a3cfb42365ad";
const files = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.png",
  "./tracked-a3cfb42365ad.js",
  "./assets/Feather.ca4b48e04dc1ce10bfbddb262c8b835f.ttf",
  "./assets/Geist_600SemiBold.196be9d9a220066df3dfbf8bdec91b83.ttf",
  "./assets/Ionicons.b4eb097d35f44ed943676fd56f6bdc51.ttf",
  "./assets/meal0.679d9ffa6392bc290af876e8c9fae989.jpg",
  "./assets/meal1.d859b1cdc7be791fc70e05b5e2ae9f79.jpg",
  "./assets/meal2.43d2e8cc298bb0d2804b04d4ff21e524.jpg",
  "./assets/meal3.5738b5cd307c7f96e29baabce2a16f73.jpg",
  "./assets/meal4.f58c719a7c5bf96b313f6579be824bdc.jpg",
  "./assets/shop0.8c93a55278f407a0b19bac73f0ba3704.jpeg",
  "./assets/shop1.009274980aa214da19cbd190a8614192.png",
  "./assets/shop10.e949ffc4ae95fb4cb685df9fb738cb48.png",
  "./assets/shop11.3be41f23ba802d857a083c5544d94013.png",
  "./assets/shop12.6c00976619e643387287d92459d31100.png",
  "./assets/shop13.d16b61d9c8bc6e30cb20c8ab952f6b6d.png",
  "./assets/shop14.2751a65f3ee1d4bcc77b2a4c13b6d82f.png",
  "./assets/shop15.a8e071fc460f97a54c5045a7809a8cb2.png",
  "./assets/shop2.a1a89dba13ab31f40e52a2a3b465325f.png",
  "./assets/shop3.5cda67ed6c6d9fc548d6779a87584aa4.png",
  "./assets/shop4.351191e28165ee7567a589f6072eb011.png",
  "./assets/shop5.e332b461a96c6eecfe2fd0b75cbf0ffb.png",
  "./assets/shop6.6cd5644f0b6b33661d9bb4d06bcce3e0.png",
  "./assets/shop7.a3d715eddd6b0ec0fa35be8b0e694420.png",
  "./assets/shop8.de5a737dc52b3d2ecde6ebcdd6661dd1.png",
  "./assets/shop9.c112ba2993522cb36135f47382bdb6da.png"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("tracked-demo-") && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const saved = await cache.match(event.request, {ignoreSearch: true});
    return saved || fetch(event.request);
  })());
});
