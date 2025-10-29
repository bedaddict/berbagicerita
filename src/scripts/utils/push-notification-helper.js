// src/scripts/utils/push-notification-helper.js

import StoryAPI from '../data/api';
import Auth from './auth';

// VAPID Public Key dari dokumentasi API
const VAPID_PUBLIC_KEY = 'BCCs2eonMI-6H2ctvFaWg-UYdDv387Vno_bzUzALpB442r2lCnsHmtrx8biyPi_E-1fSGABK_Qs_GlvPoJJqxbk';

// Helper function untuk konversi VAPID key
const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

const PushNotificationHelper = {
  async init() {
    if (!('Notification' in window) || !('PushManager' in window) || !('serviceWorker' in navigator)) {
      console.warn('Push Notification tidak didukung browser ini.');
      return;
    }

    // Cek status izin saat ini
    const currentPermission = await Notification.requestPermission();
    if (currentPermission === 'granted') {
      console.log('Izin notifikasi sudah diberikan.');
      // Coba dapatkan subscription jika sudah ada
      await this._getSubscription();
    } else if (currentPermission === 'denied') {
      console.warn('Izin notifikasi ditolak.');
    } else {
      console.log('Izin notifikasi belum ditentukan.');
    }
  },

  async subscribe() {
    if (!('Notification' in window) || !('PushManager' in window) || !('serviceWorker' in navigator)) {
      alert('Push Notification tidak didukung browser ini.');
      return null;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        alert('Anda harus mengizinkan notifikasi.');
        return null;
      }

      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        console.log('Belum ada subscription, membuat baru...');
        const convertedVapidKey = urlBase64ToUint8Array(VAPID_PUBLIC_KEY);
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: convertedVapidKey,
        });
        console.log('Subscription baru dibuat:', subscription);
      } else {
        console.log('Subscription sudah ada:', subscription);
      }

      // Kirim subscription ke server
      const token = Auth.getUserToken();
      if (!token) {
        alert('Anda harus login untuk subscribe notifikasi.');
        return null;
      }
      await StoryAPI.subscribeNotification(subscription, token);
      console.log('Subscription berhasil dikirim ke server.');
      return subscription; // Kembalikan subscription

    } catch (error) {
      console.error('Gagal subscribe:', error);
      alert(`Gagal subscribe notifikasi: ${error.message}`);
      return null;
    }
  },

  async unsubscribe() {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        console.log('Tidak ada subscription untuk di-unsubscribe.');
        return true; // Anggap berhasil jika memang tidak ada
      }

      const isUnsubscribed = await subscription.unsubscribe();
      if (!isUnsubscribed) {
        console.error('Gagal unsubscribe di sisi browser.');
        return false;
      }

      // Kirim info unsubscribe ke server
      const token = Auth.getUserToken();
      if (token) {
        await StoryAPI.unsubscribeNotification(subscription.endpoint, token);
        console.log('Info unsubscribe berhasil dikirim ke server.');
      }
      
      return true;

    } catch (error) {
      console.error('Gagal unsubscribe:', error);
      alert(`Gagal unsubscribe notifikasi: ${error.message}`);
      return false;
    }
  },

  async _getSubscription() {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      return subscription;
    } catch (error) {
      console.error('Gagal mendapatkan subscription:', error);
      return null;
    }
  },

  // Fungsi untuk mengecek status subscription saat ini (dipakai di UI)
  async isSubscribed() {
    const subscription = await this._getSubscription();
    return !!subscription;
  },
};

export default PushNotificationHelper;