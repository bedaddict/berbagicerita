// src/scripts/utils/sync-helper.js

import FavoriteStoryDB from './idb-helper';
import StoryAPI from '../data/api';
import Auth from './auth';

const SyncHelper = {
  async syncStories() {
    // Cek apakah online dan user sudah login
    if (!navigator.onLine || !Auth.isLoggedIn()) {
      console.log('Sync skipped: Offline atau belum login.');
      return;
    }

    console.log('Memulai sinkronisasi cerita dari outbox...');
    const storiesToSync = await FavoriteStoryDB.getAllStoriesFromOutbox();

    if (storiesToSync.length === 0) {
      console.log('Tidak ada cerita di outbox untuk disinkronkan.');
      return;
    }

    console.log(`Menemukan ${storiesToSync.length} cerita untuk disinkronkan.`);
    const token = Auth.getUserToken();

    for (const story of storiesToSync) {
      console.log(`Mencoba mengirim cerita (timestamp: ${story.timestamp})...`);
      try {
        // Buat FormData dari data di IndexedDB
        const formData = new FormData();
        formData.append('description', story.description);
        // Pastikan 'photo' adalah Blob
        if (story.photo instanceof Blob) {
           formData.append('photo', story.photo, `offline_upload_${story.timestamp}.jpg`); // Beri nama file unik
        } else {
           console.warn('Data foto di outbox bukan Blob, skipping photo upload for:', story.timestamp);
           // Mungkin perlu fallback atau handle error di sini
           // Untuk sekarang, kita coba kirim tanpa foto jika bukan blob
           // formData.append('photo', new Blob([]), ''); // Kirim blob kosong? atau lewati?
        }
        formData.append('lat', story.lat);
        formData.append('lon', story.lon);

        // Kirim ke API
        await StoryAPI.addNewStory(formData, token);

        // Jika berhasil, HAPUS dari outbox
        console.log(`Cerita (timestamp: ${story.timestamp}) berhasil dikirim. Menghapus dari outbox...`);
        await FavoriteStoryDB.deleteStoryFromOutbox(story.timestamp);

      } catch (error) {
        console.error(`Gagal mengirim cerita (timestamp: ${story.timestamp}):`, error.message);
        // Jangan hapus dari outbox jika gagal, coba lagi nanti
      }
    }
    console.log('Sinkronisasi selesai.');
  },
};

export default SyncHelper;