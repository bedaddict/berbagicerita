// Import library Workbox
importScripts('https://storage.googleapis.com/workbox-cdn/releases/6.4.1/workbox-sw.js');

if (workbox) {
  console.log(`Workbox berhasil dimuat!`);

  // 1. CACHING APP SHELL
  workbox.precaching.precacheAndRoute(self.__WB_MANIFEST || []);

  // 2. CACHING FONT, PETA, DLL
  workbox.routing.registerRoute(
    ({ url }) => url.origin === 'https://fonts.googleapis.com' ||
                 url.origin === 'https://fonts.gstatic.com' ||
                 url.origin === 'https.unpkg.com' ||
                 url.origin === 'https://{s}.tile.openstreetmap.org',
    new workbox.strategies.CacheFirst({
      cacheName: 'external-assets-cache',
      plugins: [
        new workbox.cacheableResponse.CacheableResponsePlugin({
          statuses: [0, 200],
        }),
      ],
    })
  );

  // --- INI PERBAIKANNYA (Kriteria 3 Advance) ---
  workbox.routing.registerRoute(
    ({ url, request }) => 
      // Cek apakah URL-nya adalah API stories
      url.href.startsWith('https://story-api.dicoding.dev/v1/stories') &&
      // DAN pastikan method-nya HANYA GET
      request.method === 'GET',
    
    new workbox.strategies.StaleWhileRevalidate({
      cacheName: 'story-api-cache',
      plugins: [
        new workbox.cacheableResponse.CacheableResponsePlugin({
          statuses: [200],
        }),
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 60,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 Hari
        }),
      ],
    })
  );
  // --- BATAS PERBAIKAN ---

  // --- LOGIC PUSH NOTIFICATION (Kriteria 2) ---
  self.addEventListener('push', (event) => {
    console.log('Service Worker: Push event diterima!', event.data.text());

    let pushData;
    try {
      pushData = event.data.json();
    } catch (e) {
      pushData = { title: 'Notifikasi Baru', options: { body: event.data.text() } };
    }

    const title = pushData.title;
    const options = {
      body: pushData.options.body,
      icon: 'images/icons/kecil.png', // Nama file ikonmu
      badge: 'images/icons/kecil.png',
    };

    event.waitUntil(self.registration.showNotification(title, options));
  });

} else {
  console.log(`Workbox gagal dimuat...`);
}