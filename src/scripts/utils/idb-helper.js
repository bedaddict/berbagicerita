import { openDB } from 'idb';

// 1. Naikkan versi DB
const DB_NAME = 'story-db';
const DB_VERSION = 2; // <-- Naikkan jadi 2
const FAVORITE_STORE_NAME = 'favorite-stories';
const OUTBOX_STORE_NAME = 'stories-outbox'; // <-- Nama store baru

const dbPromise = openDB(DB_NAME, DB_VERSION, {
  upgrade(database, oldVersion) {
    // Buat store favorit (jika belum ada dari v1)
    if (!database.objectStoreNames.contains(FAVORITE_STORE_NAME)) {
      database.createObjectStore(FAVORITE_STORE_NAME, { keyPath: 'id' });
    }

    // 2. Buat store baru untuk outbox (hanya jika upgrade ke v2 atau lebih baru)
    if (oldVersion < 2) {
       // Kita pakai autoIncrement key di sini, karena belum punya ID dari server
      database.createObjectStore(OUTBOX_STORE_NAME, { autoIncrement: true, keyPath: 'timestamp' });
    }
  },
});

const FavoriteStoryDB = {
  // ... (Fungsi getStory, getAllStories, putStory, deleteStory untuk FAVORIT biarkan saja) ...
  async getStory(id) {
    return (await dbPromise).get(FAVORITE_STORE_NAME, id);
  },
  async getAllStories() {
    return (await dbPromise).getAll(FAVORITE_STORE_NAME);
  },
  async putStory(story) {
    return (await dbPromise).put(FAVORITE_STORE_NAME, story);
  },
  async deleteStory(id) {
    return (await dbPromise).delete(FAVORITE_STORE_NAME, id);
  },

  // --- 3. TAMBAHKAN FUNGSI BARU UNTUK OUTBOX ---
  /**
   * Menyimpan data cerita ke outbox (untuk sync nanti)
   * @param {object} storyData - { description, photo (Blob), lat, lon }
   */
  async putStoryToOutbox(storyData) {
    // Tambahkan timestamp sebagai ID sementara
    const dataWithTimestamp = { ...storyData, timestamp: Date.now() };
    return (await dbPromise).put(OUTBOX_STORE_NAME, dataWithTimestamp);
  },

  /**
   * Mengambil semua cerita dari outbox
   */
  async getAllStoriesFromOutbox() {
    return (await dbPromise).getAll(OUTBOX_STORE_NAME);
  },

  /**
   * Menghapus cerita dari outbox berdasarkan timestamp (ID sementaranya)
   * @param {number} timestamp - ID timestamp cerita
   */
  async deleteStoryFromOutbox(timestamp) {
    return (await dbPromise).delete(OUTBOX_STORE_NAME, timestamp);
  },
  // --- BATAS TAMBAHAN ---
};

export default FavoriteStoryDB;