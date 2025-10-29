// src/scripts/data/api.js

const API_BASE_URL = 'https://story-api.dicoding.dev/v1';

const StoryAPI = {
  /**
   * Fungsi untuk mendaftarkan user baru
   */
  async register(userData) {
    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
      const responseJson = await response.json();
      if (response.status >= 400) {
        throw new Error(responseJson.message || 'Registrasi gagal');
      }
      return responseJson;
    } catch (error) {
      console.error('Error during registration:', error.message);
      alert(error.message);
      throw error;
    }
  },

  /**
   * Fungsi untuk login user
   */
  async login(credentials) {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });
      const responseJson = await response.json();
      if (response.status >= 400) {
        throw new Error(responseJson.message || 'Login gagal');
      }
      return responseJson.loginResult;
    } catch (error) {
      console.error('Error during login:', error.message);
      alert(error.message);
      throw error;
    }
  },

  /**
   * Mendapatkan semua story (butuh token)
   */
  async getAllStories(token) {
    try {
      const response = await fetch(`${API_BASE_URL}/stories?location=1`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const responseJson = await response.json();
      if (response.status >= 400) {
        throw new Error(responseJson.message || 'Gagal menambah data stories');
      }
      return responseJson.listStory;
    } catch (error) {
      console.error('Error fetching stories:', error.message);
      alert(error.message);
      throw error;
    }
  },

  /**
   * Menambah story baru (butuh token)
   */
  async addNewStory(formData, token) {
    try {
      const response = await fetch(`${API_BASE_URL}/stories`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });
      const responseJson = await response.json();
      if (response.status >= 400) {
        throw new Error(responseJson.message || 'Gagal menambah cerita');
      }
      return responseJson;
    } catch (error) {
      console.error('Error adding new story:', error.message);
      alert(error.message);
      throw error;
    }
  },

  /**
   * Mengirim subscription ke server API
   */
  async subscribeNotification(subscription, token) {
    try {
      const subscriptionData = {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.getKey('p256dh') ? btoa(String.fromCharCode.apply(null, new Uint8Array(subscription.getKey('p256dh')))) : null,
          auth: subscription.getKey('auth') ? btoa(String.fromCharCode.apply(null, new Uint8Array(subscription.getKey('auth')))) : null,
        },
      };

      const response = await fetch(`${API_BASE_URL}/notifications/subscribe`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subscriptionData),
      });
      const responseJson = await response.json();
      if (response.status >= 400) {
        throw new Error(responseJson.message || 'Gagal subscribe notifikasi');
      }
      console.log('Subscribe response:', responseJson);
      return responseJson;
    } catch (error) {
      console.error('Error subscribing notification:', error.message);
      throw error;
    }
  },

  /**
   * Mengirim request unsubscribe ke server API
   */
  async unsubscribeNotification(endpoint, token) {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/subscribe`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ endpoint: endpoint }),
      });
      const responseJson = await response.json();
      if (response.status >= 400) {
        throw new Error(responseJson.message || 'Gagal unsubscribe notifikasi');
      }
      console.log('Unsubscribe response:', responseJson);
      return responseJson;
    } catch (error) {
      console.error('Error unsubscribing notification:', error.message);
      throw error;
    }
  },
};

export default StoryAPI; // <-- CUMA SATU KALI DI SINI