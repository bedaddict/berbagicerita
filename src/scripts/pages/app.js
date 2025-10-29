import routes from '../routes/routes';
import { getActiveRoute } from '../routes/url-parser';
import Auth from '../utils/auth';
import PushNotificationHelper from '../utils/push-notification-helper'; // Import helper notifikasi

class App {
  #content = null;
  #drawerButton = null;
  #navigationDrawer = null;
  #notificationButton = null; 

  constructor({ navigationDrawer, drawerButton, content }) {
    this.#content = content;
    this.#drawerButton = drawerButton;
    this.#navigationDrawer = navigationDrawer;
    this.#notificationButton = document.getElementById('notification-button');

    // Panggil semua setup
    this._setupDrawer(); 
    this._setupLogoutButton();
    this._setupNotificationButton(); 
    PushNotificationHelper.init(); 
  }

  // --- INI FUNGSI YANG HILANG (BAWAAN STARTER) ---
  _setupDrawer() {
    this.#drawerButton.addEventListener('click', () => {
      this.#navigationDrawer.classList.toggle('open');
    });

    document.body.addEventListener('click', (event) => {
      if (!this.#navigationDrawer.contains(event.target) && !this.#drawerButton.contains(event.target)) {
        this.#navigationDrawer.classList.remove('open');
      }

      this.#navigationDrawer.querySelectorAll('a').forEach((link) => {
        if (link.contains(event.target)) {
          this.#navigationDrawer.classList.remove('open');
        }
      });
    });
  }

  // --- INI FUNGSI YANG HILANG (DARI SUBMISSION 1) ---
  _setupLogoutButton() {
    const logoutButton = document.getElementById('logout-button');
    logoutButton.addEventListener('click', (event) => {
      event.preventDefault(); 
      
      Auth.removeUserToken(); 
      
      alert('Anda telah logout.');
      window.location.hash = '#/login'; 
      
      this._updateNav(); 
      this.#navigationDrawer.classList.remove('open'); 
    });
  }

  // --- INI FUNGSI BARU (Kriteria 2) ---
  _setupNotificationButton() {
    this.#notificationButton.addEventListener('click', async () => {
      const isSubscribed = await PushNotificationHelper.isSubscribed();
      if (isSubscribed) {
        console.log('Melakukan unsubscribe...');
        await PushNotificationHelper.unsubscribe();
      } else {
        console.log('Melakukan subscribe...');
        await PushNotificationHelper.subscribe();
      }
      await this._updateNotificationButtonUI();
      this.#navigationDrawer.classList.remove('open'); 
    });
  }

  async _updateNotificationButtonUI() {
    const isSubscribed = await PushNotificationHelper.isSubscribed();
    if (isSubscribed) {
      this.#notificationButton.textContent = '🔕 Nonaktifkan Notifikasi';
      this.#notificationButton.classList.add('subscribed');
    } else {
      this.#notificationButton.textContent = '🔔 Aktifkan Notifikasi';
      this.#notificationButton.classList.remove('subscribed');
    }
  }

  _updateNav() {
    const isLoggedIn = Auth.isLoggedIn();
    
    const navLogin = document.getElementById('nav-login');
    const navRegister = document.getElementById('nav-register');
    const navLogout = document.getElementById('nav-logout');
    const navNotification = document.getElementById('nav-notification'); 

    if (isLoggedIn) {
      navLogin.style.display = 'none';
      navRegister.style.display = 'none';
      navLogout.style.display = 'block';
      navNotification.style.display = 'block'; 
      this._updateNotificationButtonUI();      
    } else {
      navLogin.style.display = 'block';
      navRegister.style.display = 'block';
      navLogout.style.display = 'none';
      navNotification.style.display = 'none';  
    }
  }

  // --- RENDER PAGE (SUDAH ADA VIEW TRANSITION) ---
  async renderPage() {
    this._updateNav(); 
    
    const url = getActiveRoute();
    const page = routes[url] || routes['/'];

    if (document.startViewTransition) {
      document.startViewTransition(async () => {
        this.#content.innerHTML = await page.render();
        await page.afterRender();
      });
    } else {
      this.#content.innerHTML = await page.render();
      await page.afterRender();
    }
  }
}

export default App;