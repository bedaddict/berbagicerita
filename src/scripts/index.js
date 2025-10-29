// src/scripts/index.js

// CSS imports
import 'leaflet/dist/leaflet.css';
import '../styles/styles.css';

// Script imports
import App from './pages/app';
import SyncHelper from './utils/sync-helper'; // Import Sync Helper

// Fungsi untuk registrasi Service Worker (sudah benar)
const registerServiceWorker = async () => {
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('./service-worker.js');
      console.log('Service worker terdaftar!');
    } catch (error) {
      console.error('Registrasi service worker gagal:', error);
    }
  } else {
    console.log('Browser ini tidak mendukung service worker.');
  }
};

// --- HANYA SATU BLOK DOMContentLoaded INI ---
document.addEventListener('DOMContentLoaded', async () => {
  // 1. Daftarkan Service Worker
  await registerServiceWorker();

  // 2. Panggil Sync saat load pertama (jika online)
  SyncHelper.syncStories();

  // 3. Inisialisasi Aplikasi Utama
  const app = new App({
    content: document.querySelector('#main-content'),
    drawerButton: document.querySelector('#drawer-button'),
    navigationDrawer: document.querySelector('#navigation-drawer'),
  });

  // 4. Render halaman awal
  await app.renderPage();

  // 5. Listener untuk pindah halaman (hashchange)
  window.addEventListener('hashchange', async () => {
    await app.renderPage();
  });

  // 6. Listener untuk status Online/Offline (Sync)
  window.addEventListener('online', () => {
    console.log('Status koneksi: Online');
    alert('Anda kembali online! Mencoba mengirim cerita yang tertunda...');
    SyncHelper.syncStories(); // Panggil sync saat kembali online
  });

  window.addEventListener('offline', () => {
    console.log('Status koneksi: Offline');
    alert('Anda sekarang offline. Cerita baru akan disimpan sementara.');
  });
}); // <-- Penutup DOMContentLoaded